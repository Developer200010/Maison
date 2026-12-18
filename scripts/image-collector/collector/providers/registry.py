"""Provider registry. Add a source by writing a Provider subclass and either:
  - adding it to PROVIDERS below, or
  - declaring it in config.json:  "providers": {"mysource": {"enabled": true, "class": "package.module:ClassName"}}
"""
from __future__ import annotations

import importlib
import logging

from ..cache import JsonCache
from ..config import Config
from ..ratelimit import ApiBudget
from .base import Provider
from .commons import CommonsProvider
from .openverse import OpenverseProvider
from .pixabay import PixabayProvider

log = logging.getLogger("collector.providers")

PROVIDERS: dict[str, type[Provider]] = {
    "pixabay": PixabayProvider,
    "openverse": OpenverseProvider,
    "commons": CommonsProvider,
}


def _resolve_class(name: str, settings: dict) -> type[Provider] | None:
    dotted = settings.get("class")
    if dotted:
        module_name, _, cls_name = dotted.partition(":")
        try:
            return getattr(importlib.import_module(module_name), cls_name)
        except (ImportError, AttributeError) as exc:
            log.error("Cannot load provider class %s for %s: %s", dotted, name, exc)
            return None
    return PROVIDERS.get(name)


def build_providers(config: Config, budget: ApiBudget, cache: JsonCache, only: list[str] | None = None) -> list[Provider]:
    providers: list[Provider] = []
    for name, settings in config.data["providers"].items():
        if only and name not in only:
            continue
        if not settings.get("enabled", True):
            continue
        cls = _resolve_class(name, settings)
        if cls is None:
            log.error("Unknown provider %r (not in registry and no 'class' given)", name)
            continue
        provider = cls(settings, config, budget, cache)
        provider.name = name
        reason = provider.unavailable_reason()
        if reason:
            log.warning("Skipping provider %s: %s", name, reason)
            continue
        providers.append(provider)
    return providers
