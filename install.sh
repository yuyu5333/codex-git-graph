#!/bin/sh
set -eu
exec python3 -I -B - "$0" "$@" <<'PYTHON'
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(sys.argv[1]).resolve().parent
parser = argparse.ArgumentParser(description="Install the local Codex Git Graph marketplace")
parser.add_argument("--dry-run", action="store_true", help="Print only; do not execute or write")
parser.add_argument("--repo", action="append", default=[], help="Explicit root for the separate saved-selection panel")
args = parser.parse_args(sys.argv[2:])
if sys.version_info < (3, 9):
    parser.error("Python 3.9 or newer is required")
if not (root / ".agents/plugins/marketplace.json").is_file():
    parser.error("Marketplace manifest is missing next to this installer")
if shutil.which("codex") is None:
    parser.error("codex CLI must be on PATH")
if not Path("/usr/bin/git").is_file():
    parser.error("Git is required at /usr/bin/git")
# Validate all explicit selections before changing Codex configuration.
sys.path.insert(0, str(root / "plugins/git-graph/panel"))
from repositories import repositories
try:
    selected = repositories(args.repo) if args.repo else {}
except (ValueError, OSError) as error:
    parser.error(str(error))
commands = [["codex", "plugin", "marketplace", "add", str(root)],
            ["codex", "plugin", "add", "git-graph@codex-git-graph"]]
if selected:
    commands.append([sys.executable, "-I", "-B", str(root / "plugins/git-graph/panel/repositories.py"),
                     *map(str, selected.values())])
for command in commands:
    print(json.dumps(command, ensure_ascii=False), flush=True)
    if not args.dry_run:
        subprocess.run(command, check=True)
PYTHON
