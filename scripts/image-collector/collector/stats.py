"""Thread-safe session counters shared by the downloader, collector and dashboard."""
from __future__ import annotations

import threading
from collections import defaultdict


class Stats:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._counters: dict[str, int] = defaultdict(int)
        self._progress: dict[tuple[str, str], tuple[int, int]] = {}
        self.current = ""

    def inc(self, name: str, n: int = 1) -> None:
        with self._lock:
            self._counters[name] += n

    def set_progress(self, path: str, image_type: str, have: int, target: int) -> None:
        with self._lock:
            self._progress[(path, image_type)] = (have, target)

    def snapshot(self) -> dict[str, int]:
        with self._lock:
            return dict(self._counters)

    def progress(self) -> list[tuple[str, str, int, int]]:
        with self._lock:
            return [(p, t, h, tg) for (p, t), (h, tg) in self._progress.items()]
