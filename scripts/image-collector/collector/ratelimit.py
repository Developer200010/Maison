"""Client-side rate limiting and API request budgets."""
from __future__ import annotations

import threading
import time
from collections import deque


class BudgetExhausted(Exception):
    """The configured maximum number of API requests has been reached."""


class RateLimiter:
    """Sliding-window limiter: at most max_calls per period seconds; supports server-driven blocking."""

    def __init__(self, max_calls: int, period: float):
        self.max_calls = max(1, int(max_calls))
        self.period = float(period)
        self._calls: deque[float] = deque()
        self._blocked_until = 0.0
        self._lock = threading.Lock()

    def block_for(self, seconds: float) -> None:
        with self._lock:
            self._blocked_until = max(self._blocked_until, time.monotonic() + max(0.0, seconds))

    def wait(self) -> None:
        while True:
            with self._lock:
                now = time.monotonic()
                while self._calls and now - self._calls[0] >= self.period:
                    self._calls.popleft()
                if now >= self._blocked_until and len(self._calls) < self.max_calls:
                    self._calls.append(now)
                    return
                if now < self._blocked_until:
                    delay = self._blocked_until - now
                else:
                    delay = self.period - (now - self._calls[0])
            time.sleep(max(0.05, delay))


class ApiBudget:
    """Counts API requests globally and per provider; raises BudgetExhausted when a cap is hit."""

    def __init__(self, total: int | None, per_provider: dict[str, int | None]):
        self.total = int(total) if total else None
        self.per_provider = {k: int(v) for k, v in per_provider.items() if v}
        self._used: dict[str, int] = {}
        self._lock = threading.Lock()

    def consume(self, provider: str) -> None:
        with self._lock:
            used_total = sum(self._used.values())
            if self.total is not None and used_total >= self.total:
                raise BudgetExhausted(f"max_api_requests ({self.total}) reached")
            cap = self.per_provider.get(provider)
            if cap is not None and self._used.get(provider, 0) >= cap:
                raise BudgetExhausted(f"{provider}: max_api_requests ({cap}) reached")
            self._used[provider] = self._used.get(provider, 0) + 1

    def used(self, provider: str | None = None) -> int:
        with self._lock:
            return self._used.get(provider, 0) if provider else sum(self._used.values())

    def remaining(self, provider: str | None = None) -> int | None:
        with self._lock:
            options = []
            if self.total is not None:
                options.append(self.total - sum(self._used.values()))
            if provider and provider in self.per_provider:
                options.append(self.per_provider[provider] - self._used.get(provider, 0))
            return max(0, min(options)) if options else None
