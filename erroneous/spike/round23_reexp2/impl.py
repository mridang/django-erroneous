"""Implementation module."""



def kept_fn(a: int) -> int:
    """Stays re-exported."""
    return a


def dropped_fn(a: int) -> int:
    """Stops being re-exported."""
    return a
