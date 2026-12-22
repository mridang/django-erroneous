"""Round 20 fixture: compatible changes and fresh incompatible changes."""
import abc
import enum
import functools
from dataclasses import dataclass
from typing import Any, Dict, List, NamedTuple, Optional, Tuple, TypedDict, Union

from erroneous.spike.audit_home import NbMovedClass, nb_moved_fn  # noqa: E402

__all__ = ["nb_moved_fn", "NbMovedClass"]


# ---- compatible changes -------------------------------------------------


def nb_opt_param(a: int) -> int:
    """Gains an optional parameter."""
    return a


def nb_kwonly_default(a: int) -> int:
    """Gains a keyword-only parameter with a default."""
    return a


def nb_args(a: int) -> int:
    """Gains *args."""
    return a


def nb_kwargs(a: int) -> int:
    """Gains **kwargs."""
    return a


def nb_param_annotated(a, b):
    """Gets annotations on both parameters."""
    return a


def nb_return_annotated(a: int):
    """Gets a return annotation."""
    return a


def nb_return_narrow_union(a: int) -> Union[int, str]:
    """Return narrowed to one member of the union."""
    return a


def nb_return_narrow_optional(a: int) -> Optional[int]:
    """Return narrowed from Optional to the plain type."""
    return a


def nb_return_to_subclass(a: int) -> int:
    """Return narrowed from int to bool."""
    return a


def nb_param_widen_union(a: int) -> int:
    """Parameter widened to a union."""
    return a


def nb_param_widen_optional(a: int) -> int:
    """Parameter widened to Optional."""
    return a


def nb_param_widen_any(a: int) -> int:
    """Parameter widened to Any."""
    return a


def nb_default_added(a: int, b: int) -> int:
    """Gains a default."""
    return a


def nb_posonly_relaxed(a: int, /, b: int) -> int:
    """Positional-only relaxed."""
    return a


def nb_kwonly_relaxed(a: int, *, b: int) -> int:
    """Keyword-only relaxed."""
    return a


def nb_docs(a: int) -> int:
    """Old docs."""
    return a


def nb_body(a: int) -> int:
    """Body changes only."""
    return a


def nb_order_second(a: int) -> int:
    """Declared second, moves above the previous one."""
    return a


def nb_order_first(a: int) -> int:
    """Declared first, moves below the next one."""
    return a


def _nb_private_new(a: int) -> int:
    """Private function that is renamed."""
    return a


@abc.abstractmethod
def _nb_unused_abstract() -> None:
    """Private helper."""


class NbHolder:
    """Holder of compatible changes."""

    attr_unannotated: int = 1
    """Gets an annotation."""

    def __init__(self, a: int, b: int = 0) -> None:
        self.a = a

    def m_default(self, a: int, b: int = 0) -> int:
        """Gains a defaulted parameter."""
        return a

    def m_widen(self, a: Union[int, str]) -> int:
        """Parameter widened."""
        return a

    @property
    def prop_stays(self) -> int:
        """Property whose body changes."""
        return 2

    @classmethod
    def cm_default(cls, a: int, b: int = 0) -> int:
        """Classmethod gains a defaulted parameter."""
        return a

    def _private_renamed(self, a: int) -> int:
        """Private method that is renamed."""
        return a


@functools.total_ordering
class NbOrdered:
    """Class whose decorators stay."""

    def __lt__(self, other: Any) -> bool:
        return True


class NbFinalLater:
    """Gets a new public member and loses nothing."""

    def added(self) -> int:
        """A new method."""
        return 1

    @staticmethod
    def added_static() -> int:
        """A new static method."""
        return 1


class NbBaseAdd(ValueError):
    """Gains an extra base class."""


class NbAbstract(abc.ABC):
    """Abstract class whose abstract method gets a default body."""

    def run(self) -> int:
        """Abstract method that becomes concrete."""
        return 1


@dataclass
class NbData:
    """Dataclass that gains an optional field."""

    a: int
    b: int = 0


@dataclass
class NbFrozen:
    """Dataclass that stops being frozen."""

    a: int


class NbEnum(enum.Enum):
    """Enum that gains a member."""

    A = 1
    B = 2
    C = 3


class NbTuple(NamedTuple):
    """Named tuple that gains a defaulted field."""

    a: int
    b: int = 0


class NbTyped(TypedDict, total=False):
    """Non-total typed dict that gains an optional key."""

    one: int
    two: int


NB_NEW_CONST = 2
"""A new constant."""

NB_CONST = 1
"""Constant that stays."""


def nb_new_fn(a: int) -> int:
    """A new function."""
    return a


class NbNewClass:
    """A new class."""

    def go(self) -> int:
        """New."""
        return 1


# ---- fresh incompatible changes -----------------------------------------


def br_union_narrow(a: Union[int, str]) -> int:
    """Parameter narrowed from a union."""
    return 1


def br_optional_param(a: Optional[int]) -> int:
    """Parameter loses Optional."""
    return 1


def br_return_optional(a: int) -> int:
    """Return widened to Optional."""
    return a


def br_return_widen_union(a: int) -> int:
    """Return widened to a union."""
    return a


def br_swap_same_type(a: int, b: int) -> int:
    """Two parameters of the same type swap places."""
    return a


def br_kwonly_required(a: int, *, b: int = 1) -> int:
    """A keyword-only parameter loses its default."""
    return a


def br_kwonly_added(a: int) -> int:
    """A required keyword-only parameter is added."""
    return a


def br_posonly_param(a: int, /, b: int) -> int:
    """The positional-only parameter is renamed (not breaking) but b is retyped."""
    return a


def br_args_type(*args: int) -> int:
    """The type of *args changes."""
    return 1


def br_kwargs_type(**kwargs: int) -> int:
    """The type of **kwargs changes."""
    return 1


def br_default_none(a: Optional[int] = None) -> int:
    """A default of None becomes a number."""
    return 1


def br_generic_return(a: int) -> List[int]:
    """Return type changes between containers."""
    return [a]


def br_dict_return(a: int) -> Dict[str, int]:
    """Return type changes the key type."""
    return {}


def br_tuple_return(a: int) -> Tuple[int, int]:
    """Return tuple gains an element."""
    return (a, a)


class BrBase:
    """Base with a method that subclasses inherit."""

    def inherited(self) -> int:
        """Removed from the base."""
        return 1

    def kept(self) -> int:
        """Stays."""
        return 1


class BrChild(BrBase):
    """Inherits from the base."""


class BrEnum(enum.Enum):
    """Enum whose member is renamed."""

    OLD_NAME = 1
    OTHER = 2


class BrIntEnum(enum.IntEnum):
    """Enum whose value changes."""

    LOW = 1
    HIGH = 2


class BrInit:
    """Constructor parameters are reordered."""

    def __init__(self, a: int, b: str) -> None:
        self.a = a


class BrSlots:
    """Class becomes abstract through a new abstract property."""


class BrAbc(abc.ABC):
    """Abstract class that gains an abstract property."""

    @abc.abstractmethod
    def one(self) -> int:
        """Existing abstract method."""


class BrProp:
    """Property type changes."""

    @property
    def value(self) -> int:
        """Becomes str."""
        return 1

    @value.setter
    def value(self, v: int) -> None:
        pass


class BrStatic:
    """Static method gets a new required parameter."""

    @staticmethod
    def make(a: int) -> int:
        """Gains a required parameter."""
        return a


class BrClsParam:
    """Classmethod loses a parameter."""

    @classmethod
    def build(cls, a: int, b: int) -> int:
        """Loses b."""
        return a


class BrNested:
    """Nested class changes."""

    class Deep:
        """Nested class whose method is removed."""

        def go(self) -> int:
            """Removed."""
            return 1

        def stay(self) -> int:
            """Stays."""
            return 1


class BrTyped(TypedDict):
    """Typed dict key type changes."""

    key: int


class BrNamedTuple(NamedTuple):
    """Named tuple field type changes."""

    a: int
    b: int


BR_CONST: int = 1
"""Constant annotation changes."""

BR_TUPLE = (1, 2, 3)
"""Tuple gains an element."""

BR_DICT: Dict[str, int] = {"a": 1}
"""Dict constant annotation changes."""


@dataclass
class BrDataclass:
    """Dataclass whose field becomes required."""

    a: int
    b: int = 0


@dataclass
class BrDataType:
    """Dataclass field type changes."""

    a: int


def br_removed_with_alias(a: int) -> int:
    """Removed while an alias of the same name stays elsewhere."""
    return a


def br_to_private_mixed(a: int) -> int:
    """Renamed to a private name."""
    return a


class BrCallable:
    """Callable gains a required parameter."""

    def __call__(self, a: int) -> int:
        return a


class BrAsyncM:
    """Async method becomes sync."""

    async def go(self) -> int:
        """Async."""
        return 1
