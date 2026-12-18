"""Metadata store: images.csv/json, licenses.csv, failed-downloads.csv, plus resume indexes and counters."""
from __future__ import annotations

import logging
import os
import shutil
import threading
import time
from collections import Counter
from pathlib import Path
from typing import Any

import pandas as pd

log = logging.getLogger("collector.metadata")

IMAGE_COLUMNS = [
    "filename", "category_path", "main_category", "subcategory", "image_type", "source", "source_id",
    "original_url", "page_url", "creator", "license", "license_family", "license_url",
    "attribution_required", "attribution_text", "width", "height", "format", "file_size",
    "download_date", "native_resolution_status", "resolution_tier", "phash", "query",
]
LICENSE_COLUMNS = [
    "filename", "source", "original_url", "page_url", "creator", "license", "license_url",
    "attribution_required", "attribution_text",
]
FAILED_COLUMNS = [
    "uid", "source", "source_id", "original_url", "page_url", "category_path", "image_type",
    "reason", "permanent", "timestamp",
]


def _group_of(path: str) -> str:
    return path.rsplit("/", 1)[0] if "/" in path else path


class MetadataStore:
    def __init__(self, meta_dir: Path, resume: bool, flush_every: int):
        self.dir = Path(meta_dir)
        self.dir.mkdir(parents=True, exist_ok=True)
        self.flush_every = max(1, int(flush_every))
        self._lock = threading.RLock()
        self.rows: list[dict[str, Any]] = []
        self.failed: dict[str, dict[str, Any]] = {}
        self._uids: set[str] = set()
        self._urls: set[str] = set()
        self._perm_failed: set[str] = set()
        self._type = Counter()
        self._path = Counter()
        self._group = Counter()
        self._main = Counter()
        self._tier = Counter()
        self._since_flush = 0
        if resume:
            self._load()
        else:
            self._backup_existing()

    # ---- persistence --------------------------------------------------
    def _file(self, name: str) -> Path:
        return self.dir / name

    def _read(self, name: str) -> list[dict[str, Any]]:
        path = self._file(name)
        if not path.exists():
            return []
        try:
            return pd.read_csv(path, dtype=str, keep_default_na=False).to_dict("records")
        except (OSError, ValueError, pd.errors.ParserError) as exc:
            log.error("Could not read %s (%s); starting that table empty", path, exc)
            return []

    def _load(self) -> None:
        for row in self._read("images.csv"):
            self.rows.append(row)
            self._index(row)
        for row in self._read("failed-downloads.csv"):
            self.failed[row["uid"]] = row
            if str(row.get("permanent", "")).lower() == "yes":
                self._perm_failed.add(row["uid"])
        log.info("Resumed: %d images, %d failed/rejected records", len(self.rows), len(self.failed))

    def _backup_existing(self) -> None:
        stamp = time.strftime("%Y%m%d-%H%M%S")
        for name in ("images.csv", "images.json", "licenses.csv", "failed-downloads.csv"):
            path = self._file(name)
            if path.exists():
                shutil.move(str(path), str(path.with_name(f"{path.name}.bak-{stamp}")))

    def _write_csv(self, name: str, rows: list[dict[str, Any]], columns: list[str]) -> None:
        tmp = self._file(name + ".tmp")
        pd.DataFrame(rows, columns=columns).to_csv(tmp, index=False, encoding="utf-8")
        os.replace(tmp, self._file(name))

    def flush(self) -> None:
        with self._lock:
            self._write_csv("images.csv", self.rows, IMAGE_COLUMNS)
            self._write_csv("licenses.csv", self.rows, LICENSE_COLUMNS)
            self._write_csv("failed-downloads.csv", list(self.failed.values()), FAILED_COLUMNS)
            tmp = self._file("images.json.tmp")
            pd.DataFrame(self.rows, columns=IMAGE_COLUMNS).to_json(
                tmp, orient="records", indent=2, force_ascii=False)
            os.replace(tmp, self._file("images.json"))
            self._since_flush = 0

    # ---- indexes ------------------------------------------------------
    def _index(self, row: dict[str, Any]) -> None:
        self._uids.add(f"{row.get('source')}:{row.get('source_id')}")
        if row.get("original_url"):
            self._urls.add(row["original_url"])
        path = row.get("category_path", "")
        self._type[(path, row.get("image_type", ""))] += 1
        self._path[path] += 1
        self._group[_group_of(path)] += 1
        self._main[row.get("main_category", "")] += 1
        self._tier[str(row.get("resolution_tier", ""))] += 1

    def is_known(self, uid: str, url: str) -> bool:
        with self._lock:
            return uid in self._uids or url in self._urls or uid in self._perm_failed

    # ---- mutation -----------------------------------------------------
    def add_image(self, row: dict[str, Any]) -> None:
        with self._lock:
            self.rows.append(row)
            self._index(row)
            self.failed.pop(f"{row['source']}:{row['source_id']}", None)
            self._since_flush += 1
            if self._since_flush >= self.flush_every:
                self.flush()

    def add_failure(self, uid: str, source: str, source_id: str, url: str, page_url: str,
                    category_path: str, image_type: str, reason: str, permanent: bool) -> None:
        with self._lock:
            self.failed[uid] = {
                "uid": uid, "source": source, "source_id": source_id, "original_url": url,
                "page_url": page_url, "category_path": category_path, "image_type": image_type,
                "reason": reason, "permanent": "yes" if permanent else "no",
                "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
            }
            if permanent:
                self._perm_failed.add(uid)

    # ---- counters -----------------------------------------------------
    def count_type(self, path: str, image_type: str) -> int:
        with self._lock:
            return self._type[(path, image_type)]

    def count_path(self, path: str) -> int:
        with self._lock:
            return self._path[path]

    def count_group(self, group: str) -> int:
        with self._lock:
            return self._group[group]

    def totals(self) -> dict[str, int]:
        with self._lock:
            return {
                "total": len(self.rows), "men": self._main["men"], "women": self._main["women"],
                "kids": self._main["kids"], "hd": self._tier["hd"], "4k": self._tier["4k"],
                "failed": len(self.failed),
            }


def build_summary(store: MetadataStore) -> dict[str, Any]:
    with store._lock:
        df = pd.DataFrame(store.rows, columns=IMAGE_COLUMNS)
        failed = len(store.failed)
    if df.empty:
        return {"total_images": 0, "failed_or_rejected": failed}
    return {
        "total_images": int(len(df)),
        "by_main_category": df["main_category"].value_counts().to_dict(),
        "by_category_path": df["category_path"].value_counts().sort_index().to_dict(),
        "by_image_type": df["image_type"].value_counts().to_dict(),
        "by_resolution_tier": df["resolution_tier"].value_counts().to_dict(),
        "by_native_status": df["native_resolution_status"].value_counts().to_dict(),
        "by_source": df["source"].value_counts().to_dict(),
        "by_license_family": df["license_family"].value_counts().to_dict(),
        "by_format": df["format"].value_counts().to_dict(),
        "failed_or_rejected": failed,
    }
