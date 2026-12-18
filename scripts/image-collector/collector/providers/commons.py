"""Wikimedia Commons via the MediaWiki Action API (https://commons.wikimedia.org/w/api.php).

No key needed, but Wikimedia requires a meaningful User-Agent with contact information, so
`user_agent_contact` in config.json must be set. License data in `extmetadata` is free text; only
files whose LicenseShortName maps to an allowed license family are kept, and the raw string is stored.

generator=search + prop=imageinfo is the documented combination but was not exercised against the
live API while writing this module; check the first dry run's output.
"""
from __future__ import annotations

import html
import re

from .base import Candidate, Provider, SearchResult, ext_from_url

API = "https://commons.wikimedia.org/w/api.php"
ALLOWED_MIME = {"image/jpeg", "image/png", "image/webp"}
META_FIELDS = "LicenseShortName|LicenseUrl|Artist|Credit|Attribution|ImageDescription|Categories|ObjectName"


def _clean(value: str) -> str:
    text = html.unescape(re.sub(r"<[^>]+>", " ", value or ""))
    return " ".join(text.split())


def _meta(meta: dict, key: str) -> str:
    entry = meta.get(key)
    return _clean(entry.get("value", "")) if isinstance(entry, dict) else ""


class CommonsProvider(Provider):
    name = "commons"

    def unavailable_reason(self):
        if not (self.config.data.get("user_agent_contact") or "").strip():
            return "set user_agent_contact in config.json (Wikimedia requires contact info in the User-Agent)"
        return None

    def search(self, query: str, page: int) -> SearchResult:
        limit = max(1, min(int(self.settings.get("page_size", 30)), 50))
        params = {
            "action": "query", "format": "json", "formatversion": "2",
            "generator": "search", "gsrsearch": f"{query} filetype:bitmap", "gsrnamespace": 6,
            "gsrlimit": limit, "gsroffset": (page - 1) * limit,
            "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiextmetadatafilter": META_FIELDS,
        }
        data = self._request_json(API, params=params)
        pages = (data.get("query") or {}).get("pages") or []
        pages = sorted(pages, key=lambda p: p.get("index", 0))

        candidates: list[Candidate] = []
        for p in pages:
            infos = p.get("imageinfo") or []
            if not infos:
                continue
            info = infos[0]
            if info.get("mime") not in ALLOWED_MIME or not info.get("url"):
                continue
            meta = info.get("extmetadata") or {}
            lic = _meta(meta, "LicenseShortName")
            creator = _meta(meta, "Artist")
            attribution = _meta(meta, "Attribution") or _meta(meta, "Credit")
            if not attribution:
                attribution = " / ".join(x for x in (creator, "Wikimedia Commons", lic) if x)
            cats = [c.strip() for c in _meta(meta, "Categories").split("|") if c.strip()]
            description = _meta(meta, "ImageDescription")[:200]
            title = (p.get("title", "") + " " + description).strip()
            candidates.append(Candidate(
                provider=self.name, item_id=str(p.get("pageid")), url=info["url"],
                page_url=info.get("descriptionurl", ""), title=title,
                width=info.get("width"), height=info.get("height"), resolution_basis="original",
                creator=creator, license=lic, license_url=_meta(meta, "LicenseUrl"),
                attribution=attribution, tags=cats, ext_hint=ext_from_url(info["url"]),
            ))
        return SearchResult(candidates, has_more="continue" in data)
