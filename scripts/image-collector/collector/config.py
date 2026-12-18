"""Configuration loading. Every tunable lives in config.json; nothing here is a hard limit."""
from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path
from typing import Any

DEFAULTS: dict[str, Any] = {
    "output_dir": "../../fashion-assets",
    "user_agent_contact": "",
    "images_per_category": 250,
    "images_per_subcategory": 10,
    "split_by_image_type": True,
    "minimum_width": 1920,
    "minimum_height": 1920,
    "resolution_mode": "long_side",  # "long_side" | "both_sides"
    "minimum_short_side": 1200,
    "hd_threshold": 1920,
    "uhd_threshold": 3840,
    "preferred_aspect_ratio": "1:1",
    "acceptable_aspect_ratios": ["1:1", "3:4", "4:5"],
    "strict_aspect": False,
    "aspect_tolerance": 0.12,
    "formats": ["jpg", "jpeg", "png", "webp"],
    "max_file_size_mb": 80,
    "duplicate_detection": True,
    "duplicate_threshold": 6,
    "resume_downloads": True,
    "download_concurrency": 4,
    "max_retries": 4,
    "backoff_base_seconds": 2,
    "request_timeout_seconds": 30,
    "max_api_requests": 2000,
    "max_pages_per_query": 3,
    "cache_ttl_hours": 24,
    "flush_every": 20,
    "allowed_licenses": ["cc0", "pdm", "by", "by-sa", "pixabay"],
    "query_templates": {
        "product-only": ["{qual} {term} flat lay", "{qual} {term} studio product"],
        "model-wearing": ["{who} wearing {term}"],
    },
    "blocklist_terms": ["nude", "naked", "nsfw", "topless", "lingerie", "erotic", "sexy", "porn"],
    "kids_blocklist_terms": ["swimsuit", "bikini", "underwear", "bath", "bathing", "diaper"],
    "providers": {},
}


class ConfigError(Exception):
    pass


def _merge(base: dict, over: dict) -> dict:
    out = deepcopy(base)
    for key, value in over.items():
        if isinstance(value, dict) and isinstance(out.get(key), dict):
            out[key] = _merge(out[key], value)
        else:
            out[key] = value
    return out


def parse_ratio(text: str) -> float:
    try:
        a, b = str(text).split(":")
        return float(a) / float(b)
    except (ValueError, ZeroDivisionError) as exc:
        raise ConfigError(f"Invalid aspect ratio {text!r}; use the form 'W:H' such as '1:1'") from exc


class Config:
    """Attribute access over the merged config dict (config.name -> config.data['name'])."""

    def __init__(self, data: dict[str, Any], base_dir: Path):
        self.data = data
        self.base_dir = base_dir

    def __getattr__(self, name: str) -> Any:
        data = self.__dict__.get("data")
        if data is not None and name in data:
            return data[name]
        raise AttributeError(name)

    @classmethod
    def load(cls, path: str | Path) -> "Config":
        path = Path(path).resolve()
        if not path.exists():
            raise ConfigError(f"Config file not found: {path}")
        try:
            user = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            raise ConfigError(f"config.json is not valid JSON: {exc}") from exc
        cfg = cls(_merge(DEFAULTS, user), path.parent)
        cfg.validate()
        return cfg

    def validate(self) -> None:
        d = self.data
        if d["resolution_mode"] not in ("long_side", "both_sides"):
            raise ConfigError("resolution_mode must be 'long_side' or 'both_sides'")
        parse_ratio(d["preferred_aspect_ratio"])
        for r in d["acceptable_aspect_ratios"]:
            parse_ratio(r)
        for key in ("images_per_category", "images_per_subcategory", "download_concurrency", "max_retries"):
            if int(d[key]) < 0:
                raise ConfigError(f"{key} must be >= 0")
        if int(d["download_concurrency"]) < 1:
            raise ConfigError("download_concurrency must be >= 1")

    @property
    def output_dir(self) -> Path:
        p = Path(self.data["output_dir"])
        return (p if p.is_absolute() else (self.base_dir / p)).resolve()

    @property
    def metadata_dir(self) -> Path:
        return self.output_dir / "metadata"

    @property
    def user_agent(self) -> str:
        contact = (self.data.get("user_agent_contact") or "").strip()
        base = "FashionImageCollector/1.0"
        return f"{base} ({contact})" if contact else base

    @property
    def allowed_formats(self) -> set[str]:
        fmts = {f.lower().lstrip(".") for f in self.data["formats"]}
        if "jpeg" in fmts or "jpg" in fmts:
            fmts |= {"jpeg", "jpg"}
        return fmts

    @property
    def max_file_bytes(self) -> int:
        return int(float(self.data["max_file_size_mb"]) * 1024 * 1024)

    def provider_settings(self, name: str) -> dict[str, Any]:
        return dict(self.data["providers"].get(name, {}))
