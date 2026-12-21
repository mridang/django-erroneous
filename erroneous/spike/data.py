"""Dataclass, enum and constant fixtures."""
import enum
from dataclasses import dataclass, field
from typing import Final


@dataclass
class Point:
    """A dataclass whose fields change."""

    x: int
    y: int = 0
    removed_field: int = 0
    type_field: int = 0
    default_field: int = 1
    order_b: int = 0
    order_a: int = 0


@dataclass
class Extra:
    """A dataclass that gains fields."""

    x: int


@dataclass(frozen=True)
class Mutable:
    """Becomes frozen."""

    x: int


@dataclass(frozen=True)
class Frozen:
    """Stops being frozen."""

    x: int


@dataclass
class RemovedData:
    """Removed in the removals PR."""

    x: int
    required_new: int


class Color(enum.Enum):
    """An enum whose members change."""

    RED = 1
    GREEN = 2
    BLUE = 3
    CYAN = 40
    MAGENTA = 5
    YELLOW = 6


class Level(enum.Enum):
    """An enum whose base changes."""

    LOW = 1
    HIGH = 2


class Mode(enum.Enum):
    """An enum that loses a mixin."""

    FAST = "fast"
    SLOW = "slow"


class Grow(enum.Enum):
    """An enum that gains a member."""

    ONE = 1


class RemovedEnum(enum.Enum):
    """Removed in the removals PR."""

    A = 1


MAX_RETRIES = 4
"""Constant whose value changes."""

REMOVED_CONST = 1
"""Constant that is removed."""

NAME: str = "erroneous"
"""Constant whose annotation changes."""

TIMEOUT: Final = 2.5
"""Final constant whose value changes."""

LIMITS = (1, 2, 4)
"""Constant tuple that changes."""

STAYS = 1
"""Constant that stays."""

_PRIVATE_CONST = 1
"""Private constant that changes."""
