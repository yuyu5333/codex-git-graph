<p align="center"><img src="plugins/git-graph/assets/icon.svg" width="72" alt="Codex Git Graph"></p>
<h1 align="center">Codex Git Graph</h1>
<p align="center">Explore Git history and working changes without leaving your Codex conversation.</p>
<p align="center"><strong>macOS</strong> · Python 3.9+ · Read-only · <a href="LICENSE">MIT License</a></p>
<p align="center">English · <a href="README.zh-CN.md">简体中文</a><br><a href="#quick-start">Quick start</a> · <a href="docs/guide.md">User guide</a> · <a href="https://github.com/yuyu5333/codex-git-graph/issues">Report an issue</a></p>

---

Codex Git Graph adds an interactive commit graph to the Codex desktop side panel. Follow branch and merge history, inspect changes against a merge parent, and review staged and unstaged files alongside your conversation.

The panel follows the conversation's local workspace and discovers repositories up to **five directory levels** below it. Git operations are read-only: selecting a branch filters the graph without checking it out.

This is an independent community plugin, not an official OpenAI product or the VS Code Git Graph extension.

<p align="center">
  <img src="docs/assets/git-graph-demo.gif" width="448" alt="Git Graph in Codex showing a file diff, switching the branch filter and searching commit history">
</p>

<p align="center"><sub>Recorded with Git Graph v1.0.8 using the public <a href="https://github.com/sgl-project/sglang">SGLang</a> repository. The workspace path is hidden. · <a href="docs/assets/preview.svg">Static illustration</a></sub></p>

## Features

| Feature | What you can do |
| --- | --- |
| **Commit graph** | Browse branch and merge relationships in a compact, single-line history view. |
| **Commit inspection** | Open changed files and patches; choose a parent when inspecting a merge. Click the selected commit again to close its details. |
| **Working changes** | Review staged, unstaged and untracked files. Partially staged files show each comparison separately. |
| **Workspace discovery** | Find nested repositories and linked worktrees. Relative paths distinguish repositories with matching names. |
| **Search and filtering** | View one, several, or all branches. Search the selected history, including commits that have not yet loaded. |
| **Incremental loading** | Fetch history as you scroll. Background checks detect changes while preserving the history you are reading. |

## Quick start

### Requirements

- **macOS** with Git at `/usr/bin/git` and Python **3.9+** available as `python3`.
- **Codex desktop** with plugin and native MCP app panel support.
- A working **`codex` CLI** available on `PATH`.

No Node.js, pip packages, or frontend build step is required. Windows and Linux have not been verified. The plugin-owned interface is in English; repository names and commit content are shown unchanged.

### Install with Codex

**Send this prompt to your Codex agent to install Codex Git Graph:**

```text
Install Codex Git Graph from https://github.com/yuyu5333/codex-git-graph.
Clone it into a persistent local directory, or reuse an existing checkout without overwriting local changes. Read its README and install.sh, then check that this host supports native Codex plugin panels and that python3 (3.9+), /usr/bin/git, and the codex CLI are available.
Run the installer dry run first, then install the plugin following the repository instructions. Verify that git-graph@codex-git-graph is installed and enabled, and open its native panel in this conversation if the host supports it.
Preserve my existing Codex settings and project files. If a dependency or plugin connection blocks installation, explain the specific issue and the required next step. Do not claim the panel is working unless you have verified it.
```

The agent performs the installation using the tools available in your Codex environment. Host permissions or a plugin connection reload may still require your action.

### Manual installation

```sh
git clone https://github.com/yuyu5333/codex-git-graph.git
cd codex-git-graph
sh install.sh --dry-run
sh install.sh
```

The dry run previews the installation commands. Installation registers the local marketplace and installs `git-graph@codex-git-graph`; keep the checkout in a stable location.

### Open the graph

1. Open a saved local conversation in your Codex workspace.
2. Choose **Git Graph** from the right panel's **Open** menu, or invoke the plugin with **Open Git Graph**.
3. Select a repository and branch. Click a commit to inspect its files and differences.

The default view follows `HEAD`. The **Staged changes** and **Unstaged changes** groups show staged and unstaged changes. Expand a group and select a file to read its diff.

### Update

From your plugin checkout:

```sh
git pull --ff-only
sh install.sh
```

Reopen the panel after updating. Existing conversations may need their plugin connection reloaded before the new version becomes available. Check the version in the panel footer.

## Repository discovery

The workspace is **level 0**. Repository markers are checked through **level 5**; directories at level 6 are not traversed. A containing Git repository is included, and nested repositories are discovered even when the workspace itself is a repository.

Discovery skips symbolic-link directories and common dependency, build and cache directories. Results are cached; directory changes are checked on refresh. Scans that exceed their resource budget report an error instead of silently returning a partial result.

For repositories outside this scope, use the separate **configured repositories** entry point. See [discovery policy and explicit configuration](docs/guide.md).

## Local data and read-only behavior

The plugin reads Git data locally and displays repository paths, commit metadata and file differences in the panel. Workspace resolution requests the conversation's working-directory metadata through the local Codex app server; it does not request conversation turns or read raw session files.

The panel does not stage files, create commits, switch branches or modify repository history. Use your existing Git workflow for those operations. See the [user guide](docs/guide.md#local-data-and-limits) for patch size limits and data handling details.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `codex` is not found | Make the Codex CLI available on `PATH` before running the installer. |
| `unknown MCP server 'graph'` | Reload the conversation's plugin connection. Installation alone does not reconnect an existing conversation. |
| A repository is missing | Check its depth, excluded directory names and symlinks, or configure it explicitly. |
| A scan reports a budget or access error | Use a narrower workspace or the configured-repository entry point. |
| The panel shows an older version | Reopen it and check whether the host has reloaded the plugin connection. |

For detailed configuration and operating limits, see the [user guide](docs/guide.md).

## Development and contributions

Run the standard-library test suite from the repository root:

```sh
python3 -B -m unittest discover -s tests -v
```

Tests use temporary Git repositories and a stub Codex command. They cover discovery, history queries, working changes, MCP resources and installation without changing your Codex configuration. Native panel rendering still requires validation in the desktop app.

Bug reports and focused pull requests are welcome. Include your plugin version, host environment and a minimal reproduction. Remove private paths, repository details and credentials from logs or screenshots before sharing them.

## License

[MIT](LICENSE) © 2026 [yuyu5333](https://github.com/yuyu5333).
