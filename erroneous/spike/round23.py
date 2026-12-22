"""Fixture module for the v23 round."""
import abc
import dataclasses
import enum
import functools
import typing
from typing import Final, Optional, TypeVar

IntAlias = int
"""An alias for int."""



NB_BOUND = TypeVar("NB_BOUND", bound=int)
"""A type variable whose bound is loosened."""


def loosen_bound(x: NB_BOUND) -> NB_BOUND:
    """Uses the type variable whose bound is loosened."""
    return x



def posonly_rename(a: int, /) -> int:
    """A positional-only parameter is renamed."""
    return a



def kwonly_reorder(*, a: int = 1, b: int = 2) -> int:
    """Keyword-only parameters are reordered."""
    return a + b



class GainsClassmethod:
    """A class that gains a classmethod."""

    def stays(self) -> int:
        """Stays."""
        return 1



@dataclasses.dataclass
class GainsField:
    """A dataclass that gains a field with a default."""

    x: int



class GainsMember(enum.IntEnum):
    """An integer enum that gains a member."""

    A = 1



class MoveUpBase:
    """A base class that gains a method."""


class MoveUpChild(MoveUpBase):
    """A child class that loses a method to its base."""

    def moved(self) -> int:
        """Moved up."""
        return 1



class EmptyMixin:
    """An empty mixin."""


class GainsMixin:
    """A class that gains an empty mixin base."""

    def stays(self) -> int:
        """Stays."""
        return 1



LIMIT23 = 5
"""A constant that gains Final."""



def uses_alias(x: int) -> int:
    """A parameter annotation moves to an alias."""
    return x



def old_name(a: int) -> int:
    """A function renamed with the old name kept."""
    return a



def _helper_new(a: int) -> int:
    return a


def public_user(a: int) -> int:
    """Uses a private helper."""
    return _helper_new(a)



class PrivateMethod:
    """A class whose private method changes."""

    def stays(self) -> int:
        """Stays."""
        return 1

    def _inner(self, a: int, b: int) -> str:
        return str(a + b)



def hidden_user() -> int:
    """Stays."""
    return 1



class DocOnly:
    """New class description, with more detail.

    It now has a second paragraph.
    """

    def run(self) -> int:
        """New method description.

        Returns:
            One.
        """
        return 1



def body_only(a: int) -> int:
    """Only the body changes."""
    return a + 1



class GainsNested:
    """A class that gains a nested class."""

    class Inner:
        """Gained."""

    def stays(self) -> int:
        """Stays."""
        return 1



class AbstractGains(abc.ABC):
    """An abstract class that gains a concrete method."""

    @abc.abstractmethod
    def stays(self) -> int:
        """Stays."""

    def gained(self) -> int:
        """Gained."""
        return 1



class StaticGains:
    """A class whose static method gains an optional parameter."""

    @staticmethod
    def make(a: int, b: int = 0) -> int:
        """Makes one."""
        return a + b



class KwGains:
    """A class whose method gains a keyword-only parameter."""

    def run(self, a: int, *, scale: int = 1) -> int:
        """Runs."""
        return a * scale



class GainsDunder:
    """A class that gains a dunder method."""

    def stays(self) -> int:
        """Stays."""
        return 1

    def __repr__(self) -> str:
        """Gained."""
        return "GainsDunder"



@functools.lru_cache(maxsize=None)
def cached_fn(a: int) -> int:
    """A function that gains a caching decorator."""
    return a



class GainsNtField(typing.NamedTuple):
    """A named tuple that gains a defaulted field."""

    x: int
    y: int = 0



BR_BOUND = TypeVar("BR_BOUND", bound=float)
"""A type variable whose bound is narrowed."""


def narrow_bound(x: BR_BOUND) -> BR_BOUND:
    """Uses the type variable whose bound is narrowed."""
    return x



def kwonly_rename(*, size: int) -> int:
    """A keyword-only parameter is renamed."""
    return size



class MoveDownBase:
    """A base class that loses a method to its child."""

    def moved(self) -> int:
        """Moved down."""
        return 1


class MoveDownChild(MoveDownBase):
    """A child class that gains the method."""



class LostMixin:
    """A mixin with a method."""

    def mixed(self) -> int:
        """Mixed in."""
        return 1


class LosesMixin(LostMixin):
    """A class that stops using a mixin."""

    def stays(self) -> int:
        """Stays."""
        return 1



RETYPED23: int = 1
"""A constant whose type changes."""



class ValueChanges(enum.Enum):
    """An enum whose member value changes."""

    A = 1



class InitKwonly:
    """A class whose constructor parameter becomes keyword-only."""

    def __init__(self, a: int, b: int) -> None:
        self.a = a
        self.b = b



class MethodToProperty:
    """A class whose method becomes a property."""

    def size(self) -> int:
        """The size."""
        return 1



@dataclasses.dataclass
class FieldSwap:
    """A dataclass whose fields swap places."""

    a: int
    b: str



def retyped_return(a: int) -> int:
    """The return annotation changes."""
    return a



def gone_alias_new(a: int) -> int:
    """A function whose old alias is removed."""
    return a


gone_alias_old = gone_alias_new
"""Alias that goes."""



def becomes_async(a: int) -> int:
    """A function that becomes a coroutine."""
    return a



class StaticToInstance:
    """A class whose static method becomes an instance method."""

    @staticmethod
    def make(a: int) -> int:
        """Makes one."""
        return a



GAINED23 = 7
"""A constant that is new."""



class NewProtocol(typing.Protocol):
    """A protocol that is new."""

    def run(self) -> int:
        """Runs."""
