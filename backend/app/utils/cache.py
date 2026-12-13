import time
from typing import Any, Callable

_CACHE: dict[str, tuple[float, Any]] = {}


def cached(key: str, ttl_seconds: int, fn: Callable[[], Any]) -> Any:
    now = time.time()
    entry = _CACHE.get(key)
    if entry and now < entry[0]:
        return entry[1]
    val = fn()
    _CACHE[key] = (now + ttl_seconds, val)
    return val
