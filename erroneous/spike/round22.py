"""Fixture module for the v22 round."""
import abc
import dataclasses
import enum
from typing import Any, Dict, List, Optional, Union

STAYS22 = 1
"""A constant that stays."""

ADDED22 = 4
"""A new constant."""

GONE_CONST22 = 2
"""A constant that goes."""

RETYPED_CONST22: int = 3
"""A constant whose annotation changes."""


def nb_opt(a: int, b: int = 0) -> int:
    """Gains an optional parameter."""
    return a


def nb_kwonly(a: int, *, key: int = 0) -> int:
    """Gains a keyword-only optional parameter."""
    return a


def nb_args(a: int, *args: int) -> int:
    """Gains var-positional."""
    return a


def nb_kwargs(a: int, **kwargs: int) -> int:
    """Gains var-keyword."""
    return a


def nb_req_to_opt(a: int, b: int = 0) -> int:
    """A required parameter becomes optional."""
    return a + b


def nb_widen(a: Union[int, str]) -> int:
    """A parameter type is widened."""
    return a


def nb_narrow_return(a: int) -> int:
    """A return type is narrowed."""
    return a


def nb_doc(a: int) -> int:
    """New description."""
    return a


def nb_body(a: int) -> int:
    """Only the body changes."""
    return a + 1


def nb_ann_added(a: int) -> int:
    """An annotation is added."""
    return a


def _nb_private_sig(a: int, b: int) -> int:
    """A private function changes its signature."""
    return a


def nb_second() -> int:
    """Second of two."""
    return 2


def nb_first() -> int:
    """First of two."""
    return 1


def nb_new(a: int) -> int:
    """A new function."""
    return a


async def nb_new_async(a: int) -> int:
    """A new async function."""
    return a


def br_removed() -> int:
    """A function that is removed."""
    return 1


def br_rename(old: int) -> int:
    """A parameter is renamed."""
    return old


def br_add_required(a: int) -> int:
    """A required parameter is added."""
    return a


def br_drop(a: int, b: int) -> int:
    """A parameter is dropped."""
    return a + b


def br_default_removed(a: int, b: int = 1) -> int:
    """A default is removed."""
    return a + b


def br_default_changed(a: int, b: int = 1) -> int:
    """A default is changed."""
    return a + b


def br_to_kwonly(a: int, b: int) -> int:
    """A parameter becomes keyword-only."""
    return a + b


def br_to_posonly(a: int, b: int) -> int:
    """A parameter becomes positional-only."""
    return a + b


def br_return_type(a: int) -> int:
    """The return type changes."""
    return a


def br_args_removed(a: int, *args: int) -> int:
    """Var-positional is removed."""
    return a


def br_kwargs_removed(a: int, **kwargs: int) -> int:
    """Var-keyword is removed."""
    return a


def br_moved(a: int, b: str) -> int:
    """Two parameters swap."""
    return a


def br_private_now(a: int) -> int:
    """A function that becomes private."""
    return a


class NbGainsMembers:
    """A class that gains members."""

    stays: int = 1
    """Stays."""

    added: int = 2
    """Added."""

    def own(self) -> int:
        """Stays."""
        return 1

    def added_method(self) -> int:
        """Added."""
        return 1

    @property
    def added_prop(self) -> int:
        """Added property."""
        return 1

    def opt(self, a: int, b: int = 0) -> int:
        """Gains an optional parameter."""
        return a

    def body(self) -> int:
        """Only the body changes."""
        return 2

    def doc(self) -> int:
        """New description."""
        return 1

    def _private(self, a: int, b: int) -> int:
        """Private method."""
        return a

    def second(self) -> int:
        """Second."""
        return 2

    def first(self) -> int:
        """First."""
        return 1


class NbInit:
    """A class whose constructor gains optional parameters."""

    def __init__(self, a: int, b: int = 0) -> None:
        self.a = a


class NbStatic:
    """A class with static and class methods."""

    @staticmethod
    def make(a: int, b: int = 0) -> int:
        """Gains an optional parameter."""
        return a

    @classmethod
    def build(cls, a: int, *, key: int = 0) -> int:
        """Gains a keyword-only optional parameter."""
        return a


class NbEnum(enum.Enum):
    """An enum that gains a member."""

    A = 1
    B = 2
    C = 3


@dataclasses.dataclass
class NbData:
    """A dataclass that gains a defaulted field."""

    x: int
    y: int = 0
    z: int = 0


class NbBase:
    """A base class."""

    def run(self) -> int:
        """Runs."""
        return 1


class NbChild(NbBase):
    """A child class."""

    def extra(self) -> int:
        """Extra."""
        return 1

    def more(self) -> int:
        """More."""
        return 1


class NbNewClass:
    """A new class."""

    def run(self) -> int:
        """Runs."""
        return 1


class BrMembers:
    """A class that loses and changes members."""

    kept: int = 1
    """Kept."""

    gone_attr: int = 1
    """Removed."""

    retyped: int = 1
    """Annotation changes."""

    valued: int = 1
    """Value changes."""

    def gone(self) -> int:
        """Removed."""
        return 1

    def add_required(self, a: int) -> int:
        """Gains a required parameter."""
        return a

    def drop(self, a: int, b: int) -> int:
        """Loses a parameter."""
        return a + b

    def rename(self, old: int) -> int:
        """Renames a parameter."""
        return old

    @staticmethod
    def static_drop(a: int, b: int) -> int:
        """Loses a parameter."""
        return a + b

    @classmethod
    def cls_required(cls, a: int) -> int:
        """Gains a required parameter."""
        return a

    @property
    def prop(self) -> int:
        """A property that is removed."""
        return 1


class BrInit:
    """A class whose constructor gains a required parameter."""

    def __init__(self, a: int) -> None:
        self.a = a


class BrEnum(enum.Enum):
    """An enum that loses a member."""

    A = 1
    B = 2


@dataclasses.dataclass
class BrData:
    """A dataclass that loses a field."""

    x: int
    y: int = 0


class BrBaseA:
    """First base."""

    def a(self) -> int:
        """A."""
        return 1


class BrBaseB:
    """Second base."""

    def b(self) -> int:
        """B."""
        return 1


class BrChild(BrBaseA, BrBaseB):
    """A class that loses a base."""

    def own(self) -> int:
        """Own."""
        return 1


class BrGone:
    """A class that is removed."""

    def run(self) -> int:
        """Runs."""
        return 1


class BrNested:
    """A class that loses a nested class."""

    class Inner:
        """Nested class."""

        def run(self) -> int:
            """Runs."""
            return 1


class BrAbstract(abc.ABC):
    """An abstract class that gains an abstract method."""

    @abc.abstractmethod
    def one(self) -> int:
        """One."""
