"""Provider interface. To add a source: subclass Provider, implement search(), register it (see registry.py)."""
from __future__ import annotations

import json
import logging
import random
import time
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any

import requests

from ..cache import JsonCache
from ..config import Config
from ..licenses import license_family
from ..ratelimit import ApiBudget, RateLimiter

log = logging.getLogger("collector.providers")


class ProviderError(Exception):
    pass


@dataclass
class Candidate:
    provider: str
    item_id: str
    url: str                       # file we will download
    page_url: str = ""
    title: str = ""
    width: int | None = None       # dimensions of the file at `url`, when known
    height: int | None = None
    dims_estimated: bool = False   # True when width/height were derived, not reported for this file
    resolution_basis: str = "original"  # "original" file from the source, or a provider "resized" derivative
    creator: str = ""
    license: str = ""
    license_url: str = ""
    attribution: str = ""
    tags: list[str] = field(default_factory=list)
    ext_hint: str = ""

    @property
    def uid(self) -> str:
        return f"{self.provider}:{self.item_id}"

    @property
    def family(self) -> str:
        return license_family(self.license)


@dataclass
class SearchResult:
    candidates: list[Candidate]
    has_more: bool


class Provider(ABC):
    name: str = ""

    def __init__(self, settings: dict[str, Any], config: Config, budget: ApiBudget, cache: JsonCache):
        self.settings = settings
        self.config = config
        self.budget = budget
        self.cache = cache
        self.session = requests.Session()
        self.session.headers["User-Agent"] = config.user_agent
        self.limiter = RateLimiter(settings.get("max_requests_per_window", 30), settings.get("window_seconds", 60))
        self.remaining_requests: int | None = None  # filled from response headers when the API reports it
        self.consecutive_errors = 0
        self.disabled = False

    # ---- to implement -------------------------------------------------
    def unavailable_reason(self) -> str | None:
        """Return a human-readable reason if this provider cannot run (e.g. missing API key)."""
        return None

    @abstractmethod
    def search(self, query: str, page: int) -> SearchResult:
        ...

    # ---- helpers ------------------------------------------------------
    def note_ok(self) -> None:
        self.consecutive_errors = 0

    def note_error(self) -> None:
        self.consecutive_errors += 1
        if self.consecutive_errors >= 5:
            self.disabled = True
            log.error("%s disabled for this run after 5 consecutive errors", self.name)

    def _update_rate_info(self, resp: requests.Response) -> None:
        """Hook for providers that report quota in headers."""

    def _backoff(self, attempt: int) -> None:
        delay = min(60.0, float(self.config.backoff_base_seconds) * (2 ** attempt)) + random.uniform(0, 1)
        time.sleep(delay)

    def _request_json(
        self,
        url: str,
        params: dict[str, Any] | None = None,
        headers: dict[str, str] | None = None,
        cache_params: dict[str, Any] | None = None,
        use_cache: bool = True,
    ) -> dict[str, Any]:
        cache_key = json.dumps([self.name, url, cache_params if cache_params is not None else params],
                               sort_keys=True, default=str)
        if use_cache:
            cached = self.cache.get(cache_key)
            if cached is not None:
                return cached

        last_error = "unknown error"
        for attempt in range(int(self.config.max_retries) + 1):
            self.limiter.wait()
            self.budget.consume(self.name)  # may raise BudgetExhausted (propagates to the caller)
            try:
                resp = self.session.get(url, params=params, headers=headers,
                                        timeout=float(self.config.request_timeout_seconds))
            except requests.RequestException as exc:
                last_error = str(exc)
                self._backoff(attempt)
                continue
            self._update_rate_info(resp)
            if resp.status_code == 429 or resp.status_code >= 500:
                last_error = f"HTTP {resp.status_code}"
                if resp.status_code == 429:
                    retry_after = resp.headers.get("Retry-After", "")
                    wait = float(retry_after) if retry_after.replace(".", "", 1).isdigit() else min(
                        60.0, float(self.config.backoff_base_seconds) * (2 ** attempt))
                    self.limiter.block_for(wait)
                else:
                    self._backoff(attempt)
                continue
            if resp.status_code >= 400:
                raise ProviderError(f"{self.name} HTTP {resp.status_code}: {resp.text[:200]}")
            try:
                data = resp.json()
            except ValueError as exc:
                raise ProviderError(f"{self.name} returned invalid JSON") from exc
            if use_cache:
                self.cache.put(cache_key, data)
            return data
        raise ProviderError(f"{self.name} request failed after retries ({last_error})")


def ext_from_url(url: str) -> str:
    path = url.split("?", 1)[0].rsplit("/", 1)[-1]
    if "." in path:
        return path.rsplit(".", 1)[-1].lower()[:5]
    return ""
