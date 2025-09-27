#!/usr/bin/env python3
import os
from pathlib import Path
from pyteal import *  # type: ignore

import importlib.util

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "contracts" / "pyteal"
OUT = ROOT / "contracts" / "teal"
OUT.mkdir(parents=True, exist_ok=True)

files = [
    ("crowdfund_approval", "approval"),
    ("crowdfund_clear", "clear"),
]

for mod_name, kind in files:
    path = SRC / f"{mod_name}.py"
    spec = importlib.util.spec_from_file_location(mod_name, path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Cannot load {path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)  # type: ignore

    if kind == "approval":
        teal = compileTeal(module.approval_program(), mode=Mode.Application, version=8)  # type: ignore
    else:
        teal = compileTeal(module.clear_program(), mode=Mode.Application, version=8)  # type: ignore

    out_path = OUT / f"{mod_name}.teal"
    out_path.write_text(teal)
    print(f"Wrote {out_path}")
