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

sys.argv = ["pdoc", "-o", "build/docs", "erroneous.spike", "erroneous.spike.functions", "erroneous.spike.classes", "erroneous.spike.data", "erroneous.spike.moved", "erroneous.spike.gone_module", "erroneous.models", "erroneous.signals"]
pdoc.__main__.cli()
