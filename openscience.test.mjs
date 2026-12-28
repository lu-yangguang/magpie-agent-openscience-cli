import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { agent, connect, own } from "./openscience.agent.js";

const KEY = /^[a-z0-9][a-z0-9._-]*$/;

test("descriptor names the OpenScience CLI and its global config", () => {
  assert.equal(agent.id, "openscience");
  assert.equal(agent.bin, "openscience");
  assert.equal(agent.config, "~/.config/openscience/openscience.jsonc");
  assert.equal(agent.format, "json");
  assert.equal(agent.model, "model");
  assert.equal(agent.prefix, "magpie/");
  assert.deepEqual(agent.merge, ["provider.magpie.models"]);
  assert.ok(agent.dir.startsWith("~"));
  assert.ok(agent.notice.length > 0);
  assert.ok(agent.icon.startsWith("data:image/svg+xml;base64,"));
});

test("declares OpenScience's native Library targets for Magpie", () => {
  assert.deepEqual(agent.library, {
    instructions: "~/.config/openscience/AGENTS.md",
    mcp: "~/.config/openscience/openscience.jsonc",
    mcpFormat: "opencode",
    skills: "~/.config/openscience/skills",
  });
  // Magpie's opencode MCP format writes the same mcp.<name> local/remote
  // entries OpenScience reads, into the config file Magpie already manages.
  assert.equal(agent.library.mcp, agent.config);
  assert.equal(agent.library.mcpFormat, "opencode");
  for (const key of ["instructions", "mcp", "skills"]) {
    assert.ok(agent.library[key].startsWith(agent.dir + "/"), key);
  }
  assert.match(agent.description, /Library/);
  assert.match(agent.description, /MCP servers/);
  assert.match(agent.description, /skills/);
  assert.match(agent.descriptions.zh, /Library/);
  assert.match(agent.descriptions.zh, /MCP/);
  assert.match(agent.descriptions.zh, /技能/);
  assert.match(agent.notice, /MCP/);
});

test("settings fit Magpie's contract", () => {
  const settings = agent.settings;
  assert.ok(Array.isArray(settings));
  assert.ok(settings.length <= 24);
  const keys = new Set();
  const paths = [];
  for (const s of settings) {
    assert.match(s.key, KEY, s.key);
    assert.ok(!["model", "provider", "effort", "subagent"].includes(s.key), s.key);
    assert.ok(!keys.has(s.key), `duplicate ${s.key}`);
    keys.add(s.key);
    assert.ok(typeof s.label === "string" && s.label.length > 0, s.key);
    assert.ok(s.labels && typeof s.labels.zh === "string" && s.labels.zh.length > 0, s.key);
    assert.ok(["toggle", "choice", "text"].includes(s.type), s.key);
    const path = s.path ?? s.key;
    assert.match(path, /^[A-Za-z0-9_.-]+$/);
    assert.notEqual(path, agent.model);
    assert.ok(!path.startsWith("provider.magpie"), `${s.key} overlaps the merge key`);
    assert.ok(!paths.some((p) => p === path || p.startsWith(path + ".") || path.startsWith(p + ".")), s.key);
    paths.push(path);
    if (s.type === "toggle") {
      assert.equal(typeof s.default, "boolean", s.key);
      assert.equal(s.options, undefined, s.key);
    } else if (s.type === "choice") {
      assert.ok(Array.isArray(s.options) && s.options.length >= 2 && s.options.length <= 24, s.key);
      const values = s.options.map((o) => o.value);
      assert.equal(new Set(values).size, values.length, s.key);
      assert.ok(values.every((v) => typeof v === "string" && v.length > 0), s.key);
      assert.ok(values.includes(s.default), s.key);
    } else {
      assert.equal(typeof s.default, "string", s.key);
      assert.ok(!s.default.includes("\n"), s.key);
    }
  }
});

test("connect builds an OpenScience openai-compatible provider from the Magpie catalog", () => {
  const gateway = { url: "http://127.0.0.1:3425", v1: "http://127.0.0.1:3425/v1", key: "magpie-secret" };
  const models = [
    { id: "auto/deepseek-flash", name: "DeepSeek V4.1 Flash", context: 131072, output: 65536, images: false, efforts: ["none", "low", "medium", "high", "max"] },
    { id: "deepseek/deepseek-chat", name: "DeepSeek Chat", context: 65536, output: 8192, images: true, efforts: [] },
    { id: "openrouter/anthropic/claude-x", name: "", context: 0, output: 0, images: false, efforts: ["high", "high", "low", null] },
  ];
  const out = connect({ gateway, model: models[0], models });
  const p = out.provider.magpie;
  assert.equal(p.npm, "@ai-sdk/openai-compatible");
  assert.equal(p.api, gateway.v1);
  assert.deepEqual(p.options, { baseURL: gateway.v1, apiKey: gateway.key });
  assert.deepEqual(Object.keys(p.models), [
    "auto/deepseek-flash",
    "deepseek/deepseek-chat",
    "openrouter/anthropic/claude-x",
  ]);
  // model id contains slashes: only the first slash separates provider from model
  assert.equal(agent.prefix + models[0].id, "magpie/auto/deepseek-flash");
  const [providerID, ...rest] = (agent.prefix + models[0].id).split("/");
  assert.equal(providerID, "magpie");
  assert.equal(rest.join("/"), "auto/deepseek-flash");

  const flash = p.models["auto/deepseek-flash"];
  assert.equal(flash.name, "DeepSeek V4.1 Flash");
  assert.equal(flash.tool_call, true);
  assert.equal(flash.reasoning, true);
  assert.deepEqual(flash.reasoning_options, [{ type: "effort", values: ["none", "low", "medium", "high", "max"] }]);
  assert.deepEqual(flash.limit, { context: 131072, output: 65536 });
  assert.equal(flash.attachment, false);
  assert.equal(flash.modalities, undefined);

  const chat = p.models["deepseek/deepseek-chat"];
  assert.equal(chat.reasoning, false);
  assert.equal(chat.reasoning_options, undefined);
  assert.equal(chat.attachment, true);
  assert.deepEqual(chat.modalities, { input: ["text", "image"], output: ["text"] });

  const claude = p.models["openrouter/anthropic/claude-x"];
  assert.equal(claude.name, "openrouter/anthropic/claude-x");
  assert.equal(claude.limit, undefined);
  assert.deepEqual(claude.reasoning_options, [{ type: "effort", values: ["low", "high"] }]);
});

test("connect keeps a picked model missing from the catalog and survives empty input", () => {
  const picked = { id: "solo/model", name: "Solo", context: 100, output: 500, images: false, efforts: [] };
  const out = connect({ gateway: { v1: "http://127.0.0.1:1/v1", key: "k" }, model: picked, models: [] });
  assert.ok(out.provider.magpie.models["solo/model"]);
  // an output limit larger than the context is clamped, never 0 when known
  assert.deepEqual(out.provider.magpie.models["solo/model"].limit, { context: 100, output: 100 });

  const empty = connect({});
  assert.deepEqual(empty.provider.magpie.models, {});
  assert.equal(empty.provider.magpie.options.baseURL, "");
  assert.equal(empty.provider.magpie.options.apiKey, "");
});

test("own lists OpenScience's configured models without the Magpie provider", () => {
  const config = {
    provider: {
      magpie: { name: "Magpie", models: { "auto/x": { name: "X" } } },
      "local-3425": {
        name: "Local (127.0.0.1:3425)",
        models: {
          "api/deepseek-v4.1-flash": { name: "DeepSeek V4.1 Flash" },
          "api/gpt-6-sol": {},
        },
      },
      openrouter: { models: { "anthropic/claude-x": { name: "Claude X" } } },
    },
    model: "magpie/auto/deepseek-flash",
  };
  assert.deepEqual(own({ config }), [
    { value: "local-3425/api/deepseek-v4.1-flash", model: "DeepSeek V4.1 Flash", direct: "Local (127.0.0.1:3425)" },
    { value: "local-3425/api/gpt-6-sol", model: "api/gpt-6-sol", direct: "Local (127.0.0.1:3425)" },
    { value: "openrouter/anthropic/claude-x", model: "Claude X", direct: "openrouter" },
  ]);
  assert.deepEqual(own({}), []);
  assert.deepEqual(own({ config: { provider: null } }), []);
});

test("uses OpenScience's official transparent atom icon, theme-adaptive in Magpie", () => {
  const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
  assert.equal(agent.icon, pkg.magpie.icon);
  const svg = Buffer.from(agent.icon.slice("data:image/svg+xml;base64,".length), "base64").toString("utf8");
  // Official OpenScience mark: one path, no background shape, padded square viewBox.
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="780 365\.5 440 440">/);
  assert.equal((svg.match(/<path\b/g) || []).length, 1);
  assert.ok(svg.includes("fill=\"currentColor\""));
  assert.ok(svg.length > 4000, "expected the official atom path");
  // Transparent background: no rect/circle/image backdrop that would show as a tile.
  assert.ok(!/<(rect|circle|image)\b/.test(svg));
  // Two tones by scheme: near-black ink in light mode, near-white in dark mode.
  assert.ok(svg.includes("fill: #17191c"));
  assert.ok(svg.includes("@media (prefers-color-scheme: dark)"));
  assert.ok(svg.includes("fill: #f3f5f7"));
});
