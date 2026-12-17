# Cross-agent adapters

Skill Radar is built as a host-agnostic core (`src/core.ts`) plus thin adapters:

- **CLI** (`src/cli.ts` → `lib/cli.js` and the self-contained `skills/skill-radar/skill-radar.mjs`)
- **DSH plugin** (`src/index.ts` + `src/client.tsx` → `lib/index.js` + `lib/client.js`)
- **VS Code extension** (`adapters/vscode/` → `adapters/vscode/dist/extension.js` and `.vsix` when packaged)
- **Claude Code plugin** (`.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `commands/skill-radar.md`)
- **Codex skill** (`skills/skill-radar/`, self-contained with `skill-radar.mjs`)

## Matrix

| Host | Package / entry | How it reads skills | Status |
|---|---|---|---|
| DeepSeek Harness (DSH) | `dsh-skill-radar` npm/git bundle + plugin index | Live `ctx.skills` catalog + user/project directories | Published v0.2.0; verified on DSH 0.2.2-rc.5 (82 skills in local CLI scan, 2026-12-17) |
| Claude Code | `.claude-plugin/` + `skills/` + `commands/` | Bundled `skill-radar.mjs` CLI or `recommend_skills` if present | `claude plugin validate .` passed (2026-12-17); `skill-radar.mjs --version` 0.2.0 |
| OpenAI Codex | `skills/skill-radar/` folder | Bundled `skill-radar.mjs` CLI + local skill directories | Installed to `~/.codex/skills/skill-radar`; CLI 0.2.0 + fixture recommend verified (2026-12-17) |
| Cline / Roo Code / Kilo Code | `adapters/vscode/` `.vsix` | Webview scanning user + workspace skill directories | VSIX 0.2.0 installed in VS Code (`js-science-engineer.skill-radar@0.2.0`); activation tested with mock host and headless Edge |
| Cursor / Windsurf | `adapters/vscode/` `.vsix` | Same VS Code webview, project + global skill directories | Same package; needs host-specific smoke test |
| GitHub Copilot (VS Code) | `adapters/vscode/` `.vsix` | Same VS Code webview | Same package; JetBrains needs separate adapter later |
| OpenCode / Goose / Aider / Continue / Gemini CLI | `lib/cli.js` or `skills/skill-radar/skill-radar.mjs` | `--project` directories and global skill paths | CLI ready; host command wiring later |
| Trae / Qoder / Kiro / Antigravity / Zed | Planned CLI or host extension | Host API must be confirmed | Planned |
| Coze / Dify / n8n / LangChain | Different paradigm | Workflow/tool recommendation instead of `SKILL.md` | Later, separate product |

## Install

### DeepSeek Harness

Enable **Custom plugin indexes** under **Plugins → Experimental plugins**, then add:

```text
https://js-science-engineer.github.io/dsh-skill-radar/index.json
```

Or install from GitHub:

```bash
dsh plugin --profile web add "git+https://github.com/js-science-engineer/dsh-skill-radar.git"
```

Or download the packaged tarball: [dsh-skill-radar-0.2.0.tgz](https://js-science-engineer.github.io/dsh-skill-radar/downloads/dsh-skill-radar-0.2.0.tgz) and run `dsh plugin --profile web add ./dsh-skill-radar-0.2.0.tgz`.

### Claude Code

From GitHub as a Claude Code plugin marketplace:

```text
/plugin marketplace add js-science-engineer/dsh-skill-radar
/plugin install skill-radar@dsh-skill-radar
```

For local development:

```bash
claude --plugin-dir /path/to/dsh-skill-radar
```

The plugin contributes the `skill-radar` skill and the `/skill-radar` command. If the host has no `recommend_skills` tool, the skill invokes the bundled `skills/skill-radar/skill-radar.mjs`.

### Codex

Copy the self-contained skill folder into a verified Codex skill directory:

```bash
mkdir -p ~/.codex/skills
cp -R skills/skill-radar ~/.codex/skills/skill-radar
```

PowerShell:

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.codex\skills" | Out-Null
Copy-Item -Recurse -Force ".\skills\skill-radar" "$env:USERPROFILE\.codex\skills\skill-radar"
```

The same folder also works under `~/.agents/skills/skill-radar`. Restart or reload the Codex session after copying. The skill asks the agent to run `node "$HOME/.codex/skills/skill-radar/skill-radar.mjs" recommend "<goal>" --json --limit 12`.

### VS Code family (Cline, Roo Code, Kilo Code, Cursor, Windsurf, Copilot)

Download the packaged extension: [skill-radar-0.2.0.vsix](https://js-science-engineer.github.io/dsh-skill-radar/downloads/skill-radar-0.2.0.vsix). In the host, open **Extensions → `...` → Install from VSIX** and choose the file.

Or build the extension:

```bash
npm run build
```

Then in VS Code-family hosts, use **Extensions → Install from VSIX** with the packaged `adapters/vscode/*.vsix`.

To package locally:

```bash
cd adapters/vscode
npx @vscode/vsce package --no-dependencies
```

The extension contributes an Activity Bar container **Skill Radar** and a sidebar view **技能雷达** with:

- skill library, search, category filters, colored badges and source tags
- click-to-copy wake-up prompt
- node map tab with task input, primary/backup skills, stage checklist, copy node, copy prompt and copy checklist
- `skillRadar.extraSkillDirs` setting for host-specific skill directories (`key=path` supported)

For local debugging, open `adapters/vscode` in VS Code and press `F5`.

### Generic CLI

No installation is required from a checkout:

```bash
node skills/skill-radar/skill-radar.mjs list
node skills/skill-radar/skill-radar.mjs recommend "写一篇 Nature 论文" --prompt
node skills/skill-radar/skill-radar.mjs copy grill-me
```

Or use the package bin after installation: `skill-radar <command>`.

Useful CLI options:

- `--project <dir>`: include project-level skill directories (`.claude/skills`, `.codex/skills`, `.cursor/skills`, `.opencode/skills`, etc.)
- `--skill-dir key=dir`: add any host-specific skill directory
- `--only-skill-dirs`: ignore built-in directories and use only `--skill-dir` entries
- `--json`: machine-readable output for agents
- `--save` / `--map <file>`: save a project map under `.skill-radar/map.json` or a chosen file

The CLI requires Node.js 22.19+ (or 24+).

## Notes

- The core is pure TypeScript/JavaScript with no native dependencies and works on Windows, macOS and Linux from one package.
- Android and iOS are not separate builds of this plugin. They need a mobile host that exposes a skill/plugin API and a separate mobile UI.
- Model-agnostic: scanning, classification, BM25 retrieval and stage templates all run locally and never call an LLM API, so switching the host model requires no rebuild or code change.
- Verified on 2026-12-17 (Windows 11, Node v24.14.0, DSH 0.2.2-rc.5, Claude Code 2.1.346, Codex with Deepseek-v4.1-flash-1214): `npm test` 11/11 passed, `claude plugin validate .` passed, Codex skill installed at `~/.codex/skills/skill-radar`, VS Code VSIX 0.2.0 installed and listed.
- Next hosts: OpenCode/Goose command registration, then VS Code Marketplace listing and Cursor/Windsurf host smoke tests.
