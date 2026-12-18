"""Streaming downloader: retries with exponential backoff, validation, duplicate check, metadata row."""
from __future__ import annotations

import logging
import os
import random
import re
import time
from pathlib import Path

import requests

from ..categories import Category
from ..config import Config
from ..licenses import attribution_required
from ..metadata import MetadataStore
from ..providers.base import Candidate
from ..stats import Stats
from .dedupe import DuplicateIndex
from .validator import validate_file

log = logging.getLogger("collector.downloader")


class _TooLarge(Exception):
    pass


class Downloader:
    def __init__(self, config: Config, store: MetadataStore, dedupe: DuplicateIndex, stats: Stats):
        self.config = config
        self.store = store
        self.dedupe = dedupe
        self.stats = stats
        self.session = requests.Session()
        self.session.headers["User-Agent"] = config.user_agent

    # ---- public -------------------------------------------------------
    def download(self, cand: Candidate, cat: Category, image_type: str, query: str) -> str:
        """Returns 'saved' | 'duplicate' | 'rejected' | 'failed'. Never raises."""
        try:
            return self._download(cand, cat, image_type, query)
        except Exception as exc:  # noqa: BLE001 - a worker must never take the batch down
            log.exception("Unexpected error downloading %s", cand.uid)
            self._fail(cand, cat, image_type, f"unexpected error: {exc}", permanent=False)
            self.stats.inc("failed")
            return "failed"

    # ---- internals ----------------------------------------------------
    def _fail(self, cand: Candidate, cat: Category, image_type: str, reason: str, permanent: bool) -> None:
        self.store.add_failure(cand.uid, cand.provider, cand.item_id, cand.url, cand.page_url,
                               cat.path, image_type, reason, permanent)

    def _download(self, cand: Candidate, cat: Category, image_type: str, query: str) -> str:
        out_dir = self.config.output_dir.joinpath(*cat.parts, image_type)
        out_dir.mkdir(parents=True, exist_ok=True)
        safe_id = re.sub(r"[^A-Za-z0-9_.-]", "_", cand.item_id)[:80]
        part = out_dir / f"{cand.provider}_{safe_id}.part"

        ok, reason, permanent = self._fetch(cand.url, part)
        if not ok:
            part.unlink(missing_ok=True)
            self._fail(cand, cat, image_type, reason, permanent)
            self.stats.inc("failed")
            log.warning("Download failed %s: %s", cand.uid, reason)
            return "failed"

        result = validate_file(part, self.config)
        if not result.ok:
            part.unlink(missing_ok=True)
            self._fail(cand, cat, image_type, f"rejected: {result.reason}", permanent=True)
            self.stats.inc("rejected_resolution" if "resolution" in result.reason else "rejected_invalid")
            log.info("Rejected %s: %s", cand.uid, result.reason)
            return "rejected"

        final = out_dir / f"{cand.provider}_{safe_id}_{result.width}x{result.height}.{result.fmt}"
        rel = final.relative_to(self.config.output_dir).as_posix()

        phash = ""
        if self.dedupe.enabled:
            try:
                phash = self.dedupe.compute(part)
            except Exception as exc:  # noqa: BLE001
                part.unlink(missing_ok=True)
                self._fail(cand, cat, image_type, f"rejected: hashing failed ({exc})", permanent=True)
                self.stats.inc("rejected_invalid")
                return "rejected"
            existing = self.dedupe.check_and_add(phash, rel)
            if existing:
                part.unlink(missing_ok=True)
                self._fail(cand, cat, image_type, f"duplicate of {existing}", permanent=True)
                self.stats.inc("duplicates")
                return "duplicate"

        os.replace(part, final)

        if cand.resolution_basis == "resized":
            status = "provider-resized"
        elif cand.width and cand.height and not cand.dims_estimated and (cand.width, cand.height) != (result.width, result.height):
            status = "unverified"  # source-reported size differs from the file we received
        else:
            status = "native"  # the provider's original file; this tool never upscales

        self.store.add_image({
            "filename": rel, "category_path": cat.path, "main_category": cat.main, "subcategory": cat.folder,
            "image_type": image_type, "source": cand.provider, "source_id": cand.item_id,
            "original_url": cand.url, "page_url": cand.page_url, "creator": cand.creator,
            "license": cand.license, "license_family": cand.family, "license_url": cand.license_url,
            "attribution_required": "yes" if attribution_required(cand.family) else "no",
            "attribution_text": cand.attribution, "width": result.width, "height": result.height,
            "format": result.fmt, "file_size": final.stat().st_size,
            "download_date": time.strftime("%Y-%m-%d %H:%M:%S"),
            "native_resolution_status": status, "resolution_tier": result.tier,
            "phash": phash, "query": query,
        })
        self.stats.inc("downloaded")
        return "saved"

    def _backoff(self, attempt: int, retry_after: str | None = None) -> None:
        if retry_after and retry_after.isdigit():
            delay = min(120.0, float(retry_after))
        else:
            delay = min(60.0, float(self.config.backoff_base_seconds) * (2 ** attempt))
        time.sleep(delay + random.uniform(0, 1))

    def _fetch(self, url: str, part: Path) -> tuple[bool, str, bool]:
        """Returns (ok, reason, permanent_failure)."""
        max_bytes = self.config.max_file_bytes
        last_error = "unknown error"
        for attempt in range(int(self.config.max_retries) + 1):
            try:
                with self.session.get(url, stream=True, timeout=float(self.config.request_timeout_seconds)) as resp:
                    if resp.status_code == 429 or resp.status_code >= 500:
                        last_error = f"HTTP {resp.status_code}"
                        self._backoff(attempt, resp.headers.get("Retry-After"))
                        continue
                    if resp.status_code >= 400:
                        return False, f"HTTP {resp.status_code}", True
                    ctype = resp.headers.get("Content-Type", "").lower()
                    if ctype and not ctype.startswith(("image/", "application/octet-stream", "binary/")):
                        return False, f"unexpected content-type {ctype}", True
                    clen = resp.headers.get("Content-Length", "")
                    if clen.isdigit() and int(clen) > max_bytes:
                        return False, "file too large", True
                    written = 0
                    with open(part, "wb") as fh:
                        for chunk in resp.iter_content(1 << 16):
                            if not chunk:
                                continue
                            written += len(chunk)
                            if written > max_bytes:
                                raise _TooLarge()
                            fh.write(chunk)
                    if clen.isdigit() and not resp.headers.get("Content-Encoding") and written != int(clen):
                        raise requests.RequestException(f"truncated download ({written}/{clen} bytes)")
                    return True, "", False
            except _TooLarge:
                return False, "file too large", True
            except (requests.RequestException, OSError) as exc:
                last_error = str(exc)
                self._backoff(attempt)
        return False, f"failed after retries: {last_error}", False
