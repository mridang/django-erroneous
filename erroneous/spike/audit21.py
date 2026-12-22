"""Round 21 fixture: new compatible and incompatible changes."""
import abc
import enum
from dataclasses import dataclass
from typing import Any, Callable, Dict, List, Optional, Sequence, Tuple, Union


# ---- compatible changes -------------------------------------------------


def c01_opt_kwonly(a: int) -> int:
    """Gains an optional keyword-only parameter."""
    return a


def c02_default_changed_str(a: str = "x") -> str:
    """Docstring only changes."""
    return a


def c03_return_list_to_sequence_param(items: List[int]) -> int:
    """Parameter widened from List to Sequence."""
    return len(items)


def c04_new_default_middle(a: int, b: int, c: int = 0) -> int:
    """Defaults added to a middle parameter."""
    return a


def c05_return_narrow_any(a: int) -> Any:
    """Return narrowed from Any to int."""
    return a


def c06_return_tuple_narrow(a: int) -> Optional[Tuple[int, int]]:
    """Return narrowed from Optional tuple to tuple."""
    return (a, a)


def c07_param_widen_float(a: int) -> int:
    """Parameter widened from int to float."""
    return int(a)


def c08_callable_param_doc(cb: Callable[[int], int]) -> int:
    """Doc only."""
    return cb(1)


def c09_args_kwargs_added(a: int) -> int:
    """Gains both *args and **kwargs."""
    return a


def c10_reorder_decl_first() -> int:
    """Declared first."""
    return 1


def c11_reorder_decl_second() -> int:
    """Declared second."""
    return 2


def _c12_private_signature(a: int) -> int:
    """Private function changes its signature."""
    return a


class C13Plain:
    """Gains a public attribute and a classmethod."""

    def keep(self) -> int:
        """Stays."""
        return 1


class C14Init:
    """Constructor gains optional parameters."""

    def __init__(self, a: int) -> None:
        self.a = a


class C15Props:
    """Property gains a setter."""

    @property
    def value(self) -> int:
        """Value."""
        return 1


class C16Methods:
    """Method gains a default and a doc."""

    def go(self, a: int, b: int) -> int:
        """Go."""
        return a

    def narrow(self) -> Optional[int]:
        """Return narrowed."""
        return 1

    def _hidden(self, a: int) -> int:
        """Hidden helper changes."""
        return a


class C17Enum(enum.Enum):
    """Enum gains members."""

    A = 1
    B = 2


class C18Data:
    """Dataclass gains a defaulted field at the end."""

    a: int


C18Data = dataclass(C18Data)


class C19Abstract(abc.ABC):
    """Abstract class gains a concrete method."""

    @abc.abstractmethod
    def one(self) -> int:
        """One."""


class C20Base:
    """Base class gains a method."""


class C21Child(C20Base):
    """Child gets a new base mixin."""


C22_CONST: int = 1
"""Constant with a docstring that changes."""

C23_LIST: List[int] = [1, 2]
"""Constant list."""


@dataclass
class C24Frozen:
    """Dataclass stays equal but docs change."""

    a: int


def c25_keyword_default_none(a: Optional[int] = None) -> int:
    """Default None stays."""
    return 1


# ---- incompatible changes -----------------------------------------------


def x01_remove_param(a: int) -> int:
    """Loses a parameter."""
    return a


def x02_rename_param(beta: int) -> int:
    """Renames a parameter."""
    return beta


def x03_required_added(a: int, extra: int) -> int:
    """Gains a required positional parameter."""
    return a


def x04_return_to_none(a: int) -> None:
    """Return becomes None."""
    return a


def x05_param_narrow_float(a: int) -> float:
    """Parameter narrowed from float to int."""
    return a


def x06_param_type_list(a: Dict[str, int]) -> int:
    """Parameter type changes from list to dict."""
    return 1


def x08_default_removed(a: int) -> int:
    """Default removed."""
    return a


def x09_kwargs_removed(a: int) -> int:
    """Loses **kwargs."""
    return a


def x10_args_removed(a: int) -> int:
    """Loses *args."""
    return a


def x11_posonly_added(a: int, /, b: int) -> int:
    """Gains positional-only marker."""
    return a


def x12_kw_only_made(a: int, *, b: int) -> int:
    """Second parameter becomes keyword-only."""
    return a


class X13Class:
    """Class that loses methods."""

    def renamed_new(self) -> int:
        """Renamed method."""
        return 1

    def sig(self, a: str) -> int:
        """Signature changes."""
        return a

    def st(self, a: int) -> int:
        """Static becomes instance."""
        return a

    def prop(self) -> int:
        """Property becomes method."""
        return 1


class X14Enum(enum.Enum):
    """Enum loses a member and a value changes."""

    A = 1
    B = 20


class X15Base:
    """Base class."""

    def inherited(self) -> int:
        """Inherited method that disappears."""
        return 1


class X16Child:
    """Child whose base changes."""


class X17Data:
    """Dataclass field removed."""

    a: int


X17Data = dataclass(X17Data)


class X18Abstract(abc.ABC):
    """Abstract class gains an abstract method."""

    @abc.abstractmethod
    def one(self) -> int:
        """One."""

    @abc.abstractmethod
    def two(self) -> int:
        """New abstract."""


X19_CONST: str = "1"
"""Constant type changes."""

X20_DICT: Dict[str, str] = {"a": "1"}
"""Dict constant changes."""


def x21_union_narrow(a: Union[int, str]) -> int:
    """Union loses a member."""
    return 1


def x22_return_widen(a: int) -> Optional[int]:
    """Return widened to Optional."""
    return a


class X23Init:
    """Constructor gains a required parameter."""

    def __init__(self, a: int, b: int) -> None:
        self.a = a


class X24Cm:
    """Class method loses a parameter."""

    @classmethod
    def build(cls, a: int) -> int:
        """Build."""
        return a
