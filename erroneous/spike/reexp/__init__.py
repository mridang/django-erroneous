"""Package whose symbols move to a submodule and stay importable."""


def nb_moved_fn(a: int) -> int:
    """Will move to another module and stay importable from here."""
    return a


class NbMovedClass:
    """Will move to another module and stay importable from here."""
