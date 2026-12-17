# Shiplogue for Codex

Write and save a daily stand-up using local activity and the model in your Codex
session. No model API key is needed. This skills-only package contains no MCP
server or hooks.

## Install

```sh
codex plugin marketplace add Phenzic/shiplogue
codex plugin add shiplogue@shiplogue
```

Start a new Codex session and ask for a Shiplogue stand-up. The skill runs the
versioned Shiplogue CLI using `npx`; Node.js 20+ and npm are required. Agent
version 0.3.4 must be published on npm before this package can run.

## Optional session capture

Git, file and configured GitHub activity work without hooks. To capture Codex
prompts and supported tool events as well, install the agent separately:

```sh
npm install -g @phenzic/shiplogue-agent@0.3.4
shiplogue hooks install --agent codex
```

Review and trust the hooks in Codex's `/hooks` interface. To remove them, run
`shiplogue hooks uninstall --agent codex`. Usage statistics are included only
when provided by the host. Hooks store activity locally; see the
[privacy policy](https://shiplogue.dev/privacy). Cloud sync is optional and
requires a separately configured Shiplogue project key.
