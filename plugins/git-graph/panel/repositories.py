"""Discover the thread workspace, or read the separate standalone selection."""
import argparse
import json
import os
import subprocess
from pathlib import Path
import tempfile

CONFIG = Path.home() / "Library/Application Support/Codex Git Graph/repositories.json"


def repositories(paths):
    if not isinstance(paths, list) or not paths:
        raise ValueError("请先为 Git Graph 面板配置本地仓库。")
    result = {}
    for item in paths:
        path = Path(item).resolve(strict=True)
        if not (path / ".git").exists():
            raise ValueError(f"请选择包含 .git 的仓库根目录：{path}")
        if path.name in result and result[path.name] != path:
            raise ValueError(f"仓库名称重复：{path.name}")
        result[path.name] = path
    return result


def discover(workspace):
    """Read a containing Git root, otherwise only immediate workspace children."""
    workspace = Path(workspace).resolve(strict=True)
    def git_root(path):
        env = {key: value for key, value in os.environ.items() if not key.startswith("GIT_")}
        env.update(GIT_OPTIONAL_LOCKS="0", GIT_TERMINAL_PROMPT="0", GIT_NO_LAZY_FETCH="1",
                   GIT_ALLOW_PROTOCOL="", LC_ALL="C")
        result = subprocess.run(["/usr/bin/git", "-C", str(path), "-c", "core.fsmonitor=false",
                                 "rev-parse", "--show-toplevel"],
                                stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                text=True, check=False, env=env, timeout=20)
        return Path(result.stdout.strip()).resolve() if result.returncode == 0 else None

    root = git_root(workspace)
    if root is not None:
        return repositories([str(root)])
    paths = [str(child) for child in sorted(workspace.iterdir())
             if not child.is_symlink() and child.is_dir() and
             (child / ".git").exists() and git_root(child) == child.resolve()]
    if not paths:
        raise ValueError(f"当前工作区未发现 Git 仓库：{workspace}。请选择仓库目录或包含仓库的项目目录。")
    return repositories(paths)


def load():
    if not CONFIG.is_file():
        raise ValueError("请运行 install.sh 并指定面板仓库。")
    return repositories(json.loads(CONFIG.read_text()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--if-missing", action="store_true")
    parser.add_argument("paths", nargs="+")
    args = parser.parse_args()
    if args.if_missing and CONFIG.exists():
        return
    resolved = repositories(args.paths)
    CONFIG.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    with tempfile.NamedTemporaryFile(mode="w", dir=CONFIG.parent, delete=False) as temp:
        json.dump([str(path) for path in resolved.values()], temp, ensure_ascii=False)
        temp.write("\n")
    os.replace(temp.name, CONFIG)
    print(f"Git Graph 面板仓库：{', '.join(resolved)}")


if __name__ == "__main__":
    main()
