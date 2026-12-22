# User guide

[Back to README](../README.md)

## Requirements and support

- Codex desktop with plugin and native MCP app panel support, plus a working local `codex` CLI on PATH.
- Python 3.9 or newer (`python3`) and Git at `/usr/bin/git`.
- macOS is the known supported platform. Other platforms have not been verified; saved repository selection currently uses a macOS-style configuration path.

No pip packages, Node.js, or third-party JavaScript libraries are required. The plugin-owned interface is in English. Repository names, paths and commit content remain in their original language.

## Install

Keep this checkout in a stable location. From any working directory, run:

```sh
sh /path/to/codex-git-graph/install.sh --dry-run
sh /path/to/codex-git-graph/install.sh
```

The installer resolves the marketplace from its own location, registers it with
`codex plugin marketplace add`, and installs `git-graph@codex-git-graph`.
Installation updates Codex plugin configuration. It does not choose repositories by scanning your working directory.
`--dry-run` prints planned commands without executing Codex or writing configuration.

Optionally configure the separate fixed-selection panel using explicit repository roots:

```sh
sh /path/to/codex-git-graph/install.sh --repo /path/to/project-a --repo /path/to/project-b
```

Only this explicit option writes the saved selection to
`~/Library/Application Support/Codex Git Graph/repositories.json`; an existing selection is replaced.
Repository basenames must be distinct. This selection belongs to **Git Graph · Saved repositories** (`open_configured_graph`).

## Open and use

In a persisted local Codex conversation, invoke Git Graph and ask **Open Git Graph**.
The plugin skill calls `open_graph` with `{}` and opens the native conversation panel.
The regular panel follows that conversation's workspace: a containing Git repository
(including a linked worktree), plus Git repositories recursively inside the workspace.
Discovery is limited to five levels below the workspace. Nested repositories use relative-path labels, so repositories with the same basename stay distinct.
Symlink directories are not followed. Metadata, dependency and cache directories are excluded;
see the discovery policy below.
A workspace without any discovered repositories reports an error; it does not fall back to a saved selection.
Temporary unsaved conversations may lack readable local metadata.

The graph opens at HEAD. Use the branch menu to view a single branch, a tag,
**All branches**, or a selection of branches.

Click branch names in the menu to add or remove them. The graph updates
immediately and the menu stays open. Filtering by name keeps your selections.
Choose **All branches** to clear the selection and show all history. The next
branch you click becomes the only selection. Clearing the last check also
returns to **All branches**. Choose **HEAD** to follow the checked-out branch.
Click outside the menu or press Escape to close it.

The graph shows each shared commit once. Search and scrolling cover only the
selected histories. Changing the view leaves your checked-out branch and
working tree untouched.

The branch picker groups local branches, remote-tracking branches and tags.
The badge compares a local branch with its configured upstream. Hover over the
picker or a graph label to see the upstream name.

| Badge | Meaning |
| --- | --- |
| ✓ Synced | Both tips point to the same commit. |
| ↑2 | Two local commits are absent from the upstream history. |
| ↓3 | Three upstream commits are absent locally. |
| ↑2 ↓3 | Both sides have unique commits. |
| Same tip | A same-named remote branch points to this commit, but tracking is unset or unknown. |
| No upstream | No tracking relationship is set. A remote copy may still exist. |
| Upstream missing | The configured remote-tracking reference is unavailable locally. |
| Local upstream | This branch tracks another local branch. |
| Tips differ | Exact counts are unavailable, for example in a shallow clone. |

These comparisons use local Git references. Refresh reads them again without
contacting a remote. Run `git fetch` separately to update them. The configured
upstream can differ from the destination of a push.

The compact graph loads approximately one screen plus a buffer and requests later pages as you scroll.
It shows up to 12 lanes at a time, with fewer lanes in narrow panels.
Use the footer arrows, scroll horizontally over the graph, or hold Shift while
scrolling to see more lanes. The commit text stays in place. A small colored
arrow marks a node outside the visible lanes. Select its row to reveal the node.
Search covers the selected history snapshot on the server, including commits not yet loaded.
Select a commit to inspect changed files and patches; merge commits support parent selection.
Working tree groups show unstaged changes (including untracked files) and staged changes separately.
A partially staged file appears in both groups, with index-to-working-tree and HEAD-to-index diffs.
The working changes display can be toggled. All of these views are read-only: there are no stage,
unstage, commit, reset, or checkout controls.

While visible, the panel checks metadata approximately every five seconds and on focus,
including working tree changes when refs do not change. When reading older pages or details,
updated history offers a refresh notice and preserves the current snapshot.
The footer and document title show `v1.0.11`; check these after an update.
Old conversations may need their plugin connection reloaded to pick up a new installation.
If Codex reports an unavailable or unknown `graph` MCP server, check the plugin connection;
reinstallation alone does not prove an existing conversation has reconnected.

## Local data and limits

Workspace discovery reads the exact caller thread ID through the local Codex CLI app-server's
`thread/read` API with `includeTurns: false`, retaining only the working directory.
It does not request conversation turns or read raw session files.
Repository contents and history are read locally. Repository names, paths, author information,
commit messages and patches are displayed in the panel; review these before sharing a screenshot.

History pages accept 12–100 commits. Snapshots expire after 30 minutes and may require a reload.
Commit and tracked working patches are displayed up to 450,000 decoded characters.
Working patches also use bounded reads; untracked text reads at most 450,001 bytes before truncation.
Oversized patches show a truncation notice; binary files have no text diff.
Large history searches have a time budget and can fail instead of finishing immediately.

A separate loopback browser viewer is available only when explicitly requested. Use the Codex
in-app browser (`iab`); do not substitute an external browser. Its service continues until stopped:

```sh
python3 -B /path/to/codex-git-graph/plugins/git-graph/viewer/launch.py open --repo /path/to/project-a
python3 -B /path/to/codex-git-graph/plugins/git-graph/viewer/launch.py stop --repo /path/to/project-a
```

## Tests

```sh
python3 -B -m unittest discover -s /path/to/codex-git-graph/tests -v
```

The standard-library tests import only this checkout, use isolated temporary Git fixtures with
synthetic identity, disable fixture hooks/templates/maintenance and system/global Git config,
and use a fake Codex command. They never install a plugin into your real Codex configuration.
They cover history paging/search, staged and unstaged patches, stale requests, read-only behavior,
MCP resource generation, and installer paths with spaces. Native Codex panel rendering requires
manual validation in a supported desktop host; these tests do not simulate that UI.

## License and provenance

[MIT](../LICENSE), copyright 2026 yuyu5333. The implementation and original SVG icon in this
repository are user-owned work released under this license. No third-party libraries or
vendored code are bundled. Git, Python and Codex remain external dependencies under their own licenses.

## Recursive discovery policy

Discovery checks up to five directory levels below the workspace (workspace depth 0; depth-5 repository markers included, depth-6 directories not traversed) and also checks for nested repositories when the workspace itself is a Git repository. Git is invoked only for repository markers, not for every directory. Complete scans are cached briefly; directory and marker metadata are checked on refresh so newly added or deleted repositories appear without restarting. A scan that exceeds its time/directory budget or cannot inspect a directory reports an explicit error instead of returning an incomplete list. The conversation panel continues checking in the background.

The default exclusions are exact directory names: `.git`, `node_modules`, `.venv`, `venv`, `__pycache__`, `.cache`, `cache`, `caches`, `build`, `dist`, `.tox`, `.nox`, `.mypy_cache`, `.pytest_cache`, `.ruff_cache`, `.next`, `.nuxt`, `.parcel-cache`, `.yarn`, `.pnpm-store`. At most 16 workspaces are retained in the in-process cache. The cache freshness window is 2 seconds; each refresh is bounded by 5 seconds and 50,000 directories. These limits are named constants in `panel/repositories.py`; exceeding either limit is an explicit error, never a shortened list.
