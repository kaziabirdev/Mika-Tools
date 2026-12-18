#!/usr/bin/env python3
"""Static checks: every tool has a page, every local href/src resolves, registry complete.
Run from repo root: python3 tests/check-links.py
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
tools = json.loads((ROOT / "scripts" / "tools.json").read_text(encoding="utf-8"))
errors = []

if len(tools) != 55:
    errors.append(f"expected 55 tools, got {len(tools)}")

for t in tools:
    page = ROOT / t.get("href", f"tools/{t['slug']}.html")
    if not page.exists():
        errors.append(f"missing page for {t['slug']}: {page.relative_to(ROOT)}")

# Every local href/src in every HTML file must resolve
attr = re.compile(r'(?:href|src)="([^"#]+)"')
for html_file in list(ROOT.glob("*.html")) + list((ROOT / "tools").glob("*.html")):
    text = html_file.read_text(encoding="utf-8", errors="ignore")
    for target in attr.findall(text):
        if target.startswith(("http://", "https://", "mailto:", "data:", "javascript:")):
            continue
        target = target.split("?")[0].split("#")[0]
        if not target:
            continue
        resolved = (html_file.parent / target).resolve()
        if not resolved.exists():
            errors.append(f"{html_file.relative_to(ROOT)} -> broken local link: {target}")

# Modules must register every non-standalone tool id
module_text = ""
for js in (ROOT / "assets").glob("tools-*.js"):
    if js.name == "tools-data.js":
        continue
    module_text += js.read_text(encoding="utf-8", errors="ignore")
for t in tools:
    if "href" in t:
        continue
    if f"'{t['slug']}'" not in module_text and f'"{t["slug"]}"' not in module_text:
        errors.append(f"tool not registered in any module: {t['slug']}")

# No fake claims / old username anywhere in site files
for f in list(ROOT.rglob("*.html")) + list((ROOT / "assets").glob("*.js")):
    if ".git" in str(f):
        continue
    text = f.read_text(encoding="utf-8", errors="ignore")
    for bad in ("100+ Super Tools", "100+ Free", "hack-proof", "unbreakable", "trndggamers-ship-it"):
        if bad.lower() in text.lower():
            errors.append(f"{f.relative_to(ROOT)} contains banned claim/old name: {bad}")

if errors:
    print("FAIL")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"OK: 55 tools, all pages exist, all local links resolve, all tools registered, no fake claims")
