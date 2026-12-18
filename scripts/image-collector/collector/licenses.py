"""License normalisation. Unknown licenses map to 'unknown' and are rejected by the allow-list."""
from __future__ import annotations

import re

NO_ATTRIBUTION_FAMILIES = {"cc0", "pdm", "pixabay"}


def license_family(name: str) -> str:
    """Map a free-text license label to a canonical family: cc0, pdm, by, by-sa, by-nc, ..., pixabay, unknown."""
    s = re.sub(r"[\s_]+", "-", (name or "").lower().strip())
    if not s:
        return "unknown"
    if s.startswith("cc0") or "cc-zero" in s:
        return "cc0"
    if s.startswith(("pdm", "public-domain", "pd-")) or s == "pd":
        return "pdm"
    m = re.match(r"cc-(by(?:-nc)?(?:-nd|-sa)?)(?:-|$)", s)
    if m:
        return m.group(1)
    if "pixabay" in s:
        return "pixabay"
    return "unknown"


def attribution_required(family: str) -> bool:
    return family not in NO_ATTRIBUTION_FAMILIES


def openverse_label(lic: str, version: str | None) -> str:
    lic = (lic or "").lower()
    version = (version or "").strip()
    if lic == "cc0":
        return f"CC0 {version or '1.0'}"
    if lic == "pdm":
        return "Public Domain Mark 1.0"
    return f"CC {lic.upper()} {version}".strip()
