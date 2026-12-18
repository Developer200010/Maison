"""Image validation (Pillow) plus resolution / aspect-ratio rules driven by config."""
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from PIL import Image, UnidentifiedImageError

from ..config import Config, parse_ratio


@dataclass
class ValidationResult:
    ok: bool
    reason: str = ""
    width: int = 0
    height: int = 0
    fmt: str = ""       # normalised: jpg | png | webp | ...
    tier: str = ""      # "4k" | "hd" | "sub-hd"


def meets_min(w: int, h: int, cfg: Config) -> bool:
    min_w, min_h = int(cfg.minimum_width), int(cfg.minimum_height)
    if cfg.resolution_mode == "both_sides":
        return w >= min_w and h >= min_h
    return max(w, h) >= max(min_w, min_h) and min(w, h) >= int(cfg.minimum_short_side)


def resolution_tier(w: int, h: int, cfg: Config) -> str:
    long_side = max(w, h)
    if long_side >= int(cfg.uhd_threshold):
        return "4k"
    if long_side >= int(cfg.hd_threshold):
        return "hd"
    return "sub-hd"


def aspect_score(w: int | None, h: int | None, cfg: Config) -> float:
    """Lower is better. Unknown dimensions score 0.5 so they sort last."""
    if not w or not h:
        return 0.5
    ratio = w / h
    pref = parse_ratio(cfg.preferred_aspect_ratio)
    best = abs(ratio - pref) / pref
    for extra in cfg.acceptable_aspect_ratios:
        r = parse_ratio(extra)
        best = min(best, abs(ratio - r) / r + 0.02)
    return best


def aspect_ok(w: int | None, h: int | None, cfg: Config) -> bool:
    if not w or not h:
        return True
    return aspect_score(w, h, cfg) <= float(cfg.aspect_tolerance)


def _norm_format(fmt: str) -> str:
    fmt = (fmt or "").lower()
    return "jpg" if fmt == "jpeg" else fmt


def validate_file(path: Path, cfg: Config) -> ValidationResult:
    try:
        with Image.open(path) as im:
            im.verify()  # structural check; the image must be reopened afterwards
        with Image.open(path) as im:
            fmt = _norm_format(im.format or "")
            w, h = im.size
            im.load()    # fully decode to catch truncated files
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError, Image.DecompressionBombError) as exc:
        return ValidationResult(False, f"invalid image: {exc}")

    if fmt not in cfg.allowed_formats:
        return ValidationResult(False, f"format {fmt or 'unknown'} not allowed", w, h, fmt)
    if not meets_min(w, h, cfg):
        return ValidationResult(False, f"resolution {w}x{h} below minimum", w, h, fmt)
    if cfg.strict_aspect and not aspect_ok(w, h, cfg):
        return ValidationResult(False, f"aspect ratio {w / h:.2f} outside tolerance", w, h, fmt)
    return ValidationResult(True, "", w, h, fmt, resolution_tier(w, h, cfg))
