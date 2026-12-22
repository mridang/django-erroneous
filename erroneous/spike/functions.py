"""Function fixtures: one declaration per kind of signature change."""
import functools
from typing import Iterator, Optional


def removed_fn(a: int) -> int:
    """Removed in the removals PR."""
    return a


async def removed_async(a: int) -> int:
    """Removed in the removals PR."""
    return a


def p_type(a: int) -> int:
    """Parameter type changes."""
    return a


def p_add(a: int) -> int:
    """A required parameter is added."""
    return a


def p_drop(a: int, b: int) -> int:
    """A parameter is removed."""
    return a


def p_reorder(a: int, b: str) -> int:
    """Two parameters swap places."""
    return a


def p_rename(old: int) -> int:
    """A parameter is renamed."""
    return old


def p_to_posonly(a: int, b: int) -> int:
    """A parameter becomes positional-only."""
    return a


def p_to_kwonly(a: int, b: int) -> int:
    """A parameter becomes keyword-only."""
    return a


def p_kwonly_rename(a: int, *, key: int) -> int:
    """A keyword-only parameter is renamed."""
    return a


def p_default_removed(a: int, b: int = 1) -> int:
    """A default is removed."""
    return a


def p_default_changed(a: int, b: int = 1) -> int:
    """A default value changes."""
    return a


def p_args_removed(a: int, *args: int) -> int:
    """The var-positional parameter is removed."""
    return a


def p_kwargs_removed(a: int, **kwargs: int) -> int:
    """The var-keyword parameter is removed."""
    return a


def r_type(a: int) -> int:
    """The return annotation changes."""
    return a


def r_dropped(a: int) -> int:
    """The return annotation is dropped."""
    return a


def r_optional(a: int) -> int:
    """The return annotation becomes Optional."""
    return a


def sync_to_async(a: int) -> int:
    """A function becomes async."""
    return a


async def async_to_sync(a: int) -> int:
    """An async function becomes sync."""
    return a


def to_generator(a: int) -> list:
    """A function becomes a generator."""
    return [a]


@functools.lru_cache(maxsize=None)
def decorator_removed(a: int) -> int:
    """A decorator is removed."""
    return a


def to_private(a: int) -> int:
    """Renamed to a private name."""
    return a


def p_posonly_free(a: int, b: int) -> int:
    """Positional-only is relaxed."""
    return a


def p_kwonly_free(a: int, b: int) -> int:
    """Keyword-only is relaxed."""
    return a


def p_add_optional(a: int, b: int = 0) -> int:
    """An optional parameter is added."""
    return a


def p_add_kwonly(a: int, *, b: int = 0) -> int:
    """A keyword-only parameter with a default is added."""
    return a


def p_add_args(a: int, *args: int) -> int:
    """A var-positional parameter is added."""
    return a


def p_add_kwargs(a: int, **kwargs: int) -> int:
    """A var-keyword parameter is added."""
    return a


def p_ann_added(a: int) -> int:
    """An annotation is added to a parameter."""
    return a


def p_default_added(a: int, b: int = 1) -> int:
    """A default is added."""
    return a


def brand_new(a: int) -> int:
    """New function."""
    return a


def doc_only(a: int) -> int:
    """New docstring."""
    return a


def _private_fn(a: int) -> int:
    """Private function whose signature changes."""
    return a


def _private_removed() -> None:
    """Private function that is removed."""
