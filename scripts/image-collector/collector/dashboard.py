"""Terminal dashboard (rich) and final report."""
from __future__ import annotations

import logging
from typing import Any

from rich.console import Console, Group
from rich.live import Live
from rich.logging import RichHandler
from rich.panel import Panel
from rich.table import Table

from .metadata import MetadataStore, build_summary
from .providers.base import Provider
from .ratelimit import ApiBudget
from .stats import Stats

console = Console()


def make_console_log_handler() -> logging.Handler:
    handler = RichHandler(console=console, show_path=False, rich_tracebacks=False)
    handler.setLevel(logging.WARNING)
    return handler


class Dashboard:
    def __init__(self, stats: Stats, store: MetadataStore, budget: ApiBudget,
                 providers: list[Provider], live: bool = True):
        self.stats, self.store, self.budget, self.providers = stats, store, budget, providers
        self.live_enabled = live
        self._live: Live | None = None

    def render(self) -> Group:
        s = self.stats.snapshot()
        t = self.store.totals()
        g = lambda k: s.get(k, 0)  # noqa: E731

        main = Table.grid(padding=(0, 3))
        main.add_column(style="bold")
        main.add_column(justify="right")
        main.add_column(style="bold")
        main.add_column(justify="right")
        main.add_row("Discovered (session)", str(g("discovered")), "Downloaded (session)", str(g("downloaded")))
        main.add_row("Library total", str(t["total"]), "Dry-run would download", str(g("would_download")))
        main.add_row("Men", str(t["men"]), "HD (1920-3839 px)", str(t["hd"]))
        main.add_row("Women", str(t["women"]), "4K (>=3840 px)", str(t["4k"]))
        main.add_row("Kids", str(t["kids"]), "Duplicates skipped", str(g("duplicates")))
        main.add_row("Failed downloads", str(g("failed")), "Already known (skipped)", str(g("skipped_known")))
        main.add_row("Rejected: resolution", str(g("rejected_resolution")), "Rejected: license", str(g("rejected_license")))
        main.add_row("Rejected: content", str(g("rejected_content")), "Rejected: invalid/aspect",
                     str(g("rejected_invalid") + g("rejected_aspect")))

        api = Table(show_header=True, header_style="bold", box=None, padding=(0, 2))
        api.add_column("Provider")
        api.add_column("Used", justify="right")
        api.add_column("Budget left", justify="right")
        api.add_column("API-reported left", justify="right")
        for p in self.providers:
            left = self.budget.remaining(p.name)
            api.add_row(p.name + (" (disabled)" if p.disabled else ""), str(self.budget.used(p.name)),
                        "-" if left is None else str(left),
                        "n/a" if p.remaining_requests is None else str(p.remaining_requests))

        prog = Table(show_header=True, header_style="bold", box=None, padding=(0, 2))
        prog.add_column("Subcategory")
        prog.add_column("Type")
        prog.add_column("Progress", justify="right")
        for path, image_type, have, target in self.stats.progress()[-12:]:
            prog.add_row(path, image_type, f"{have}/{target}")

        return Group(
            Panel(main, title="Fashion image collector", subtitle=self.stats.current or "idle"),
            Panel(api, title="API usage"),
            Panel(prog, title="Subcategory progress (latest)"),
        )

    def __enter__(self) -> "Dashboard":
        if self.live_enabled:
            self._live = Live(get_renderable=self.render, console=console, refresh_per_second=2)
            self._live.start()
        return self

    def __exit__(self, *exc: Any) -> None:
        if self._live:
            self._live.stop()  # keeps the final frame on screen
        else:
            console.print(self.render())


def print_summary(store: MetadataStore) -> dict[str, Any]:
    summary = build_summary(store)
    table = Table(title="Collection summary", show_header=True, header_style="bold")
    table.add_column("Metric")
    table.add_column("Value")
    for key, value in summary.items():
        if key == "by_category_path":
            continue
        table.add_row(key, str(value))
    console.print(table)
    paths = summary.get("by_category_path")
    if paths:
        sub = Table(title="Images per subcategory", show_header=True, header_style="bold")
        sub.add_column("Subcategory")
        sub.add_column("Images", justify="right")
        for path, n in paths.items():
            sub.add_row(path, str(n))
        console.print(sub)
    return summary
