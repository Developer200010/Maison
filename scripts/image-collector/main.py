#!/usr/bin/env python3
"""Fashion image collector entry point. See README.md for setup and example commands."""
from __future__ import annotations

import argparse
import json
import logging
import sys
from logging.handlers import RotatingFileHandler
from pathlib import Path

from collector.cache import JsonCache
from collector.categories import CATEGORIES, ensure_directories, select_categories
from collector.config import Config, ConfigError
from collector.dashboard import Dashboard, console, make_console_log_handler, print_summary
from collector.discovery import Collector
from collector.downloader import Downloader, DuplicateIndex
from collector.metadata import MetadataStore, build_summary
from collector.providers import build_providers
from collector.ratelimit import ApiBudget, BudgetExhausted
from collector.stats import Stats

HERE = Path(__file__).resolve().parent


def parse_args(argv=None) -> argparse.Namespace:
    p = argparse.ArgumentParser(description="Collect openly licensed fashion images via provider APIs.")
    p.add_argument("--config", default=str(HERE / "config.json"), help="path to config.json")
    p.add_argument("--category", action="append",
                   help="category path prefix, repeatable: men | women/clothing | men/clothing/jeans")
    p.add_argument("--list-categories", action="store_true", help="print valid category paths and exit")
    p.add_argument("--limit", type=int, help="override images_per_subcategory for this run")
    p.add_argument("--providers", help="comma-separated provider names to use (default: all enabled)")
    p.add_argument("--max-api-requests", type=int, help="override max_api_requests for this run")
    p.add_argument("--concurrency", type=int, help="override download_concurrency for this run")
    p.add_argument("--dry-run", action="store_true", help="query APIs and report candidates; download nothing")
    p.add_argument("--report", action="store_true", help="print the summary of the existing library and exit")
    p.add_argument("--no-dashboard", action="store_true", help="disable the live terminal dashboard")
    return p.parse_args(argv)


def setup_logging(config: Config) -> None:
    log_dir = config.output_dir / "logs"
    log_dir.mkdir(parents=True, exist_ok=True)
    root = logging.getLogger()
    root.setLevel(logging.INFO)
    file_handler = RotatingFileHandler(log_dir / "collector.log", maxBytes=5_000_000, backupCount=3, encoding="utf-8")
    file_handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s: %(message)s"))
    root.addHandler(file_handler)
    root.addHandler(make_console_log_handler())


def main(argv=None) -> int:
    args = parse_args(argv)

    if args.list_categories:
        for c in CATEGORIES:
            print(c.path)
        return 0

    try:
        config = Config.load(args.config)
    except ConfigError as exc:
        print(f"Config error: {exc}", file=sys.stderr)
        return 2
    if args.limit is not None:
        config.data["images_per_subcategory"] = args.limit
    if args.max_api_requests is not None:
        config.data["max_api_requests"] = args.max_api_requests
    if args.concurrency is not None:
        config.data["download_concurrency"] = max(1, args.concurrency)

    setup_logging(config)
    log = logging.getLogger("collector.main")
    ensure_directories(config.output_dir)
    store = MetadataStore(config.metadata_dir, resume=bool(config.resume_downloads), flush_every=int(config.flush_every))

    if args.report:
        print_summary(store)
        return 0

    try:
        categories = select_categories(args.category)
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 2

    budget = ApiBudget(config.max_api_requests,
                       {name: s.get("max_api_requests") for name, s in config.data["providers"].items()})
    cache = JsonCache(config.output_dir / ".cache" / "search", float(config.cache_ttl_hours))
    only = [x.strip() for x in args.providers.split(",")] if args.providers else None
    providers = build_providers(config, budget, cache, only)
    if not providers:
        console.print("[red]No usable providers.[/red] Set PIXABAY_API_KEY and/or user_agent_contact in config.json, "
                      "or enable openverse (works anonymously). See README.md.")
        return 2

    dedupe = DuplicateIndex(bool(config.duplicate_detection), int(config.duplicate_threshold))
    dedupe.load(store.rows)
    stats = Stats()
    downloader = Downloader(config, store, dedupe, stats)
    collector = Collector(config, providers, store, downloader, stats, dry_run=args.dry_run)

    log.info("Run start: %d subcategories, providers=%s, dry_run=%s, output=%s",
             len(categories), [p.name for p in providers], args.dry_run, config.output_dir)
    try:
        with Dashboard(stats, store, budget, providers, live=not args.no_dashboard):
            try:
                collector.run(categories)
            except BudgetExhausted as exc:
                log.warning("Stopping: %s", exc)
            except KeyboardInterrupt:
                log.warning("Interrupted; saving progress")
    finally:
        collector.close()
        store.flush()

    summary = print_summary(store)
    (config.metadata_dir / "summary.json").write_text(json.dumps(build_summary(store), indent=2, default=str),
                                                      encoding="utf-8")
    log.info("Run finished: %s", summary.get("total_images", 0))
    return 0


if __name__ == "__main__":
    sys.exit(main())
