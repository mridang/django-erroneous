"""Extra combinations: constructors, abstract classes, generics, tuples and aliases."""
import abc
from typing import Dict, Generic, List, NamedTuple, Optional, Protocol, TypedDict, TypeVar, Union, overload

T = TypeVar("T")
U = TypeVar("U")

Alias = Dict[str, str]
"""Type alias whose target changes."""


class Ctor:
    """Constructor changes."""

    def __init__(self, a: int, b: int, c: int) -> None:
        self.a = a


class CtorGone:
    """Loses its constructor parameters."""

    def __init__(self) -> None:
        self.a = 1


class Callme:
    """Callable object."""

    def __call__(self, a: str) -> int:
        return a


class f_to_class:
    """Becomes a class."""


def c_to_func(a: int) -> int:
    """Becomes a function."""
    return a


class AttrToProp:
    """Attribute that becomes a property."""

    @property
    def value(self) -> int:
        """Becomes a property."""
        return 1

    prop: int = 1
    """Becomes a plain attribute."""


class Shape(abc.ABC):
    """Abstract class."""

    @abc.abstractmethod
    def area(self) -> int:
        """Abstract method that becomes concrete."""

    @abc.abstractmethod
    def helper(self) -> int:
        """Concrete method that becomes abstract."""
        return 1


class Box(Generic[T, U]):
    """Generic class that gains a type parameter."""


class Pair(NamedTuple):
    """Named tuple whose fields change."""

    a: int
    c: int = 0


class Opts(TypedDict):
    """Typed dict whose keys change."""

    one: int


class Greeter(Protocol):
    """Protocol that gains a member."""

    def greet(self) -> str:
        """Greets."""

    def leave(self) -> str:
        """Leaves."""


class Err(Exception):
    """Exception whose base changes."""


class Slotted:
    """Slots change."""

    __slots__ = ("a", "b")


@overload
def ov(a: int) -> int: ...
def ov(a):
    """Overloaded function that loses an overload."""
    return a


def d_mutable(a: List[int] = []) -> int:
    """Mutable default becomes None."""
    return 1


def ret_union(a: int) -> Union[int, str]:
    """Return type narrowed."""
    return a


def ret_narrow(a: int) -> int:
    """Return type widened."""
    return a


def arg_union(a: int) -> int:
    """Parameter type widened (compatible) or narrowed."""
    return a


def kw_required(a: int, *, b: int = 1) -> int:
    """Keyword-only gets required."""
    return a


def name_swap(a: int, b: int = 1) -> int:
    """Default moves between parameters."""
    return a


class Parent:
    """Parent with an overridable method."""

    def run(self, a: int) -> int:
        """Overridden in the child."""
        return a


class Child(Parent):
    """Child whose override changes."""

    def run(self, a: int) -> int:
        """Override."""
        return a
