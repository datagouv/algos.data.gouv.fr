import sys
from pathlib import Path

import pytest

COMPILED = Path(__file__).parent / "catala"


@pytest.fixture(params=["side by side", "in a package"])
def witness_module(request, monkeypatch, tmp_path):
    """The name of the compiled rule, in the two layouts that users of Catala import."""
    if request.param == "side by side":
        return "witness"
    package = tmp_path / "packaged"
    package.mkdir()
    for file in COMPILED.glob("*.py"):
        # the replacements that users apply to the imports of the compiled files
        source = file.read_text().replace("import dates", "from .dates import *").replace("dates.", "")
        (package / file.name).write_text(source.replace("from catala_runtime", "from .catala_runtime"))
    monkeypatch.setattr(sys, "path", [str(tmp_path), *(path for path in sys.path if path != str(COMPILED))])
    monkeypatch.delitem(sys.modules, "dates", raising=False)
    return "packaged.witness"
