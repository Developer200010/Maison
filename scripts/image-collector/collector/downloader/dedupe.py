"""Perceptual-hash duplicate detection (imagehash.phash). The index is rebuilt from images.csv on resume."""
from __future__ import annotations

import threading
from pathlib import Path

import imagehash
from PIL import Image


class DuplicateIndex:
    def __init__(self, enabled: bool, threshold: int):
        self.enabled = enabled
        self.threshold = int(threshold)
        self._hashes: list[tuple[int, str]] = []
        self._lock = threading.Lock()

    def load(self, rows: list[dict]) -> None:
        with self._lock:
            for row in rows:
                hex_hash = str(row.get("phash", "")).strip()
                if hex_hash:
                    try:
                        self._hashes.append((int(hex_hash, 16), str(row.get("filename", ""))))
                    except ValueError:
                        continue

    @staticmethod
    def compute(path: Path) -> str:
        with Image.open(path) as im:
            return str(imagehash.phash(im.convert("RGB")))

    def check_and_add(self, hex_hash: str, filename: str) -> str | None:
        """Return the filename of an existing near-duplicate, else register this hash and return None."""
        if not self.enabled or not hex_hash:
            return None
        value = int(hex_hash, 16)
        with self._lock:
            for other, name in self._hashes:
                if bin(value ^ other).count("1") <= self.threshold:
                    return name
            self._hashes.append((value, filename))
        return None
