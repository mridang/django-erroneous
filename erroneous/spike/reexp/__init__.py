"""Package whose symbols move to a submodule and stay importable."""
from erroneous.spike.reexp.impl import NbMovedClass, nb_moved_fn

__all__ = ["NbMovedClass", "nb_moved_fn"]
