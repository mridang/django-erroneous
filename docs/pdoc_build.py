"""Build the pdoc docs for a Django app whose package imports its models."""
import sys
import types

import django
from django.conf import settings

stub = types.ModuleType("erroneous")
stub.__path__ = ["erroneous"]
sys.modules["erroneous"] = stub
settings.configure(DEBUG=True, INSTALLED_APPS=["erroneous"], USE_TZ=True)
django.setup()

import pdoc.__main__

import pathlib

mods = sorted(
    "erroneous.spike." + f.stem
    for f in pathlib.Path("erroneous/spike").glob("*.py")
    if not f.stem.startswith("_")
)
sys.argv = ["pdoc", "-o", "build/docs", "erroneous.spike", *mods, "erroneous.models", "erroneous.signals"]
pdoc.__main__.cli()
