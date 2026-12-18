"""Pixabay API (https://pixabay.com/api/docs/). Requires a free API key (env var PIXABAY_API_KEY).

Notes (verify against the live docs before large runs):
- Default limit: 100 requests / 60 s per key; headers X-RateLimit-Remaining / X-RateLimit-Reset.
- Responses must be cached for 24 h (handled by the shared JsonCache) and images downloaded, not hotlinked.
- Pixabay discourages systematic mass downloading; keep the configured limits conservative.
- `imageURL` (original) is only returned for keys with full API access. Without it the best file is
  `largeImageURL` (~1280 px), which is below the default HD requirement and is skipped.
"""
from __future__ import annotations

import logging
import os

import requests

from .base import Candidate, Provider, SearchResult, ext_from_url

log = logging.getLogger("collector.pixabay")

LICENSE_NAME = "Pixabay Content License"
LICENSE_URL = "https://pixabay.com/service/license-summary/"


def _fit(width, height, long_side):
    if not width or not height:
        return None, None
    scale = min(1.0, long_side / max(width, height))
    return round(width * scale), round(height * scale)


class PixabayProvider(Provider):
    name = "pixabay"
    API = "https://pixabay.com/api/"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._key = os.environ.get(self.settings.get("api_key_env", "PIXABAY_API_KEY"), "").strip()
        self._warned_no_original = False

    def unavailable_reason(self):
        if not self._key:
            env = self.settings.get("api_key_env", "PIXABAY_API_KEY")
            return f"no API key (set environment variable {env}; free key at https://pixabay.com/api/docs/)"
        return None

    def _update_rate_info(self, resp: requests.Response) -> None:
        try:
            remaining = resp.headers.get("X-RateLimit-Remaining")
            if remaining is not None:
                self.remaining_requests = int(remaining)
                if self.remaining_requests <= 0:
                    reset = float(resp.headers.get("X-RateLimit-Reset", "60"))
                    self.limiter.block_for(reset)
        except ValueError:
            pass

    def search(self, query: str, page: int) -> SearchResult:
        per_page = max(3, min(int(self.settings.get("per_page", 50)), 200))
        params = {
            "key": self._key, "q": query[:100], "image_type": "photo", "safesearch": "true",
            "per_page": per_page, "page": page,
        }
        if self.config.resolution_mode == "both_sides":
            params["min_width"] = int(self.config.minimum_width)
            params["min_height"] = int(self.config.minimum_height)
        cache_params = {k: v for k, v in params.items() if k != "key"}  # never put the key in cache files
        data = self._request_json(self.API, params=params, cache_params=cache_params)

        hits = data.get("hits", [])
        candidates: list[Candidate] = []
        saw_original = False
        for hit in hits:
            ow, oh = hit.get("imageWidth"), hit.get("imageHeight")
            if hit.get("imageURL"):
                url, (w, h), basis, est = hit["imageURL"], (ow, oh), "original", False
                saw_original = True
            elif hit.get("fullHDURL"):
                url, (w, h), basis, est = hit["fullHDURL"], _fit(ow, oh, 1920), "resized", True
            else:
                url, (w, h), basis, est = hit.get("largeImageURL"), _fit(ow, oh, 1280), "resized", True
            if not url:
                continue
            tags = [t.strip() for t in str(hit.get("tags", "")).split(",") if t.strip()]
            user = hit.get("user", "")
            candidates.append(Candidate(
                provider=self.name, item_id=str(hit.get("id")), url=url, page_url=hit.get("pageURL", ""),
                title=", ".join(tags), width=w, height=h, dims_estimated=est, resolution_basis=basis,
                creator=user, license=LICENSE_NAME, license_url=LICENSE_URL,
                attribution=f"Image by {user} from Pixabay" if user else "Image from Pixabay",
                tags=tags, ext_hint=ext_from_url(url),
            ))
        if hits and not saw_original and not self._warned_no_original:
            self._warned_no_original = True
            log.warning("Pixabay returned no original-size URLs (imageURL); this key likely lacks full-size access, "
                        "so files are limited to ~1280-1920 px and will be skipped by the resolution filter.")
        total_hits = int(data.get("totalHits", 0) or 0)
        return SearchResult(candidates, has_more=page * per_page < total_hits)
