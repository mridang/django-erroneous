"""Round 21 fixture: new compatible and incompatible changes."""
import abc
import enum
from dataclasses import dataclass
from typing import Any, Callable, Dict, List, Optional, Sequence, Tuple, Union


# ---- compatible changes -------------------------------------------------


def c01_opt_kwonly(a: int, *, k: int = 0) -> int:
    """Gains an optional keyword-only parameter."""
    return a


def c02_default_changed_str(a: str = "x") -> str:
    """A new docstring, longer."""
    return a


def c03_return_list_to_sequence_param(items: Sequence[int]) -> int:
    """Parameter widened from List to Sequence."""
    return len(items)


def c04_new_default_middle(a: int, b: int = 1, c: int = 0) -> int:
    """Defaults added to a middle parameter."""
    return a


def c05_return_narrow_any(a: int) -> int:
    """Return narrowed from Any to int."""
    return a


def c06_return_tuple_narrow(a: int) -> Tuple[int, int]:
    """Return narrowed from Optional tuple to tuple."""
    return (a, a)


def c07_param_widen_float(a: float) -> int:
    """Parameter widened from int to float."""
    return int(a)


def c08_callable_param_doc(cb: Callable[[int], int]) -> int:
    """Doc only, now more words."""
    return cb(1)


def c09_args_kwargs_added(a: int, *args: int, **kwargs: int) -> int:
    """Gains both *args and **kwargs."""
    return a


def c11_reorder_decl_second() -> int:
    """Declared second."""
    return 2


def c10_reorder_decl_first() -> int:
    """Declared first."""
    return 1


def _c12_private_signature(a: int, b: int) -> int:
    """Private function changes its signature."""
    return a


class C13Plain:
    """Gains a public attribute and a classmethod."""

    def keep(self) -> int:
        """Stays."""
        return 1

    attr: int = 0

    @classmethod
    def made(cls) -> int:
        """New."""
        return 1


class C14Init:
    """Constructor gains optional parameters."""

    def __init__(self, a: int, b: int = 0, *, c: int = 0) -> None:
        self.a = a


class C15Props:
    """Property gains a setter."""

    @property
    def value(self) -> int:
        """Value."""
        return 1

    @value.setter
    def value(self, v: int) -> None:
        pass


class C16Methods:
    """Method gains a default and a doc."""

    def go(self, a: int, b: int = 0) -> int:
        """Go."""
        return a

    def narrow(self) -> int:
        """Return narrowed."""
        return 1

    def _hidden(self) -> int:
        """Hidden helper changes."""
        return a


class C17Enum(enum.Enum):
    """Enum gains members."""

    A = 1
    B = 2
    C = 3
    D = 4


class C18Data:
    """Dataclass gains a defaulted field at the end."""

    a: int
    b: int = 0


C18Data = dataclass(C18Data)


class C19Abstract(abc.ABC):
    """Abstract class gains a concrete method."""

    @abc.abstractmethod
    def one(self) -> int:
        """One."""

    def two(self) -> int:
        """Concrete."""
        return 2


class C20Base:
    """Base class gains a method."""

    def extra(self) -> int:
        """New."""
        return 1


class C21Mixin:
    """Mixin."""


class C21Child(C20Base, C21Mixin):
    """Child gets a new base mixin."""


C22_CONST: int = 1
"""Constant with a different docstring."""

C23_LIST: List[int] = [1, 2, 3]
"""Constant list."""


@dataclass
class C24Frozen:
    """Dataclass docs changed."""

    a: int


def c25_keyword_default_none(a: Optional[int] = None, b: int = 0) -> int:
    """Default None stays."""
    return 1


def c26_new_fn(a: int) -> int:
    """New function."""
    return a


class C27New:
    """New class."""

    def go(self) -> int:
        """Go."""
        return 1


# ---- incompatible changes -----------------------------------------------


def x01_remove_param(a: int, b: int) -> int:
    """Loses a parameter."""
    return a


def x02_rename_param(alpha: int) -> int:
    """Renames a parameter."""
    return alpha


def x03_required_added(a: int) -> int:
    """Gains a required positional parameter."""
    return a


def x04_return_to_none(a: int) -> int:
    """Return becomes None."""
    return a


def x05_param_narrow_float(a: float) -> float:
    """Parameter narrowed from float to int."""
    return a


def x06_param_type_list(a: List[int]) -> int:
    """Parameter type changes from list to dict."""
    return 1


def x07_removed_fn() -> int:
    """Removed."""
    return 1


def x08_default_removed(a: int = 1) -> int:
    """Default removed."""
    return a


def x09_kwargs_removed(a: int, **kwargs: int) -> int:
    """Loses **kwargs."""
    return a


def x10_args_removed(a: int, *args: int) -> int:
    """Loses *args."""
    return a


def x11_posonly_added(a: int, b: int) -> int:
    """Gains positional-only marker."""
    return a


def x12_kw_only_made(a: int, b: int) -> int:
    """Second parameter becomes keyword-only."""
    return a


class X13Class:
    """Class that loses methods."""

    def gone(self) -> int:
        """Removed method."""
        return 1

    def renamed_old(self) -> int:
        """Renamed method."""
        return 1

    def sig(self, a: int) -> int:
        """Signature changes."""
        return a

    @staticmethod
    def st(a: int) -> int:
        """Static becomes instance."""
        return a

    @property
    def prop(self) -> int:
        """Property becomes method."""
        return 1


class X14Enum(enum.Enum):
    """Enum loses a member and a value changes."""

    A = 1
    B = 2
    C = 3


class X15Base:
    """Base class."""

    def inherited(self) -> int:
        """Inherited method that disappears."""
        return 1


class X16Child(X15Base):
    """Child whose base changes."""


class X17Data:
    """Dataclass field removed."""

    a: int
    b: int


X17Data = dataclass(X17Data)


class X18Abstract(abc.ABC):
    """Abstract class gains an abstract method."""

    @abc.abstractmethod
    def one(self) -> int:
        """One."""


X19_CONST: int = 1
"""Constant type changes."""

X20_DICT: Dict[str, int] = {"a": 1}
"""Dict constant changes."""


def x21_union_narrow(a: Union[int, str, bytes]) -> int:
    """Union loses a member."""
    return 1


def x22_return_widen(a: int) -> int:
    """Return widened to Optional."""
    return a


class X23Init:
    """Constructor gains a required parameter."""

    def __init__(self, a: int) -> None:
        self.a = a


class X24Cm:
    """Class method loses a parameter."""

    @classmethod
    def build(cls, a: int, b: int) -> int:
        """Build."""
        return a


class X25Gone:
    """Whole class removed."""

    def go(self) -> int:
        """Go."""
        return 1
