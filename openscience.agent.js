// OpenScience (https://github.com/synthetic-sciences/OpenScience) agent plugin for Magpie.
//
// OpenScience is an OpenCode-style CLI: it reads providers and the selected
// model from its global config file (~/.config/openscience/openscience.jsonc;
// an openscience.json beside it merges later and wins). Its model value is
// "provider/model", where the model part may itself contain slashes.
//
// While OpenScience is connected, Magpie writes a "magpie" provider whose
// models are the Magpie catalog and points OpenScience's top-level model at
// "magpie/<magpie model id>". Every original value is stashed by Magpie and
// put back on disconnect; user comments and other keys in the JSONC file are
// kept by Magpie's editor.
//
// The descriptor only names the files Magpie may write (agent.config, or
// agent.startup.config/agent.base), so the advanced settings below are the
// OpenScience config keys that live in openscience.jsonc. Preferences kept in
// ~/.config/openscience/settings.json (reasoning_effort, delegation_*, ...)
// are not reachable through this contract and are left untouched.

export const agent = {
  id: "openscience",
  name: "OpenScience",
  icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9Ijc4MCAzNjUuNSA0NDAgNDQwIj4KICA8c3R5bGU+CiAgICBwYXRoIHsgZmlsbDogIzE3MTkxYzsgfQogICAgQG1lZGlhIChwcmVmZXJzLWNvbG9yLXNjaGVtZTogZGFyaykgeyBwYXRoIHsgZmlsbDogI2YzZjVmNzsgfSB9CiAgPC9zdHlsZT4KPHBhdGggZD0iTTExMjEuMjIsNTc3LjI3YzMzLjYyLTM2LjYsNTEuMTYtNzIuOTgsMzUuMTQtOTYuODItMTYuMDItMjMuODQtNTYuMzMtMjEuMzQtMTAyLjkyLTQuMDMtMS4yLTMuODMtMi40NS03LjU2LTMuNzYtMTEuMi0xLjE1LTMuMjEtMi4zNC02LjM0LTMuNTctOS4zNy0zLjU3LTguODctNy40OC0xNi45OC0xMS42OS0yNC4xNi0xLjM1LTIuMjktMi43My00LjUtNC4xNC02LjU5LTEyLjE4LTE4LjEyLTI2LjY3LTI4LjY0LTQzLjExLTI3LjUyLTI4LjY1LDEuOTUtNDYuNjQsMzguMTItNTQuOTUsODcuMTEtMS40NCw4LjQ4LTIuNTgsMTcuMzQtMy40NCwyNi40Ny0xLjE4LDEyLjQzLTEuODIsMjUuMzctMS45NSwzOC41My0uMTEsMTAuODQuMTMsMjEuODMuNzIsMzIuODMuMDEuMzMuMDMuNjUuMDUuOTguMTIsMi4zMS4yNyw0LjYzLjQzLDYuOTQuMTYsMi4zMS4zMyw0LjYyLjUyLDYuOTMuMDMuMzMuMDUuNjYuMDkuOTkuNTgsNy4wMiwxLjMsMTQuMDIsMi4xNiwyMC45Ni40OCwzLjkxLDEuMDEsNy44LDEuNTgsMTEuNjUuNzcsNS4yNCwxLjYxLDEwLjQzLDIuNTQsMTUuNTQsMi43Ni0xLjE5LDUuNTQtMi40Miw4LjMzLTMuNyw1LjQ5LTIuNTEsMTEuMDItNS4xOSwxNi41Ny04LjAyLDUuOTItMy4wMiwxMS44NS02LjIxLDE3Ljc3LTkuNTUsOS43Mi01LjQ4LDE5LjQtMTEuMzcsMjguODktMTcuNTcsMS45NC0xLjI3LDMuODgtMi41NSw1LjgtMy44NCwxLjkzLTEuMjksMy44NC0yLjYsNS43NS0zLjkyLjM1LS4yNS43MS0uNDksMS4wNi0uNzQsNy45Ny01LjUzLDE1Ljc3LTExLjI3LDIzLjMyLTE3LjE3LS4zNS0uMjEtLjcxLS40Mi0xLjA3LS42My03Ljg5LTQuNjctMTYuMDEtOS4xNy0yNC4yNi0xMy40Ni0xLjUtLjc4LTMuMDEtMS41Ni00LjUyLTIuMzItLjI5LS4xNS0uNTgtLjMtLjg4LS40NS0yLjA3LTEuMDUtNC4xNS0yLjA5LTYuMjMtMy4xMS0yLjA4LTEuMDItNC4xNy0yLjAzLTYuMjctMy4wMi0uMjktLjE0LS41OS0uMjgtLjg4LS40Mi05Ljk2LTQuNy0yMC4wNS05LjA4LTMwLjEyLTEzLjA3LTQuODgtMS45NC05Ljc2LTMuNzgtMTQuNjItNS41My4xMS0zLjUuMjUtNi45OC40NC0xMC40LjIxLTMuODMuNDctNy42MS43OC0xMS4zMi43Ny05LjMyLDEuODYtMTguMjcsMy4yNS0yNi43NywxLjM0LTguMjMsMi45Ny0xNi4wMyw0Ljg3LTIzLjMsNi4zMS0yNC4wOSwxNC42Ni0zNy43MywyMS41MS00Mi4zNCwxLjYyLTEuMDksMy4xNi0xLjY3LDQuNTYtMS43Nyw0Ljk1LS4zNCwxMi4zMiw1LjA4LDIwLjE5LDE3LjMyLDMuODQsNS45NSw3Ljc4LDEzLjUzLDExLjY0LDIyLjg0LjEyLjMuMjQuNi4zNi45LDEuMzUsMy4yOSwyLjY1LDYuNzEsMy45LDEwLjI0LDEuMjksMy42NCwyLjUzLDcuNCwzLjcyLDExLjI4LDIuNTMsOC4yMyw0LjgyLDE2Ljk2LDYuODUsMjYuMDgsOC40NS00LDE2Ljc2LTcuNTMsMjQuOC0xMC41OCw3LjgtMi45NSwxNS4zNy01LjQ0LDIyLjYyLTcuNDMsMjkuNjktOC4xNCw0Ny4xMi01LjYsNTEuMjQuNTIsNC4xMiw2LjEzLS4xMiwyMy4yMy0xOC44Nyw0Ny42NC00LjU4LDUuOTYtOS43NCwxMi4wMy0xNS40MywxOC4xNC0xMC4xNy03LjIzLTIxLjA2LTE0LjI2LTMyLjQtMjAuOTUtOS4zMy01LjUyLTE4Ljk3LTEwLjgtMjguNzgtMTUuNzgtLjI5LS4xNS0uNTgtLjMtLjg4LS40NS0yLjA3LTEuMDUtNC4xNS0yLjA5LTYuMjMtMy4xMS0yLjA4LTEuMDItNC4xNy0yLjAzLTYuMjctMy4wMi0uMjktLjE0LS41OS0uMjgtLjg4LS40Mi05Ljk2LTQuNy0yMC4wNS05LjA4LTMwLjEyLTEzLjA3LTguMzgtMy4zMy0xNi43NS02LjM5LTI1LjAzLTkuMTQtMS4yMSw3LjY5LTIuMTcsMTUuOC0yLjg2LDI0LjEzLS4wOC45NC0uMTUsMS44OS0uMjIsMi44NSw5Ljg3LDMuNDMsMTkuOTYsNy4zNSwzMC4xNCwxMS43MSw3LjgyLDMuMzUsMTUuNyw2Ljk2LDIzLjU3LDEwLjgyLDUuNSwyLjcsMTAuOTIsNS40NiwxNi4yMSw4LjNoMGMyLjI4LDEuMjEsNC41NCwyLjQ1LDYuNzgsMy42OSw2LjA4LDMuMzgsMTIuMDEsNi44MywxNy43NCwxMC4zNCwzLjYzLDIuMjIsNy4xOCw0LjQ3LDEwLjY1LDYuNzQsMy4yMSwyLjA5LDYuMzUsNC4yLDkuNDIsNi4zMy0yLjc0LDIuNTMtNS41Nyw1LjA1LTguNDcsNy41NS04LjA4LDcuMDItMTYuNzIsMTMuOTctMjUuODIsMjAuNzctNi44MSw1LjEtMTMuODgsMTAuMTEtMjEuMTYsMTUuMDEtNy4yOCw0Ljg5LTE0LjU5LDkuNTQtMjEuODksMTMuOTItOS43Myw1Ljg1LTE5LjQ0LDExLjIzLTI4Ljk5LDE2LjA2LTMuNDIsMS43My02LjgxLDMuNC0xMC4xOSw0Ljk5LTguNDUsMy45OS0xNi43NSw3LjUzLTI0LjgsMTAuNTgtNy44LDIuOTUtMTUuMzcsNS40NC0yMi42MSw3LjQzLTI5LjY4LDguMTQtNDcuMTMsNS42LTUxLjI0LS41My00LjExLTYuMTIuMTItMjMuMjMsMTguODctNDcuNjQsNC41OC01Ljk2LDkuNzQtMTIuMDMsMTUuNDItMTguMTQsMS41OC0xLjcsMy4yMS0zLjQsNC44Ni01LjEuNjUtLjY2LDEuMy0xLjMzLDEuOTYtMS45OS41NS0uNTUsMS4xLTEuMTEsMS42NS0xLjY2LjUxLS41LDEuMDEtMS4wMSwxLjUzLTEuNTEuNy0uNjksMS40LTEuMzcsMi4xMS0yLjA2LDEuNDItMS4zNywyLjg2LTIuNzUsNC4zMy00LjEyLjktLjg0LDEuODEtMS42OCwyLjcyLTIuNTItMS4wMi0uNzEtMi4wNC0xLjQyLTMuMDQtMi4xMy0uOTUtLjY4LTEuOS0xLjM2LTIuODQtMi4wMy0uODYtLjYyLTEuNzEtMS4yNS0yLjU2LTEuODctLjY1LS40OC0xLjI5LS45NS0xLjkzLTEuNDMtLjQ4LS4zNi0uOTctLjcyLTEuNDQtMS4wOC0uNS0uMzctLjk5LS43NC0xLjQ4LTEuMTItLjUxLS4zOS0xLjAyLS43OC0xLjUyLTEuMTctLjA2LS4wNC0uMTEtLjA4LS4xNi0uMTItLjc0LS41Ny0xLjQ3LTEuMTMtMi4xOS0xLjcxLTEuNS0xLjE4LTIuOTctMi4zNi00LjQxLTMuNTQtNi40Ni01LjI4LTEyLjQtMTAuNTgtMTcuNzQtMTUuODctMjEuODktMjEuNjQtMjguNDEtMzguMDEtMjUuMTctNDQuNjQsMy4yNS02LjYzLDIwLjE4LTExLjUxLDUwLjctNy40OCwzLjg0LjUxLDcuNzcsMS4xMywxMS43OSwxLjg4Ljg3LTkuMDEsMi4wMy0xNy43NywzLjQzLTI2LjAzLjAyLS4xMi4wNC0uMjUuMDYtLjM3LTMyLjgtNS45NS02MC44My00LjgzLTc3LjU0LDYuNC01LjMyLDMuNTgtOS40OSw4LjE5LTEyLjMsMTMuOTItMTIuNjMsMjUuNzksOS42OSw1OS40NSw0Ny45Nyw5MS4xNC0zMy42MiwzNi41OS01MS4xNyw3Mi45OC0zNS4xNSw5Ni44MSwxNi4wMiwyMy44NCw1Ni4zNCwyMS4zNCwxMDIuOTIsNC4wMyw4LjA2LTIuOTksMTYuMzEtNi40MywyNC42NS0xMC4yNSwxMS4zNS01LjIsMjIuODgtMTEuMTEsMzQuMzQtMTcuNTgsOS43Mi01LjQ4LDE5LjQtMTEuMzcsMjguODktMTcuNTcsMS45NC0xLjI3LDMuODgtMi41NSw1LjgtMy44NCwxLjkzLTEuMjksMy44NC0yLjYsNS43NS0zLjkyLDkuMzMtNi40NSwxOC40My0xMy4xOCwyNy4xOC0yMC4xMSwxMC4zMi04LjE3LDIwLjE1LTE2LjYxLDI5LjI1LTI1LjE2LDYuNDYsNS4yOCwxMi40LDEwLjU4LDE3Ljc0LDE1Ljg3LDIxLjg5LDIxLjY0LDI4LjQxLDM4LjAxLDI1LjE2LDQ0LjY0LTMuMjUsNi42Mi0yMC4xOCwxMS41MS01MC43LDcuNDgtMy44My0uNS03Ljc2LTEuMTQtMTEuNzgtMS44OC0zLjgtLjcxLTcuNjktMS41MS0xMS42My0yLjQxLS45MS0uMjEtMS44Mi0uNDItMi43NC0uNjQtLjE0LS4wMy0uMjktLjA2LS40Mi0uMS0uNzgtLjE5LTEuNTYtLjM4LTIuMzQtLjU4LS44Mi0uMi0xLjY0LS40MS0yLjQ2LS42Mi0xLjA3LS4yOC0yLjE1LS41Ni0zLjIyLS44NS0uOS0uMjQtMS44MS0uNDktMi43Mi0uNzQtLjY5LS4xOS0xLjM3LS4zOC0yLjA1LS41OC0zLjMyLS45NC02LjY4LTEuOTQtMTAuMDYtMy0uNzgsOS4zMi0xLjg2LDE4LjI3LTMuMjUsMjYuNzctMS4zNCw4LjIzLTIuOTcsMTYuMDMtNC44NywyMy4zLTcuOCwyOS43OC0xOC43MSw0My42MS0yNi4wNyw0NC4xMS03LjM2LjUtMjAuMDYtMTEuNzItMzEuODItNDAuMTctMS40OC0zLjU3LTIuOS03LjI5LTQuMjctMTEuMTUtOC4yNiwzLjc2LTE2LjQyLDcuMTMtMjQuMjYsMTAuMDQtLjEyLjA0LS4yNC4wOS0uMzUuMTMsMTQuODQsNDEuMzgsMzYuMTgsNjkuNDUsNjIuNTIsNjcuNjUsNi4zNy0uNDQsMTIuMjEtMi41NiwxNy41My02LjE0LDE4LjY0LTEyLjUyLDMwLjk2LTQyLjg3LDM3LjQxLTgwLjk4LDMuOTIuODcsNy43OCwxLjY2LDExLjU4LDIuMzQsMzIuOCw1Ljk1LDYwLjgzLDQuODMsNzcuNTQtNi40LDUuMzMtMy41OCw5LjUtOC4xOCwxMi4zMS0xMy45MSwxMi42My0yNS43OS05LjY5LTU5LjQ1LTQ3Ljk3LTkxLjE0Wk05NzAuMjIsNTc1LjA3YzcuMzQsMy4xNCwxNC43Myw2LjUyLDIyLjEyLDEwLjEyLTUuNTgsMy42Ni0xMS4xNyw3LjE3LTE2Ljc2LDEwLjUxLTYuNTIsMy45Mi0xMy4wMiw3LjYyLTE5LjQ4LDExLjA5LS42Mi01Ljk4LTEuMTUtMTIuMDQtMS41Ni0xOC4xNS0uNDctNi44NS0uNzktMTMuNjQtLjk4LTIwLjM0LDUuNTEsMi4xMiwxMS4wNyw0LjM4LDE2LjY2LDYuNzdaIiBmaWxsPSJjdXJyZW50Q29sb3IiLz4KPC9zdmc+Cg==",
  bin: "openscience",
  dir: "~/.config/openscience",
  config: "~/.config/openscience/openscience.jsonc",
  format: "json",
  model: "model",
  prefix: "magpie/",
  merge: ["provider.magpie.models"],
  // Magpie Library (Instructions, MCP servers, Skills) writes to OpenScience's
  // own global locations. OpenScience reads MCP servers from the same JSONC
  // file, in the OpenCode-compatible "mcp.<name>" local/remote schema, so
  // Magpie uses that format and only owns its own entries; comments, other
  // keys and the user's MCP servers stay. Skills go to the config-dir "skills"
  // root OpenScience scans natively (stable even when its data dir is moved),
  // while its personal, installed, project and configured skill roots keep
  // their own precedence.
  library: {
    instructions: "~/.config/openscience/AGENTS.md",
    mcp: "~/.config/openscience/openscience.jsonc",
    mcpFormat: "opencode",
    skills: "~/.config/openscience/skills",
  },
  effort: true,
  ua: ["openscience"],
  website: "https://github.com/synthetic-sciences/OpenScience",
  description: "OpenScience is a scientific research CLI agent. Magpie manages its models and reasoning effort through the local gateway, edits advanced settings in openscience.jsonc, and syncs Library instructions, MCP servers and skills while keeping OpenScience's own configuration intact.",
  descriptions: {
    zh: "OpenScience \u662f\u9762\u5411\u79d1\u7814\u7684 Agent CLI\u3002Magpie \u53ef\u901a\u8fc7\u672c\u5730\u7f51\u5173\u7ba1\u7406\u5176\u6a21\u578b\u4e0e\u63a8\u7406\u5f3a\u5ea6\u3001\u7f16\u8f91 openscience.jsonc \u4e2d\u7684\u9ad8\u7ea7\u8bbe\u7f6e\uff0c\u5e76\u7531 Library \u540c\u6b65\u5171\u4eab\u6307\u4ee4\u3001MCP \u670d\u52a1\u5668\u548c\u6280\u80fd\uff0c\u540c\u65f6\u4fdd\u7559 OpenScience \u81ea\u8eab\u7684\u914d\u7f6e\u3002",
  },
  notice: "OpenScience reads its config when a session starts: start a new session or restart OpenScience to use a new model, MCP server, instruction or skill.",
  settings: [
    {
      key: "default_agent",
      label: "Default agent",
      labels: { zh: "默认 Agent" },
      hint: "Primary agent a new session starts with (for example research, plan or build). Empty uses OpenScience's own default.",
      hints: { zh: "新会话默认使用的主 Agent（例如 research、plan 或 build）。留空则使用 OpenScience 自己的默认值。" },
      type: "text",
      default: "",
      advanced: true,
      path: "default_agent",
    },
    {
      key: "small_model",
      label: "Small model",
      labels: { zh: "小型模型" },
      hint: "Model for titles and other small tasks, as provider/model (for example magpie/deepseek/deepseek-chat). Empty lets OpenScience choose.",
      hints: { zh: "用于标题生成等小任务的模型，格式为 provider/model（例如 magpie/deepseek/deepseek-chat）。留空由 OpenScience 自行选择。" },
      type: "text",
      default: "",
      advanced: true,
      path: "small_model",
    },
    {
      key: "compaction.auto",
      label: "Auto compaction",
      labels: { zh: "自动压缩上下文" },
      hint: "Compact the conversation automatically when the context window is full.",
      hints: { zh: "上下文窗口用满时自动压缩对话。" },
      type: "toggle",
      default: true,
      path: "compaction.auto",
    },
    {
      key: "compaction.prune",
      label: "Prune old tool outputs",
      labels: { zh: "裁剪旧工具输出" },
      hint: "Drop old tool outputs from what the model re-reads.",
      hints: { zh: "从模型后续读取的内容中移除旧的工具输出。" },
      type: "toggle",
      default: true,
      path: "compaction.prune",
    },
    {
      key: "compaction.pruneinputs",
      label: "Prune tool inputs",
      labels: { zh: "裁剪工具输入" },
      hint: "Experimental: when a tool call is pruned, also shorten its long string arguments to a preview.",
      hints: { zh: "实验性：裁剪工具调用时，也把其较长的字符串参数缩短为预览。" },
      type: "toggle",
      default: false,
      advanced: true,
      path: "compaction.pruneInputs",
    },
    {
      key: "harness.review",
      label: "Deliverable review",
      labels: { zh: "交付物复核" },
      hint: "For a written report, one fresh-context read of the request against the report before the turn ends.",
      hints: { zh: "撰写报告时，在回合结束前用全新上下文对照请求复核报告一次。" },
      type: "toggle",
      default: true,
      advanced: true,
      path: "harness.review",
    },
    {
      key: "harness.cost",
      label: "Spend visibility",
      labels: { zh: "费用可见性" },
      hint: "Show spend beside the time budget and inject a wrap-up reminder when over budget.",
      hints: { zh: "在时间预算旁显示花费，并在超出预算时提醒收尾。" },
      type: "toggle",
      default: true,
      advanced: true,
      path: "harness.cost",
    },
    {
      key: "harness.unattended",
      label: "Unattended follow-through",
      labels: { zh: "无人值守继续" },
      hint: "Under autonomous autonomy, proceed on the supplied inputs instead of stopping to ask for confirmation.",
      hints: { zh: "在自主模式下，遇到需要补充或确认的情况时按已有输入继续，而不是停下询问。" },
      type: "toggle",
      default: true,
      advanced: true,
      path: "harness.unattended",
    },
    {
      key: "experimental.plan_mode",
      label: "Plan mode",
      labels: { zh: "规划模式" },
      hint: "Replace TodoWrite with PlanWrite and show the plan panel in the sidebar.",
      hints: { zh: "用 PlanWrite 取代 TodoWrite，并在侧栏显示规划面板。" },
      type: "toggle",
      default: false,
      advanced: true,
      path: "experimental.plan_mode",
    },
    {
      key: "experimental.batch_tool",
      label: "Batch tool",
      labels: { zh: "批量工具" },
      hint: "Enable the batch tool.",
      hints: { zh: "启用批量工具。" },
      type: "toggle",
      default: false,
      advanced: true,
      path: "experimental.batch_tool",
    },
    {
      key: "experimental.continue_loop_on_deny",
      label: "Continue after a denied tool",
      labels: { zh: "工具被拒后继续" },
      hint: "Keep the agent loop going when a tool call is denied.",
      hints: { zh: "工具调用被拒绝时继续 Agent 循环。" },
      type: "toggle",
      default: false,
      advanced: true,
      path: "experimental.continue_loop_on_deny",
    },
  ],
};

const PROVIDER = "magpie";
const PREFIX = "magpie/";
const EFFORT_ORDER = ["none", "minimal", "low", "medium", "high", "xhigh", "max", "ultra"];

function effortsOf(model) {
  const raw = Array.isArray(model && model.efforts) ? model.efforts : [];
  const seen = new Set();
  const out = [];
  for (const value of raw) {
    if (typeof value !== "string") continue;
    const v = value.trim();
    if (!v || seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out.sort((a, b) => {
    const ia = EFFORT_ORDER.indexOf(a);
    const ib = EFFORT_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

function positive(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

// One model in OpenScience's config provider schema (ModelsDev.Model.partial).
function modelEntry(model) {
  const id = String(model.id);
  const entry = {
    name: typeof model.name === "string" && model.name.trim() ? model.name.trim() : id,
    tool_call: true,
    temperature: true,
    attachment: !!model.images,
    reasoning: false,
    cost: { input: 0, output: 0 },
  };
  const context = positive(model.context);
  const output = positive(model.output);
  if (context > 0) {
    // Both numbers are required inside "limit"; a missing output limit is 0.
    entry.limit = { context, output: output > 0 ? Math.min(output, context) : 0 };
  }
  if (model.images) entry.modalities = { input: ["text", "image"], output: ["text"] };
  const efforts = effortsOf(model);
  if (efforts.length > 0) {
    entry.reasoning = true;
    // OpenScience turns an "effort" reasoning option into per-model variants
    // (reasoningEffort), so each Magpie effort level is offered in its picker.
    entry.reasoning_options = [{ type: "effort", values: efforts }];
  }
  return entry;
}

// Keys Magpie writes into OpenScience's config. "provider.magpie.models" is
// listed in agent.merge, so each model entry joins the user's own members and
// only Magpie's members are removed on disconnect.
export function connect({ gateway, model, models } = {}) {
  const list = Array.isArray(models) ? models.slice() : [];
  const catalog = {};
  for (const m of list) {
    if (!m || typeof m.id !== "string" || !m.id) continue;
    catalog[m.id] = modelEntry(m);
  }
  // Keep the picked model selectable even if the catalog call did not list it.
  if (model && typeof model.id === "string" && model.id && !catalog[model.id]) {
    catalog[model.id] = modelEntry(model);
  }
  const v1 = typeof gateway?.v1 === "string" ? gateway.v1 : "";
  const key = typeof gateway?.key === "string" ? gateway.key : "";
  return {
    provider: {
      [PROVIDER]: {
        name: "Magpie",
        npm: "@ai-sdk/openai-compatible",
        api: v1,
        options: { baseURL: v1, apiKey: key },
        models: catalog,
      },
    },
  };
}

// OpenScience's own models (the providers the user configured in
// openscience.jsonc), so they stay pickable in Magpie's Agents page. The
// Magpie provider is excluded: those models are Magpie's.
export function own({ config } = {}) {
  if (!config || typeof config !== "object") return [];
  const providers = config.provider;
  if (!providers || typeof providers !== "object") return [];
  const out = [];
  for (const [providerID, provider] of Object.entries(providers)) {
    if (providerID === PROVIDER) continue;
    if (!provider || typeof provider !== "object") continue;
    const models = provider.models;
    if (!models || typeof models !== "object") continue;
    const direct = typeof provider.name === "string" && provider.name.trim() ? provider.name.trim() : providerID;
    for (const [modelID, model] of Object.entries(models)) {
      if (!modelID) continue;
      const name = model && typeof model === "object" && typeof model.name === "string" && model.name.trim()
        ? model.name.trim()
        : modelID;
      out.push({ value: `${providerID}/${modelID}`, model: name, direct });
    }
  }
  return out;
}

export const _internal = { modelEntry, effortsOf, PREFIX };
