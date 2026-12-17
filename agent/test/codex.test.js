const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "../..");
const plugin = path.join(root, "plugins/shiplogue-codex");

test("Codex package is skills-only and marketplace points to it", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(plugin, "plugin.json")));
  const market = JSON.parse(fs.readFileSync(path.join(root, ".agents/plugins/marketplace.json")));
  assert.equal(manifest.name, "shiplogue");
  assert.equal(manifest.version, "0.3.4");
  assert.equal(market.plugins[0].source.path, "./plugins/shiplogue-codex");
  for (const name of ["hooks", "mcp.json", ".mcp.json"]) assert.equal(fs.existsSync(path.join(plugin, name)), false);
  assert.ok(fs.existsSync(path.join(plugin, "assets/logo.png")));
  const skill = fs.readFileSync(path.join(plugin, "skills/shiplogue-daily/SKILL.md"), "utf8");
  assert.match(skill, /activity --json --repo/);
  assert.match(skill, /save --file/);
  assert.doesNotMatch(skill, /get_activity|save_standup/);
});

test("Codex installs the local marketplace in an isolated profile", (t) => {
  if (spawnSync("codex", ["--version"]).error) return t.skip("Codex CLI not installed");
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "shiplogue-codex-"));
  try {
    const env = { ...process.env, CODEX_HOME: home };
    for (const args of [["plugin", "marketplace", "add", root], ["plugin", "add", "shiplogue@shiplogue"]]) {
      const result = spawnSync("codex", args, { env, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
    }
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
});
