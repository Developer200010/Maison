"""Openverse API (https://api.openverse.org/v1/images/).

Anonymous access works with low limits. Optional OAuth2 (client_credentials) raises them:
  POST /v1/auth_tokens/register/  -> client_id / client_secret   (one-time, do it yourself; see README)
  POST /v1/auth_tokens/token/     -> access_token (form-encoded)
Set OPENVERSE_CLIENT_ID / OPENVERSE_CLIENT_SECRET to use a token.

Not confirmed from the docs: the numeric max page_size and rate quotas. Defaults are conservative;
override filters via providers.openverse.extra_params if the API rejects a parameter.
"""
from __future__ import annotations

import logging
import os
import time

import requests

from ..licenses import openverse_label
from .base import Candidate, Provider, ProviderError, SearchResult

log = logging.getLogger("collector.openverse")

BASE = "https://api.openverse.org/v1"


class OpenverseProvider(Provider):
    name = "openverse"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._client_id = os.environ.get(self.settings.get("client_id_env", "OPENVERSE_CLIENT_ID"), "").strip()
        self._client_secret = os.environ.get(
            self.settings.get("client_secret_env", "OPENVERSE_CLIENT_SECRET"), "").strip()
        self._token: str | None = None
        self._token_expiry = 0.0

    def _auth_headers(self) -> dict[str, str]:
        if not (self._client_id and self._client_secret):
            return {}
        if not self._token or time.time() > self._token_expiry - 60:
            try:
                self.limiter.wait()
                self.budget.consume(self.name)
                resp = self.session.post(
                    f"{BASE}/auth_tokens/token/",
                    data={"grant_type": "client_credentials", "client_id": self._client_id,
                          "client_secret": self._client_secret},
                    timeout=float(self.config.request_timeout_seconds),
                )
                resp.raise_for_status()
                body = resp.json()
                self._token = body["access_token"]
                self._token_expiry = time.time() + float(body.get("expires_in", 3600))
            except (requests.RequestException, KeyError, ValueError) as exc:
                log.warning("Openverse token request failed (%s); continuing anonymously", exc)
                self._client_id = ""  # stop retrying
                return {}
        return {"Authorization": f"Bearer {self._token}"}

    def search(self, query: str, page: int) -> SearchResult:
        page_size = max(1, int(self.settings.get("page_size", 20)))
        params = {
            "q": query[:200], "page": page, "page_size": page_size,
            "license": self.settings.get("license", "cc0,pdm,by,by-sa"),
            "category": "photograph", "mature": "false",
            "extension": "jpg,jpeg,png,webp",
        }
        params.update(self.settings.get("extra_params", {}) or {})
        headers = self._auth_headers()
        data = self._request_json(f"{BASE}/images/", params=params, headers=headers, use_cache=True)
        if not isinstance(data, dict) or "results" not in data:
            raise ProviderError("openverse: unexpected response shape")

        candidates: list[Candidate] = []
        for r in data.get("results", []):
            url = r.get("url")
            if not url:
                continue
            tags = [t.get("name", "") for t in r.get("tags") or [] if isinstance(t, dict) and t.get("name")]
            label = openverse_label(r.get("license", ""), r.get("license_version"))
            candidates.append(Candidate(
                provider=self.name, item_id=str(r.get("id")), url=url,
                page_url=r.get("foreign_landing_url", ""), title=r.get("title") or "",
                width=r.get("width"), height=r.get("height"), resolution_basis="original",
                creator=r.get("creator") or "", license=label, license_url=r.get("license_url") or "",
                attribution=r.get("attribution") or "", tags=tags,
                ext_hint=(r.get("filetype") or "").lower(),
            ))
        page_count = int(data.get("page_count", 0) or 0)
        return SearchResult(candidates, has_more=page < page_count)
