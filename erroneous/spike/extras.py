"""Extra combinations: constructors, abstract classes, generics, tuples and aliases."""
import abc
from typing import Dict, Generic, List, NamedTuple, Optional, Protocol, TypedDict, TypeVar, Union, overload

T = TypeVar("T")
U = TypeVar("U")

Alias = Dict[str, int]
Alias2 = List[int]
"""Type alias whose target changes."""


class Ctor:
    """Constructor changes."""

    def __init__(self, a: int, b: int = 0, c: int = 0) -> None:
        self.a = a


class CtorGone:
    """Loses its constructor parameters."""

    def __init__(self, a: int) -> None:
        self.a = a


class Callme:
    """Callable object."""

    def __call__(self, a: int, b: int = 0) -> int:
        return a


def f_to_class(a: int) -> int:
    """Becomes a class."""
    return a


class c_to_func:
    """Becomes a function."""


class AttrToProp:
    """Attribute that becomes a property."""

    value: int = 1
    """Becomes a property."""

    @property
    def prop(self) -> int:
        """Becomes a plain attribute."""
        return 1


class Shape(abc.ABC):
    """Abstract class."""

    def area(self) -> int:
        """Abstract method that becomes concrete."""
        return 1

    def helper(self) -> int:
        """Concrete method that becomes abstract."""
        return 1


class Box(Generic[T]):
    """Generic class that gains a type parameter."""


class Pair(NamedTuple):
    """Named tuple whose fields change."""

    a: int
    b: int
    c: int = 0
    d: int = 0


class Opts(TypedDict):
    """Typed dict whose keys change."""

    one: int
    two: int


class Greeter(Protocol):
    """Protocol that gains a member."""

    def greet(self) -> str:
        """Greets."""


class Err(ValueError):
    """Exception whose base changes."""


class NewErr(Err):
    """New exception."""


class Slotted:
    """Slots change."""

    __slots__ = ("a", "b")


@overload
def ov(a: int) -> int: ...
@overload
def ov(a: str) -> str: ...
@overload
def ov(a: bytes) -> bytes: ...
def ov(a):
    """Overloaded function that loses an overload."""
    return a


def d_mutable(a: List[int] = []) -> int:
    """Mutable default becomes None."""
    return 1


def ret_union(a: int) -> int:
    """Return type narrowed."""
    return a


def ret_narrow(a: int) -> int:
    """Return type widened."""
    return a


def arg_union(a: Union[int, str]) -> int:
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

    def extra(self) -> int:
        """New method."""
        return 1


class Child(Parent):
    """Child whose override changes."""

    def run(self, a: int) -> int:
        """Override."""
        return a
