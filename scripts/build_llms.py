#!/usr/bin/env python3
"""Generate oakbox/llms.txt across the root module and all present subpackages using `lin doc --format llms`."""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

CANONICAL_SUBPACKAGE_ORDER = [
    "kernel",
    "world",
    "verify",
    "drivers",
    "fabric",
    "mesh",
    "mcp_server",
    "engine",
    "x86sim",
    "vm_dev",
]


def discover_modules(src_dir: Path) -> list[str]:
    present = {
        p.name
        for p in src_dir.iterdir()
        if p.is_dir() and not p.name.startswith(".") and any(p.glob("*.lin"))
    }
    ordered = [m for m in CANONICAL_SUBPACKAGE_ORDER if m in present]
    extras = sorted(m for m in present if m not in CANONICAL_SUBPACKAGE_ORDER)
    return ordered + extras


def resolve_lin_binary() -> str:
    candidates: list[str] = []
    if os.environ.get("LIN"):
        candidates.append(os.environ["LIN"])
    if os.environ.get("LIN_HOME"):
        candidates.append(str(Path(os.environ["LIN_HOME"]) / "bin" / "lin"))
    which_lin = shutil.which("lin")
    if which_lin:
        candidates.append(which_lin)
    for cand in candidates:
        p = Path(cand)
        if p.is_file() and os.access(p, os.X_OK):
            return str(p)
    raise RuntimeError("Could not locate executable `lin` binary.")


def read_oakbox_version(lin_toml: Path) -> str:
    in_pkg = False
    for line in lin_toml.read_text(encoding="utf-8").splitlines():
        s = line.strip()
        if s.startswith("[") and s.endswith("]"):
            in_pkg = s == "[package]"
            continue
        if in_pkg:
            m = re.match(r'^version\s*=\s*"([^"]+)"', s)
            if m:
                return m.group(1)
    raise RuntimeError(f"Could not find [package].version in {lin_toml}")


def run_doc_llms(lin_bin: str, target: str, cwd: Path, out_file: Path) -> str:
    res = subprocess.run(
        [lin_bin, "doc", target, "--format", "llms", "-o", str(out_file)],
        cwd=str(cwd),
        text=True,
        capture_output=True,
    )
    if res.returncode != 0:
        raise RuntimeError(f"lin doc {target} failed:\n{res.stdout}\n{res.stderr}")
    return out_file.read_text(encoding="utf-8")


MODULE_HEADING_RE = re.compile(r"^## Module `([^`]+)`", re.MULTILINE)


def parse_module_sections(text: str) -> dict[str, str]:
    matches = list(MODULE_HEADING_RE.finditer(text))
    sections: dict[str, str] = {}
    for i, match in enumerate(matches):
        name = match.group(1)
        start = match.start()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        sections[name] = text[start:end].strip()
    return sections


def rename_module_heading(section: str, old_name: str, new_name: str) -> str:
    old_marker = f"## Module `{old_name}`"
    new_marker = f"## Module `{new_name}`"
    if not section.startswith(old_marker):
        return section
    return section.replace(old_marker, new_marker, 1)


def sanitize_host_paths(text: str) -> str:
    text = re.sub(r"/(?:Users|home)/[^\s`'\"<>)]+", "<path>", text)
    text = re.sub(r"/tmp/[^\s`'\"<>)]+", "<tmp>", text)
    return text


def main() -> int:
    repo_root = Path(__file__).resolve().parent.parent
    src_dir = repo_root / "src"
    lin_bin = resolve_lin_binary()
    version = read_oakbox_version(repo_root / "lin.toml")
    out_path = repo_root / "llms.txt"
    modules = discover_modules(src_dir)
    if not modules:
        raise RuntimeError(f"No subpackage directories with .lin files found under {src_dir}")

    sections: list[str] = []
    with tempfile.TemporaryDirectory(prefix="oakbox-llms-") as tmp:
        tmp_dir = Path(tmp)
        root_text = run_doc_llms(lin_bin, ".", repo_root, tmp_dir / "root.txt")
        header_match = MODULE_HEADING_RE.search(root_text)
        header = root_text[: header_match.start()].strip() if header_match else root_text.strip()
        root_sections = parse_module_sections(root_text)

        sections.append(f"# oakbox {version} — AI Reference (llms.txt)")
        sections.append("")
        sections.append(
            f"> 100% Pure-Lin deterministic verification sandbox library for the Lin Programming Language "
            f"({len(modules)} subpackages discovered, zero C FFI, Apache-2.0). "
            "Generated from source by `lin doc --format llms`."
        )
        sections.append("")
        sections.append("## Overview")
        sections.append("")
        sections.append(f"- Package: `oakbox` (`https://github.com/lin-community/oakbox`)")
        sections.append(f"- Website: `https://lin-community.github.io/oakbox/`")
        sections.append(f"- Subpackages: {', '.join(f'`oakbox.{m}`' for m in modules)}")
        sections.append(
            "- MCP server: `oakbox mcp` (19 deterministic sandbox tools over newline-delimited JSON-RPC 2.0 stdio)"
        )
        sections.append(
            "- Linux-without-Mac iOS/macOS orchestration: `oakbox.engine` (`sysinfo@0.2.0` + `vmm@0.2.0` host tune & SHA-256 engine installs), `oakbox.x86sim` (`linux-x86sim` presets, PNG checks & `TurboPool` cgroup v2 freeze/thaw), `oakbox.vm_dev` (`linux-kvm-vm`, QCOW2/QMP/SSH mux, `xtool` SwiftUI scaffolding & tamper-evident acceptance receipts)"
        )
        sections.append(
            "- Verification loop: `world_snap` -> `fault_arm (drop_after_commit)` -> `oakbox_diff` -> `oakbox_shrink` -> `oakbox_bisect` -> `oakbox_verify`"
        )
        sections.append("")
        sections.append(header)

        root_mod = root_sections.get("oakbox")
        if not root_mod and "src" in root_sections:
            root_mod = rename_module_heading(root_sections["src"], "src", "oakbox")
        if root_mod:
            sections.append("")
            sections.append(root_mod)

        included: list[str] = []
        skipped: list[str] = []
        for mod in modules:
            canonical = f"oakbox.{mod}"
            mod_sec = root_sections.get(canonical)
            if not mod_sec:
                try:
                    mod_text = run_doc_llms(
                        lin_bin, f"src/{mod}", repo_root, tmp_dir / f"{mod}.txt"
                    )
                    sub_sections = parse_module_sections(mod_text)
                    if canonical in sub_sections:
                        mod_sec = sub_sections[canonical]
                    elif f"src.{mod}" in sub_sections:
                        mod_sec = rename_module_heading(sub_sections[f"src.{mod}"], f"src.{mod}", canonical)
                    elif "oakbox" in sub_sections:
                        mod_sec = rename_module_heading(sub_sections["oakbox"], "oakbox", canonical)
                    elif mod in sub_sections:
                        mod_sec = rename_module_heading(sub_sections[mod], mod, canonical)
                except RuntimeError as exc:
                    print(f"WARN: skipping {canonical} in llms.txt ({exc})", file=sys.stderr)
                    skipped.append(mod)
                    continue
            if not mod_sec:
                print(f"WARN: no module section emitted for {canonical}", file=sys.stderr)
                skipped.append(mod)
                continue
            sections.append("")
            sections.append(mod_sec)
            included.append(mod)

    if not included:
        raise RuntimeError("No subpackage sections were generated for llms.txt")

    output = sanitize_host_paths("\n".join(sections)).replace("\r\n", "\n") + "\n"
    headings = MODULE_HEADING_RE.findall(output)
    if len(headings) != len(set(headings)):
        raise RuntimeError(f"Duplicate module headings detected in generated llms.txt: {headings}")
    for bad in ("/Users/", "/home/", "/tmp/"):
        if bad in output:
            raise RuntimeError(f"Generated llms.txt contains forbidden host path {bad!r}")

    out_path.write_text(output, encoding="utf-8", newline="\n")
    skip_note = f", skipped={skipped}" if skipped else ""
    print(
        f"Generated {out_path.name} ({version}, {len(included)}/{len(modules)} subpackages"
        f"{skip_note}, {len(output)} bytes, 0 path leaks)."
    )
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
