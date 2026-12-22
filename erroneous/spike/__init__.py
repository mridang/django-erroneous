"""Fixture package for breaking change detection."""
from erroneous.spike.classes import Holder, RemovedClass
from erroneous.spike.data import Color, Point
from erroneous.spike.functions import p_drop, p_type, removed_fn

__all__ = [
    "Color",
    "Holder",
    "Point",
    "p_drop",
    "RemovedClass",
    "p_type",
    "removed_fn",
]
