"""Class fixtures: bases, members, properties and the other method kinds."""
from typing import Optional, final


class Base:
    """A base class."""


class OtherBase:
    """Another base class."""


class RemovedClass:
    """Removed in the removals PR."""


class ChildBase(Base):
    """The base class changes."""


class ChildMulti(Base, OtherBase):
    """A base class is dropped."""


class ChildAdd(Base, OtherBase):
    """A base class is added."""


class ToFinal:
    """Becomes final."""


@final
class FromFinal:
    """Stops being final."""


class BrandNew:
    """New class."""


class _PrivateClass:
    """Private class that is removed."""


class Holder:
    """Members of every kind."""

    class_removed: int = 1
    """Class attribute that is removed."""
    class_type: int = 1
    """Class attribute whose annotation changes."""
    class_value: int = 1
    """Class attribute whose value changes."""
    class_added_later: int = 1
    """Stays."""

    def __init__(self) -> None:
        self.inst_removed: int = 0
        """Instance attribute that is removed."""
        self.inst_type: int = 0
        """Instance attribute whose annotation changes."""
        self.inst_kept: int = 0
        """Stays."""

    @property
    def prop_removed(self) -> int:
        """Property that is removed."""
        return 1

    @property
    def prop_type(self) -> int:
        """Property whose type changes."""
        return 1

    @property
    def prop_writable(self) -> int:
        """Property that loses its setter."""
        return 1

    @prop_writable.setter
    def prop_writable(self, value: int) -> None:
        pass

    @property
    def prop_to_method(self) -> int:
        """Property that becomes a method."""
        return 1

    @classmethod
    def cm_removed(cls, a: int) -> int:
        """Classmethod that is removed."""
        return a

    @classmethod
    def cm_to_static(cls, a: int) -> int:
        """Classmethod that becomes static."""
        return a

    @classmethod
    def cm_to_instance(cls, a: int) -> int:
        """Classmethod that becomes an instance method."""
        return a

    @staticmethod
    def sm_removed(a: int) -> int:
        """Staticmethod that is removed."""
        return a

    @staticmethod
    def sm_to_instance(a: int) -> int:
        """Staticmethod that becomes an instance method."""
        return a

    @staticmethod
    def sm_to_class(a: int) -> int:
        """Staticmethod that becomes a classmethod."""
        return a

    def brand_new_method(self) -> int:
        """New method."""
        return 1

    def m_removed(self, a: int) -> int:
        """Method that is removed."""
        return a

    def m_param(self, a: int) -> int:
        """Method whose parameter type changes."""
        return a

    def m_return(self, a: int) -> int:
        """Method whose return type changes."""
        return a

    def m_to_static(self, a: int) -> int:
        """Instance method that becomes static."""
        return a

    def m_to_class(self, a: int) -> int:
        """Instance method that becomes a classmethod."""
        return a

    def m_to_property(self) -> int:
        """Method that becomes a property."""
        return 1

    def m_to_async(self, a: int) -> int:
        """Method that becomes async."""
        return a

    async def am_removed(self, a: int) -> int:
        """Async method that is removed."""
        return a

    class Inner:
        """Nested class that is removed."""

    class InnerKept:
        """Nested class that stays."""

        def go(self, a: int) -> int:
            """Nested method whose parameter changes."""
            return a

    def _private_method(self, a: int) -> int:
        """Private method whose signature changes."""
        return a

    def _private_gone(self) -> None:
        """Private method that is removed."""

    def __dunder_gone__(self) -> None:
        """Dunder method that is removed."""

    def __repr__(self) -> str:
        """Dunder method that stays."""
        return "Holder"
