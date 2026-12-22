"""Fixture module for the v22 round."""
import abc
import dataclasses
import enum
from typing import Any, Dict, List, Optional, Union

STAYS22 = 1
"""A constant that stays."""


RETYPED_CONST22: str = 'x'
"""A constant whose annotation changes."""


def nb_opt(a: int) -> int:
    """Gains an optional parameter."""
    return a


def nb_kwonly(a: int) -> int:
    """Gains a keyword-only optional parameter."""
    return a


def nb_args(a: int) -> int:
    """Gains var-positional."""
    return a


def nb_kwargs(a: int) -> int:
    """Gains var-keyword."""
    return a


def nb_req_to_opt(a: int, b: int) -> int:
    """A required parameter becomes optional."""
    return a + b


def nb_widen(a: int) -> int:
    """A parameter type is widened."""
    return a


def nb_narrow_return(a: int) -> Optional[int]:
    """A return type is narrowed."""
    return a


def nb_doc(a: int) -> int:
    """Old description."""
    return a


def nb_body(a: int) -> int:
    """Only the body changes."""
    return a


def nb_ann_added(a) -> int:
    """An annotation is added."""
    return a


def _nb_private_sig(a: int) -> int:
    """A private function changes its signature."""
    return a


def nb_first() -> int:
    """First of two."""
    return 1


def nb_second() -> int:
    """Second of two."""
    return 2


def br_rename(new: int) -> int:
    """A parameter is renamed."""
    return new


def br_add_required(a: int, b: int) -> int:
    """A required parameter is added."""
    return a


def br_drop(a: int) -> int:
    """A parameter is dropped."""
    return a


def br_default_removed(a: int, b: int) -> int:
    """A default is removed."""
    return a + b


def br_default_changed(a: int, b: int = 2) -> int:
    """A default is changed."""
    return a + b


def br_to_kwonly(a: int, *, b: int) -> int:
    """A parameter becomes keyword-only."""
    return a + b


def br_to_posonly(a: int, b: int, /) -> int:
    """A parameter becomes positional-only."""
    return a + b


def br_return_type(a: int) -> str:
    """The return type changes."""
    return str(a)


def br_args_removed(a: int) -> int:
    """Var-positional is removed."""
    return a


def br_kwargs_removed(a: int) -> int:
    """Var-keyword is removed."""
    return a


def br_moved(b: str, a: int) -> int:
    """Two parameters swap."""
    return a


def _br_private_now(a: int) -> int:
    """A function that becomes private."""
    return a


class NbGainsMembers:
    """A class that gains members."""

    stays: int = 1
    """Stays."""

    def own(self) -> int:
        """Stays."""
        return 1

    def opt(self, a: int) -> int:
        """Gains an optional parameter."""
        return a

    def body(self) -> int:
        """Only the body changes."""
        return 1

    def doc(self) -> int:
        """Old description."""
        return 1

    def _private(self, a: int) -> int:
        """Private method."""
        return a

    def first(self) -> int:
        """First."""
        return 1

    def second(self) -> int:
        """Second."""
        return 2


class NbInit:
    """A class whose constructor gains optional parameters."""

    def __init__(self, a: int) -> None:
        self.a = a


class NbStatic:
    """A class with static and class methods."""

    @staticmethod
    def make(a: int) -> int:
        """Gains an optional parameter."""
        return a

    @classmethod
    def build(cls, a: int) -> int:
        """Gains a keyword-only optional parameter."""
        return a


class NbEnum(enum.Enum):
    """An enum that gains a member."""

    A = 1
    B = 2


@dataclasses.dataclass
class NbData:
    """A dataclass that gains a defaulted field."""

    x: int
    y: int = 0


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


class BrMembers:
    """A class that loses and changes members."""

    kept: int = 1
    """Kept."""

    retyped: str = "x"
    """Annotation changes."""

    valued: int = 2
    """Value changes."""

    def add_required(self, a: int, b: int) -> int:
        """Gains a required parameter."""
        return a

    def drop(self, a: int) -> int:
        """Loses a parameter."""
        return a

    def rename(self, new: int) -> int:
        """Renames a parameter."""
        return new

    @staticmethod
    def static_drop(a: int) -> int:
        """Loses a parameter."""
        return a

    @classmethod
    def cls_required(cls, a: int, b: int) -> int:
        """Gains a required parameter."""
        return a


class BrInit:
    """A class whose constructor gains a required parameter."""

    def __init__(self, a: int, b: int) -> None:
        self.a = a


class BrEnum(enum.Enum):
    """An enum that loses a member."""

    A = 1


@dataclasses.dataclass
class BrData:
    """A dataclass that loses a field."""

    x: int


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


class BrChild(BrBaseA):
    """A class that loses a base."""

    def own(self) -> int:
        """Own."""
        return 1


class BrNested:
    """A class that loses a nested class."""

    def keep(self) -> int:
        """Kept."""
        return 1


class BrAbstract(abc.ABC):
    """An abstract class that gains an abstract method."""

    @abc.abstractmethod
    def one(self) -> int:
        """One."""

    @abc.abstractmethod
    def two(self) -> int:
        """Two."""
