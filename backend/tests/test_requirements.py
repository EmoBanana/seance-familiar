"""requirements.txt must list exactly pyproject.toml's runtime dependencies.

Kiro Crew installs a Python backend's packages from the app root's requirements.txt
(pip install --target), not from pyproject.toml, so the two must not drift apart.
"""

from __future__ import annotations

import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def _requirements() -> list[str]:
    lines = (ROOT / "requirements.txt").read_text(encoding="utf-8").splitlines()
    return [line.strip() for line in lines if line.strip() and not line.strip().startswith("#")]


def test_requirements_txt_matches_pyproject_runtime_dependencies() -> None:
    with (ROOT / "pyproject.toml").open("rb") as f:
        dependencies = tomllib.load(f)["project"]["dependencies"]
    assert sorted(_requirements()) == sorted(dependencies)
