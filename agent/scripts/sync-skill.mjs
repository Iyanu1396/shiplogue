// Generate the Claude Code skill from the same core prompt used by the
// extension and the MCP prompt. Run after `npm run build`.
//
//   npm run sync:skill
//   npm run check:skill   # CI/release gate: fails if the file is stale
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const skills = [
  { name: "daily", path: join(here, "..", "..", "plugins", "shiplogue", "skills", "daily", "SKILL.md") },
  { name: "shiplogue-daily", path: join(here, "..", "..", "plugins", "shiplogue-antigravity", "skills", "shiplogue-daily", "SKILL.md") },
  {
    name: "shiplogue-daily",
    path: join(here, "..", "..", "plugins", "shiplogue-cursor", "skills", "shiplogue-daily", "SKILL.md"),
    extra: `
## Cursor panel

After save_standup, call open_shiplogue_panel so the user can review the draft,
set the Shiplogue Cloud key, and sync.
`,
  },
];
const { buildInstructions } = require("../dist/extension/src/core/prompt.js");

const frontmatter = (name) => `---
name: ${name}
description: Write the user's daily Shiplogue stand-up from local agent activity, using this model. No model API key is required.
---
`;

const body = `<!-- Generated from extension/src/core/prompt.ts. Run npm run sync:skill after changing the shared rules. -->

# Daily Shiplogue stand-up

Use the Shiplogue MCP tools to write today's stand-up **yourself**, with the
model and subscription already running this session. Do not ask for a BYOK key,
Ollama, or a hosted model.

${buildInstructions({ detail: "standard", tone: "neutral" })}

## Guardrails

- Never invent work, filenames, PR/issue numbers, or dates.
- Activity comes from the local store; do not read or print secrets.
- Cloud sync/posting requires a Shiplogue project key. If it is not configured,
  keep the draft local and say so. Do not ask for a model key.
`;

const contentFor = (name, extra = "") => `${frontmatter(name)}\n${body}${extra}`;
const codexPath = join(here, "..", "..", "plugins", "shiplogue-codex", "skills", "shiplogue-daily", "SKILL.md");
const codexContent = `${frontmatter("shiplogue-daily")}
<!-- Generated from extension/src/core/prompt.ts. Run npm run sync:skill after changing the shared rules. -->

# Daily Shiplogue stand-up

Use this session's model; no model API key is required. Run the CLI in the
repository being summarized:

1. Run \`npx -y @phenzic/shiplogue-agent@0.3.4 activity --json --repo .\`.
2. Write a stand-up using only that activity and save the Markdown to a private
   temporary file. Never invent work, files, dates, or completion claims.
3. Run \`npx -y @phenzic/shiplogue-agent@0.3.4 save --file <path> --repo .\`
   once. Show the saved draft and any quality suggestions. Remove the temporary
   file when finished. Do not rewrite and save again unless asked.
4. Only if the user requests Cloud sync, run
   \`npx -y @phenzic/shiplogue-agent@0.3.4 cloud sync --date YYYY-MM-DD\`
   with the saved draft's date. If Cloud is unconfigured, keep the draft local.
   Do not read or print configuration or secrets.

Optional Codex hooks can be installed separately for session capture; they are
not part of this plugin.

${buildInstructions({ detail: "standard", tone: "neutral" })
  .replace(/^Before writing: call get_activity.*\n/m, "")
  .replace(/^After writing: call save_standup.*\n/m, "")
  .replace(/^If save_standup returns.*\n/m, "")
  .replaceAll("returned by get_activity", "returned by the CLI")}
`;
const check = process.argv.includes("--check");
if (check) {
  if (readFileSync(codexPath, "utf8") !== codexContent) {
    console.error(`Skill is stale: ${codexPath}\nRun: npm run sync:skill`);
    process.exit(1);
  }
  for (const skill of skills) {
    try {
      const existing = readFileSync(skill.path, "utf8");
      if (existing !== contentFor(skill.name, skill.extra)) {
        console.error(`Skill is stale: ${skill.path}\nRun: npm run sync:skill`);
        process.exit(1);
      }
      console.log(`Skill is in sync: ${skill.path}`);
    } catch (error) {
      console.error(`Cannot read skill: ${skill.path}\n${error.message}`);
      process.exit(1);
    }
  }
} else {
  writeFileSync(codexPath, codexContent);
  for (const skill of skills) {
    writeFileSync(skill.path, contentFor(skill.name, skill.extra));
    console.log(`Wrote ${skill.path}`);
  }
}
