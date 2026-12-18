<p align="center"><img src="plugins/git-graph/assets/icon.svg" width="72" alt="Codex Git Graph"></p>
<h1 align="center">Codex Git Graph</h1>
<p align="center">在 Codex 对话中浏览 Git 提交图与工作区改动。</p>
<p align="center"><strong>macOS</strong> · Python 3.9+ · 只读操作 · <a href="LICENSE">MIT 许可证</a></p>
<p align="center"><a href="README.md">English</a> · 简体中文<br><a href="#快速开始">快速开始</a> · <a href="docs/guide.md">使用文档</a> · <a href="https://github.com/yuyu5333/codex-git-graph/issues">反馈问题</a></p>

---

![Codex Git Graph preview](docs/assets/preview.svg)

<p align="center"><sub>使用虚构数据绘制的界面示意图，非原生应用截图。</sub></p>

Codex Git Graph 为 Codex 桌面端侧栏提供交互式提交图。你可以沿分支和合并关系查看历史，选择合并提交的父节点比较差异，并在同一面板中检查已暂存和未暂存的文件。

面板跟随当前对话的本地工作区，默认向下发现 **5 层目录**内的 Git 仓库。所有 Git 操作均为只读：切换分支筛选项只改变图中的内容，不会执行 checkout。

这是独立的社区插件，并非 OpenAI 官方产品，也不是 VS Code Git Graph 扩展。

## 功能

| 功能 | 使用方式 |
| --- | --- |
| **提交拓扑图** | 在紧凑单行列表中浏览提交、分支和合并关系。 |
| **提交详情** | 点击提交查看文件和差异；合并提交可选择父节点；再次点击收起详情。 |
| **工作区改动** | 分别查看已暂存、未暂存及未跟踪文件；部分暂存的文件可查看两份差异。 |
| **仓库发现** | 发现嵌套仓库和 linked worktree，以相对路径区分同名仓库。 |
| **搜索与筛选** | 按分支筛选，或搜索所选历史，包括尚未加载到列表中的提交。 |
| **按需加载** | 滚动时分批读取历史，后台检测变化，保留正在阅读的历史位置。 |

## 快速开始

### 环境要求

- **macOS**，Git 位于 `/usr/bin/git`，`python3` 版本为 **3.9 或更新**。
- 支持插件与原生 MCP App 面板的 **Codex 桌面端**。
- `PATH` 中存在可运行的 **`codex` CLI**。

无需 Node.js、pip 依赖或前端构建。Windows 和 Linux 尚未验证。插件界面文案统一使用英文；仓库名和提交内容保持原文，不会自动翻译。

### 让 Codex 帮你安装

**把下面这段话发给你的 Codex，让它帮你完成 Codex Git Graph 的自动安装：**

```text
请帮我安装 Codex Git Graph：https://github.com/yuyu5333/codex-git-graph。
将仓库克隆到一个长期保留的本地目录；如果已有克隆，则复用并保留未提交的改动。先阅读仓库的 README 和 install.sh，检查当前宿主是否支持 Codex 原生插件面板，以及 python3（3.9+）、/usr/bin/git 和 codex CLI 是否可用。
先运行安装器的 dry-run，再按仓库说明执行安装。验证 git-graph@codex-git-graph 已安装并启用；如果宿主支持，在当前对话中打开它的原生面板。
保留我已有的 Codex 设置和项目文件。如果缺少依赖或插件连接未生效，请说明具体问题和下一步操作；未经验证不要宣称面板已正常运行。
```

Codex 会根据当前环境可用的工具执行安装。宿主权限或插件连接重新加载仍可能需要你操作。

### 手动安装

```sh
git clone https://github.com/yuyu5333/codex-git-graph.git
cd codex-git-graph
sh install.sh --dry-run
sh install.sh
```

`--dry-run` 只预览安装命令。正式安装会注册本地 marketplace，并安装 `git-graph@codex-git-graph`。请将克隆目录保留在稳定的位置。

### 打开面板

1. 在 Codex 工作区中打开一个已保存的本地对话。
2. 从右侧 **Open** 菜单选择 **Git Graph**，或调用插件并输入 **打开 Git Graph**。
3. 选择仓库和分支，点击提交查看文件差异。

默认显示 `HEAD` 历史。展开 **Staged changes** 或 **Unstaged changes** 分组，再选择文件即可查看尚未提交的改动。

### 更新

在插件克隆目录中执行：

```sh
git pull --ff-only
sh install.sh
```

更新后重新打开面板。已有对话可能需要重新加载插件连接，才能使用新版本；版本号显示在面板底部。

## 仓库发现规则

工作区根目录算 **第 0 层**，扫描至 **第 5 层**的仓库标记，不进入第 6 层。工作区所属的 Git 仓库会被包含；工作区本身是仓库时，也会继续检查其中的嵌套仓库。

扫描跳过符号链接目录，以及常见依赖、构建和缓存目录。结果会缓存，刷新时检查目录变化；超过资源预算时明确报错，不静默返回残缺列表。对于范围之外的仓库，可使用单独的 **Saved repositories** 入口。完整排除规则和配置方法见[使用文档](docs/guide.md)。

## 数据与操作边界

插件在本地读取 Git 数据，并在面板中显示仓库路径、提交元数据和文件差异。工作区定位通过本地 Codex app server 获取当前对话的工作目录元数据，不请求对话正文，也不读取原始会话文件。

面板不执行暂存、提交、分支切换或历史修改。这些操作继续使用你现有的 Git 工作流。差异大小限制等细节见[使用文档](docs/guide.md#local-data-and-limits)。

## 常见问题

| 问题 | 检查方法 |
| --- | --- |
| 找不到 `codex` 命令 | 先确保 Codex CLI 已加入 `PATH`。 |
| `unknown MCP server 'graph'` | 重新加载该对话的插件连接；安装成功不代表旧对话已重新连接。 |
| 列表缺少仓库 | 检查目录层级、排除目录和符号链接，或改用显式配置入口。 |
| 扫描超时或无权限 | 使用范围更小的工作区，或显式指定仓库。 |
| 仍显示旧版本 | 重新打开面板，并检查宿主是否重新加载了插件连接。 |

## 开发与贡献

在仓库根目录运行测试：

```sh
python3 -B -m unittest discover -s tests -v
```

测试使用临时 Git 仓库及模拟 Codex 命令，覆盖目录发现、历史查询、工作区差异、MCP 资源及安装流程，不修改你的 Codex 配置。原生面板渲染仍需在桌面应用中验证。

欢迎提交问题反馈和聚焦单一改动的 Pull Request。请附上插件版本、运行环境和最小复现步骤；分享日志或截图前，移除私有路径、仓库信息和凭据。

## 许可证

[MIT](LICENSE) © 2026 [yuyu5333](https://github.com/yuyu5333)。
