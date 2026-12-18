"""Image discovery: walks categories x image types x queries x providers x pages and feeds the downloader."""
from __future__ import annotations

import logging
import math
import re
from concurrent.futures import ThreadPoolExecutor, as_completed

from .categories import IMAGE_TYPES, Category, build_queries
from .config import Config
from .downloader import Downloader, aspect_ok, aspect_score, meets_min
from .metadata import MetadataStore
from .providers.base import Candidate, Provider, ProviderError
from .ratelimit import BudgetExhausted
from .stats import Stats

log = logging.getLogger("collector.discovery")


def _term_regex(terms: list[str]) -> re.Pattern | None:
    terms = [t.strip() for t in terms if t.strip()]
    if not terms:
        return None
    return re.compile(r"\b(?:" + "|".join(re.escape(t) for t in terms) + r")", re.IGNORECASE)


class Collector:
    def __init__(self, config: Config, providers: list[Provider], store: MetadataStore,
                 downloader: Downloader, stats: Stats, dry_run: bool = False):
        self.config = config
        self.providers = providers
        self.store = store
        self.downloader = downloader
        self.stats = stats
        self.dry_run = dry_run
        self._virtual: dict[tuple[str, str], int] = {}  # dry-run: images we *would* have downloaded
        self._allowed = {x.lower() for x in config.allowed_licenses}
        self._block_all = _term_regex(list(config.blocklist_terms))
        self._block_kids = _term_regex(list(config.blocklist_terms) + list(config.kids_blocklist_terms))
        self._pool = ThreadPoolExecutor(max_workers=int(config.download_concurrency))

    def close(self) -> None:
        self._pool.shutdown(wait=False, cancel_futures=True)

    # ---- targets ------------------------------------------------------
    def _type_targets(self) -> dict[str, int]:
        total = int(self.config.images_per_subcategory)
        if not self.config.split_by_image_type:
            return {"*": total}
        first = math.ceil(total / 2)
        return {IMAGE_TYPES[0]: first, IMAGE_TYPES[1]: total - first}

    def _have(self, cat: Category, image_type: str) -> int:
        key = (cat.path, image_type)
        if self.config.split_by_image_type:
            return self.store.count_type(cat.path, image_type) + self._virtual.get(key, 0)
        return self.store.count_path(cat.path) + sum(v for (p, _), v in self._virtual.items() if p == cat.path)

    def _need(self, cat: Category, image_type: str, target: int) -> int:
        group_left = int(self.config.images_per_category) - self.store.count_group(cat.group_path) \
            - sum(v for (p, _), v in self._virtual.items() if p.startswith(cat.group_path + "/"))
        return min(target - self._have(cat, image_type), group_left)

    # ---- run ----------------------------------------------------------
    def run(self, categories: list[Category]) -> None:
        targets = self._type_targets()
        for cat in categories:
            for image_type in IMAGE_TYPES:
                target = targets.get(image_type, targets.get("*", 0))
                if target <= 0:
                    continue
                self._collect(cat, image_type, target)

    def _collect(self, cat: Category, image_type: str, target: int) -> None:
        if self._need(cat, image_type, target) <= 0:
            self.stats.set_progress(cat.path, image_type, self._have(cat, image_type), target)
            return
        self.stats.current = f"{cat.path} [{image_type}]"
        max_pages = 1 if self.dry_run else max(1, int(self.config.max_pages_per_query))

        for query in build_queries(cat, image_type, self.config.query_templates):
            for provider in self.providers:
                page = 1
                while page <= max_pages and not provider.disabled:
                    need = self._need(cat, image_type, target)
                    if need <= 0:
                        self.stats.set_progress(cat.path, image_type, self._have(cat, image_type), target)
                        return
                    try:
                        result = provider.search(query, page)
                    except BudgetExhausted:
                        raise
                    except ProviderError as exc:
                        log.warning("%s search failed for %r: %s", provider.name, query, exc)
                        provider.note_error()
                        break
                    provider.note_ok()
                    self.stats.inc("discovered", len(result.candidates))

                    accepted = self._filter(result.candidates, cat)
                    accepted.sort(key=lambda c: aspect_score(c.width, c.height, self.config))
                    batch = accepted[:need]
                    if batch:
                        self._process(batch, cat, image_type, query)
                    self.stats.set_progress(cat.path, image_type, self._have(cat, image_type), target)
                    if not result.has_more or not result.candidates:
                        break
                    page += 1
        self.stats.set_progress(cat.path, image_type, self._have(cat, image_type), target)

    def _process(self, batch: list[Candidate], cat: Category, image_type: str, query: str) -> None:
        if self.dry_run:
            self._virtual[(cat.path, image_type)] = self._virtual.get((cat.path, image_type), 0) + len(batch)
            self.stats.inc("would_download", len(batch))
            for c in batch[:3]:
                log.info("[dry-run] %s %s -> %s/%s (%s, %sx%s)", c.provider, c.url, cat.path, image_type,
                         c.license, c.width, c.height)
            return
        futures = [self._pool.submit(self.downloader.download, c, cat, image_type, query) for c in batch]
        for future in as_completed(futures):
            future.result()

    # ---- filtering ----------------------------------------------------
    def _filter(self, candidates: list[Candidate], cat: Category) -> list[Candidate]:
        block = self._block_kids if cat.main == "kids" else self._block_all
        out: list[Candidate] = []
        seen: set[str] = set()
        for c in candidates:
            if c.uid in seen or self.store.is_known(c.uid, c.url):
                self.stats.inc("skipped_known")
                continue
            seen.add(c.uid)
            if c.family not in self._allowed:
                self.stats.inc("rejected_license")
                continue
            if block and block.search(" ".join([c.title, *c.tags])):
                self.stats.inc("rejected_content")
                continue
            if c.width and c.height and not meets_min(c.width, c.height, self.config):
                self.stats.inc("rejected_resolution")
                continue
            if self.config.strict_aspect and not aspect_ok(c.width, c.height, self.config):
                self.stats.inc("rejected_aspect")
                continue
            out.append(c)
        return out
