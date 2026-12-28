# magpie-agent-openscience-cli

一个 [Magpie](https://github.com/yetone/magpie) 的 **Agent 插件**，让 Magpie 识别并管理
[synthetic-sciences/OpenScience](https://github.com/synthetic-sciences/OpenScience)（`@synsci/openscience`，本机 CLI `2.0.157`）。

> 与社区里的 `@magpie-community/agent-openscience` 不同：那个插件面向 `ai4s-research/open-science`
> 的 Windows Desktop（内置 OpenCode runtime）；本插件面向 **synthetic-sciences 的 OpenScience CLI**，
> 读写它自己的 `~/.config/openscience/openscience.jsonc`。

## 功能

- **识别 Agent**：在 Magpie 的 Agents 页面 / `magpie ls` 中出现 `OpenScience`。
  - `bin: openscience`（走 Magpie 的 PATH / `~/.local/bin` 等探测）
  - `dir: ~/.config/openscience`（配置目录存在即可识别）
  - `config: ~/.config/openscience/openscience.jsonc`（当前模型从该文件读取）
- **模型管理**：连接后 Magpie 在 `openscience.jsonc` 中写入 `provider.magpie` 并设置顶层 `model`：
  - `provider.magpie.npm = "@ai-sdk/openai-compatible"`，`api` / `options.baseURL = <Magpie 网关 /v1>`，`options.apiKey = <Magpie 网关 key>`
  - `provider.magpie.models`：把 Magpie 当前全部模型目录写入（名称、上下文/输出上限、图片输入 `modalities`、工具调用、reasoning effort 档位）
  - 每个带 `efforts` 的 Magpie 模型会生成 `reasoning: true` 与 `reasoning_options: [{ type: "effort", values: [...] }]`，OpenScience 会据此生成 per-model variants
  - 顶层 `model = "magpie/<magpie 模型 id>"`（OpenScience 的 `parseModel` 只按第一个 `/` 切分 provider，因此 `auto/deepseek-flash`、`openrouter/anthropic/...` 这类带斜杠的模型 id 可正常还原）
  - `merge: ["provider.magpie.models"]`：若用户原本就有 `provider.magpie.models` 成员，Magpie 的成员与用户成员并存，断开时只移除 Magpie 写入的成员
  - `own()`：Agents 页的模型选择器里同时列出 OpenScience 自己配置的非 Magpie 模型（例如 `local-3425/api/deepseek-v4.1-flash`、`openrouter/...`），选中后写回原样的 `provider/model`
  - `effort: true`：Agents 页提供 effort 档位字段，由 Magpie 网关按请求设置推理强度
- **Magpie Library 统一管理（MCP / 指令 / 技能）**：声明 OpenScience 的原生 Library 位置，因此 `magpie library` 与 Library 页面可以把 OpenScience 列为目标：MCP 服务器以 OpenScience 自己的 `mcp.<name>`（local/remote）结构写入 `openscience.jsonc`；共享指令以 managed block 合并进 `~/.config/openscience/AGENTS.md`；Library 技能进入 `~/.config/openscience/skills/`。Magpie 只增删自己管理的条目，用户自有的 MCP、个人/已安装/项目技能与项目级配置继续由 OpenScience 自主管理，详见下文「Magpie Library」一节。
- **官方透明原子图标与详情介绍**：使用 OpenScience 官方 landing 的原子标记（`frontend/landing/public/favicon.svg`，单 `<path>`、透明背景、无黑底；为适配小尺寸图标将 `viewBox` 四周留白为 `780 365.5 440 440`），以 SVG data URI 同时写入 descriptor 与 `package.json`。图标在浅色模式下为深墨色 `#17191c`、深色模式下为浅色 `#f3f5f7`；Magpie 的 Agents 页识别到其单色透明特性后还会按文本色 CSS mask 渲染，自动跟随应用主题。Magpie 的 Agents → Details 页面显示中英双语的 About 介绍（功能范围、模型路由、effort 档位、高级设置、新会话生效机制）、官网链接、Settings 项与模型选择器；变更后显示 notice 提示。
- **高级设置**：Agents 页 OpenScience 的 Settings 框内直接编辑 `openscience.jsonc` 中的键（均带中英标签；大部分折叠在 Advanced 下）。默认值不会写入文件；用户设置的值在 Magpie 连接/同步/断开时保留；清空文本即删除该键。
- **安全恢复**：断开（`magpie openscience disconnect`）或改回 OpenScience 自己的模型时，Magpie 把 `model` 恢复为原值并移除自己写入的 `provider.magpie`，用户原有的其它 provider、注释与键保持不变（由 Magpie 的 JSONC editor 原地修改，不整文件覆盖）。
- **不改动** `~/.config/openscience/settings.json`（OpenScience 的 preferences，如 `reasoning_effort`、`delegation_*`、`show_trace`、`atlas_enabled` 等），详见下方「已知限制」。

## 安装

```bash
# 本机 Magpie app 自带 CLI
/Applications/magpie.app/Contents/MacOS/magpie plugin add "/Users/luyangguang/Documents/deepseek-harness/OpenScience-Magpie插件开发"

# 若 PATH 上有 magpie：
magpie plugin add "/Users/luyangguang/Documents/deepseek-harness/OpenScience-Magpie插件开发"
```

安装后：

```bash
magpie ls                          # 应出现 OpenScience 一行
magpie models openscience          # 列出可选的 Magpie 模型（含 effort 档位）
magpie openscience                 # 查看当前模型 / 设置
magpie openscience auto/deepseek-flash   # 选用 Magpie 模型（写入 provider.magpie 并设置 model）
magpie openscience local-3425/api/deepseek-v4.1-flash   # 选回 OpenScience 自己的模型（断开 Magpie 接线）
magpie openscience compaction.auto false # 改高级设置
magpie openscience compaction.auto       # 查看某个设置
magpie openscience compaction.auto default  # 恢复默认（删除该键）
magpie openscience disconnect      # 断开并恢复连接前的 model / provider.magpie

# Magpie Library：统一管理 MCP / 指令 / 技能
magpie library                     # 查看 Library 条目及下发给哪些 agent
magpie library mcp add docs https://mcp.example.com/mcp agents=openscience
magpie library mcp add fs npx -y @modelcontextprotocol/server-filesystem ~/notes agents=openscience env=FOO=bar
magpie library mcp agents fs none  # 不再下发给 OpenScience（Library 里仍保留配置）
magpie library mcp rm docs         # 从 Library 删除，并移除 OpenScience 中对应条目
magpie library instructions agents openscience
magpie library skill agents <name> openscience
magpie library sync                # 按 Library 当前状态重新同步
```

> OpenScience 在会话启动时读取配置：切换模型或修改设置后，请新开一个 OpenScience 会话/重启 OpenScience 生效。

## Magpie Library：MCP / 指令 / 技能

插件在 descriptor 中声明了 OpenScience 自己的 Library 位置：

| Library 项 | 写入位置 | 说明 |
| --- | --- | --- |
| `instructions` | `~/.config/openscience/AGENTS.md` | 共享指令以 `<!-- magpie:begin ... -->` managed block 合并进 OpenScience 的全局指令文件；用户原有内容保留。 |
| `mcp`（`mcpFormat: "opencode"`） | `~/.config/openscience/openscience.jsonc` 的 `mcp.<name>` | 写入 OpenScience 原生 MCP schema：local 为 `type/command/environment/enabled`，remote 为 `type/url/headers/enabled`（可选毫秒 `timeout`）。 |
| `skills` | `~/.config/openscience/skills/` | Library 技能以链接（或副本，取决于 Magpie 设置）进入 OpenScience 配置目录的技能根，`openscience debug skill` 可见。 |

### 主动配置 MCP 服务器

```bash
# 远程 MCP（URL）
magpie library mcp add docs https://mcp.example.com/mcp agents=openscience header=X-Token=abc
# 本地 MCP（命令）：非 URL 参数会被当作 command args
magpie library mcp add fs npx -y @modelcontextprotocol/server-filesystem ~/notes agents=openscience env=FOO=bar
# 可选：Library 的 call-timeout 会写成 OpenScience 条目的 timeout（毫秒）
magpie library mcp set fs call-timeout=30
# 取消下发给 OpenScience（Library 里仍保留条目）
magpie library mcp agents fs none
# 从 Library 删除并移除 OpenScience 中的条目
magpie library mcp rm docs
magpie library sync
```

- **为什么用 `opencode` 格式**：OpenScience 没有独立的 `.mcp.json`，MCP 服务器就存放在 `openscience.jsonc` 顶层 `mcp` 对象中，结构与 OpenCode 相同（`type: "local" | "remote"`、`command: string[]`、`environment`、`headers`、`enabled`、`timeout` 毫秒）。Magpie 的 `opencode` 目标写出的条目符合 OpenScience 的 strict schema；隔离测试中 `openscience tools list` 已实际连上 Magpie 下发的本地 MCP 服务器，remote 条目也能被 OpenScience 解析（OpenScience 对 `type: "remote"` 先走 Streamable HTTP，失败后回退 SSE）。
- **npx 本地服务器**：对 `npx ...` 命令，`magpie library sync` 会把它固化为 Magpie 管理的 `node .../mcp-npm/...` 绝对路径，避免每次启动重新解析 npm 包；这是 Magpie Library 的既有行为，条目仍位于 `openscience.jsonc` 的 `mcp.<name>`。
- **Router 模式同样可用**：若开启 `magpie library mcp router on`（本机 Magpie 即为此模式），Magpie 不再逐条写 `mcp.<name>`，而是向 `openscience.jsonc` 写入一个 `magpie` remote 条目（`http://127.0.0.1:<Magpie 网关端口>/mcp/magpie/hub/openscience`）。隔离测试中 `openscience tools list` 已成功连接该 router 端点（`✓ magpie connected`）；实际可用的工具取决于 Magpie app 正在运行且对应服务器已勾选给 OpenScience。
- **OpenScience 自己的 MCP 仍然自主**：Magpie 只增删自己在 Library 中登记并勾选给 OpenScience 的条目。用户通过 `openscience tools add`、界面或手写加入 `openscience.jsonc` 的服务器不会被 Magpie 删除或改写；`magpie library` 会把它列在 `in your agents, not in the library` 下。项目目录中的 OpenScience 配置也不在 Magpie 的管理范围内。
- **字段所有权**：对 Magpie 管理的条目，`type`、`url`、`headers`、`command`、`environment`、`enabled` 以 Library 为准。在 OpenScience 里对**同名 Magpie 条目**手改这些字段，下次 Library 实际重写该条目（如 `magpie library sync` 检测到变化、或 `magpie library mcp set`）时会被覆盖：例如把 `enabled` 设为 `false`，重写后仍会变回 `true`。要停用某个 Magpie 服务器，请在 Library 里取消勾选 OpenScience 或删除条目。用户在同一 Magpie 条目上额外写的 OpenScience 字段（如 `oauth`、`allowInsecureHttp`、`insecureHttpOrigins`、自己的 `timeout`）会保留；Library 的 `call-timeout` 仅在条目没有用户 `timeout` 时写入。
- **密钥封存是 OpenScience 自身行为**：OpenScience 加载 `openscience.jsonc` 时会把 `mcp.<name>.environment` / `headers` 中的敏感值封装为 `{{SECRET_...}}` 占位符（密钥保存在其数据目录的 `credentials.key`），运行时自动解封；`openscience debug config` 显示解封后的值，磁盘上是密文。Magpie 同步 Magpie 管理的条目时会按 Library 的值重写（下次 OpenScience 加载时重新封装）；用户自有条目里的密文与注释不会被 Magpie 触碰。隔离测试已验证 Magpie 写入的条目可被 OpenScience 正常解析并连接。

### 共享指令与技能

```bash
# 共享指令：写入 Library，并下发给 OpenScience 的 AGENTS.md（保留文件原有文本）
printf '# 团队规则\n- 复现实验前先记录环境。\n' | magpie library instructions set -
magpie library instructions agents openscience
magpie library instructions agents none   # 只移除 managed block，用户原文保留

# 技能：放到 ~/.config/magpie/library/skills/<name>/SKILL.md 后下发给 OpenScience
magpie library skill agents <name> openscience
magpie library skill agents <name> none
```

- **指令**：`~/.config/openscience/AGENTS.md` 是 OpenScience 自身读取的全局指令文件（`openscience.jsonc` 里的 `instructions` 数组用于追加其它指令文件）。Magpie 只维护自己的 managed block；取消勾选后仅移除该 block，用户文字保留。
- **技能**：`~/.config/openscience/skills/` 是 OpenScience 配置目录下的技能根（`{skill,skills}/**/SKILL.md`，origin 为 `user`）。插件选它而不是 `~/.openscience/user-skills/`，是因为 OpenScience 的数据目录可能被迁移（`data-root` 可以是指向另一位置的链接，或由 `OPENSCIENCE_DATA_DIR` 改变），而配置目录更稳定。
- **同名与优先级由 OpenScience 决定**：OpenScience 还会扫描内置技能、`~/.openscience/installed-skills/`、`~/.openscience/user-skills/`、项目的 `.openscience/{skill,skills}` / `.claude/skills` 以及 `skills.paths`。Magpie 只清理自己创建的链接/副本（`~/.config/openscience/skills/<name>` 指向 Library 的链接），不会删用户自己的技能目录；若 `~/.config/openscience/skills/` 下已有同名用户文件夹，Magpie Library 会按其冲突策略（保留用户版本 / Library 接管并备份用户版本 / 询问）处理。其它根中的同名技能由 OpenScience 按自己的优先级解析；`skills.disabled` 与 `OPENSCIENCE_DISABLED_SKILLS` 仍由用户掌控，可在不删除 Library 技能的情况下禁用它。

## 高级设置（写入 `~/.config/openscience/openscience.jsonc`）

| 设置 key | 配置文件路径 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- | --- |
| `default_agent` | `default_agent` | text | 空 | 新会话默认的 primary agent（如 `research`、`plan`、`build`）；留空用 OpenScience 默认 |
| `small_model` | `small_model` | text | 空 | 标题生成等小任务模型，格式 `provider/model`（如 `magpie/deepseek/deepseek-chat`）；留空由 OpenScience 决定 |
| `compaction.auto` | `compaction.auto` | toggle | `true` | 上下文将满时自动压缩 |
| `compaction.prune` | `compaction.prune` | toggle | `true` | 裁剪旧的工具输出 |
| `compaction.pruneinputs` | `compaction.pruneInputs` | toggle | `false` | 实验性：裁剪工具调用时同时把长字符串参数缩短为预览 |
| `harness.review` | `harness.review` | toggle | `true` | 书面报告交付前做一次 fresh-context 复核 |
| `harness.cost` | `harness.cost` | toggle | `true` | 在时间预算旁显示花费；开启软上限时超预算提醒收尾 |
| `harness.unattended` | `harness.unattended` | toggle | `true` | 自主模式下按已给输入继续推进，而不是停下来询问 |
| `experimental.plan_mode` | `experimental.plan_mode` | toggle | `false` | 用 PlanWrite 取代 TodoWrite，并在侧栏显示规划面板 |
| `experimental.batch_tool` | `experimental.batch_tool` | toggle | `false` | 启用 batch 工具 |
| `experimental.continue_loop_on_deny` | `experimental.continue_loop_on_deny` | toggle | `false` | 工具调用被拒后继续 agent 循环 |

说明：

- 上表「设置 key」是 Magpie 内部的键名（受 Magpie 规则限制只能用小写字母/数字/`.`/`_`/`-`）；「配置文件路径」才是写入 `openscience.jsonc` 的键路径（如 `compaction.pruneInputs` 保留驼峰）。
- 这些键都在 OpenScience 严格 Config schema 内（`backend/cli/src/config/config.ts` 的 `Info`），Magpie 写入后 OpenScience 可直接解析。
- 布尔开关只写 `true`/`false`；文本写单行字符串；空字符串表示删除该键、回到 OpenScience 默认。
- 由于 Magpie 把 `agent.settings` 视为用户自己的设置（`Own`、`Quiet`），它们在 `disconnect` 后仍保留在 `openscience.jsonc` 中；需要还原时用 `magpie openscience <key> default` 或手动删除。

## 已知限制

1. **`~/.config/openscience/settings.json` 偏好未纳入 Magpie 设置面板。**
   Magpie 的 `agent.settings` 只允许写 `agent.config`、`agent.startup.config` 或 `agent.base` 三个文件（`internal/agentplug/agentplug.go` 的 `checkSettings`）；OpenScience 的 `settings.json` 是独立于 `openscience.jsonc` 的 preferences 存储，且 `launch.env` 的值不允许字面路径（不能借 `OPENSCIENCE_CONFIG` 注入），`agent.base` 又会把 `config` 变成 Magpie 断开时整体删除的自有文件。因此 `reasoning_effort`、`show_trace`、`show_local_models`、`atlas_enabled`、`delegation_*`、`intent`、`extra_budget_usd` 等 preferences 仍需在 OpenScience 自己的界面/设置中修改（或直接编辑该文件）。
   - 推理强度可通过本插件声明的 `effort: true` 在 Magpie Agents 页选择（由 Magpie 网关注入请求）；OpenScience 侧也可在会话里切换 per-model variant。
2. **配置文件优先级。** OpenScience 会依次合并 `config.json` → `openscience.jsonc` → `openscience.json`，后者覆盖前者。本插件按本机默认布局写 `openscience.jsonc`；若 `~/.config/openscience/openscience.json` 同时存在，它会覆盖 Magpie 写入的 `model`/`provider.magpie`，请移除/改名该文件或只用 `openscience.jsonc`。
3. **自定义配置目录。** 插件按默认 `~/.config/openscience`（macOS/Linux）定位；若通过 `OPENSCIENCE_CONFIG_DIR` 改了配置目录，需要相应调整 `openscience.agent.js` 中的 `config`/`dir`。
4. **Windows 未验证。** 本机为 macOS（`@synsci/openscience-darwin-arm64`）；Windows 上 OpenScience 的 XDG 配置路径可能不同。
5. OpenScience 的 `autoupdate` 字段类型是 `boolean | "notify"`，Magpie 的 toggle 只能写布尔值、choice 只能写字符串，故未暴露；`subagent_depth`、`compaction.fallbackContext` 等数值字段同理（text 写字符串无法通过 OpenScience 的 zod 校验），故未暴露。
6. **Magpie 管理的 MCP 条目 `enabled` 以 Library 为准。** 在 OpenScience 侧把同名 Magpie 条目改为 `enabled: false` 只是临时生效：Library 下次实际重写该条目时会恢复为 `enabled: true`。要停用请使用 `magpie library mcp agents <name> none` 或 `magpie library mcp rm <name>`。
7. **项目级/更高优先级配置可覆盖全局 MCP 与技能。** OpenScience 会合并项目目录配置（以及 `OPENSCIENCE_CONFIG` 指定的配置），项目可以禁用或覆盖全局 `openscience.jsonc` 中的 Magpie 条目；Magpie 只写全局 `openscience.jsonc`，不会修改项目配置。`openscience.json` 的优先级也高于 `openscience.jsonc`（见第 2 条）。
8. **Router 模式依赖 Magpie app 运行。** 开启 `magpie library mcp router on` 时，OpenScience 的 `mcp.magpie` 指向 `http://127.0.0.1:<端口>/mcp/magpie/hub/openscience`，需要 Magpie app 在运行才能连接（已验证 `openscience tools list` 能连上）；若需在 Magpie 未运行时也能用，请关闭 router 使用逐条写入的 direct 模式（`magpie library mcp router off`）。`skill router` 模式未单独测试，如有兼容问题可 `magpie library skill router off`。
9. **`skills.paths`、`skills.disabled` 与 `instructions` 数组不可在 Magpie 设置面板编辑。** 与 `settings.json` 同理，它们不是标量键，无法通过 `agent.settings` 暴露；请在 OpenScience 侧或直接编辑 `openscience.jsonc`。

## 开发与测试

```bash
node --test openscience.test.mjs
```

测试覆盖：

- descriptor 字段（id/bin/dir/config/format/model/prefix/merge/icon/notice/description/descriptions/website）与官方透明原子 SVG 图标（单 path、无背景图形、带留白 viewBox、浅/深色两种墨色；同时校验 package.json 与 descriptor 一致）
- settings 是否满足 Magpie 契约（≤24 项、key 小写且非保留键、类型/默认值/选项合法、path 不与 `model` 或 `provider.magpie.models` 冲突、path 之间无前缀重叠）
- `connect()` 生成的 `provider.magpie` 目录（含斜杠模型 id、effort→`reasoning_options`、图片 modalities、limit 钳制、缺失选中模型补入、空输入容错）
- `own()` 列出 OpenScience 自有 provider 模型并跳过 `magpie`
- Library descriptor（instructions/mcp/mcpFormat/skills 路径与 `mcpFormat: "opencode"`）、与 `agent.config` 同文件、description/notice 文案

隔离环境实测（HOME/XDG_CONFIG_HOME 指向临时目录，未触碰本机真实配置）验证了：
`magpie plugin add` → `magpie ls` 识别 OpenScience → `magpie openscience auto/deepseek-flash` 写入 `provider.magpie`（45 个模型）与 `model: magpie/auto/deepseek-flash` → `openscience model` 成功解析并列出 `magpie (local)` 及其模型 → `magpie openscience compaction.auto false` / `default_agent research` / `effort high` 生效 → `magpie openscience disconnect` 恢复原 `model` 并移除 `provider.magpie`、保留用户注释和其它 provider。

Library 隔离集成测试（同一隔离 HOME/XDG 环境）还验证了：
`magpie library mcp add`（local + remote）写入 `openscience.jsonc` 的 `mcp.<name>`，`openscience debug config` 解析出真实 env/headers 与 `timeout: 30000`，`openscience tools list` 实际连上 Magpie 管理的本地 MCP 服务器 → `magpie library sync` 将 `npx` 固化为 Magpie 管理的 `node .../mcp-npm/...` 路径并保留用户自有 MCP（含 `enabled: false`、注释、密文）→ `magpie library mcp rm` / `mcp agents … none` 只移除 Magpie 条目 → `magpie library instructions agents openscience` 在 `AGENTS.md` 写入 managed block 并保留用户原文，`agents none` 只移除 block → `magpie library skill agents <name> openscience` 在 `~/.config/openscience/skills/` 建立链接，`openscience debug skill` 同时发现 Library 技能、用户配置目录技能与个人技能（`~/.openscience/user-skills`，数据目录可经 `data-root` 链接迁移），取消勾选只删链接、用户技能不受损。

## 文件

- `package.json` — 包元数据，`magpie.agent: "./openscience.agent.js"`
- `openscience.agent.js` — 插件本体（descriptor、`library`、settings、`connect()`、`own()`；纯 ESM，无 Node API 依赖）
- `openscience.test.mjs` — Node 内置测试
- `README.md` — 本文件
