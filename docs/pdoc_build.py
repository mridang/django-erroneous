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

mods = set()
for f in pathlib.Path("erroneous/spike").rglob("*.py"):
    parts = list(f.with_suffix("").parts)
    if parts[-1] == "__init__":
        parts.pop()
    if any(p.startswith("_") for p in parts[2:]) or len(parts) < 3:
        continue
    mods.add(".".join(parts))
mods = sorted(mods)
sys.argv = ["pdoc", "-o", "build/docs", "erroneous.spike", *mods, "erroneous.models", "erroneous.signals"]
pdoc.__main__.cli()
