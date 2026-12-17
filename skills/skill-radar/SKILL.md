---
name: skill-radar
description: Map a multi-step project to installed agent skills with the recommend_skills tool or the bundled Skill Radar CLI. Use when starting a project, choosing which local skill to invoke, or reminding the user which skill fits each project stage.
---

# Skill Radar

Use Skill Radar at the start of a multi-step project when the useful installed skills are not obvious.

## Get the project map

In DSH, when the `recommend_skills` tool is available, call it with the user's complete goal and `limit: 12`.

In Claude Code, Codex, or another agent without that tool, run the bundled CLI. Use the first location that exists on this machine:

```bash
node "<path-to-this-skill>/skill-radar.mjs" recommend "<complete goal>" --json --limit 12
```

Common locations:

- Claude Code plugin: `node "$CLAUDE_PLUGIN_ROOT/skills/skill-radar/skill-radar.mjs" recommend "<complete goal>" --json --limit 12`
- Codex installed skill: `node "$HOME/.codex/skills/skill-radar/skill-radar.mjs" recommend "<complete goal>" --json --limit 12`
- Codex on Windows PowerShell: `node "$env:USERPROFILE\.codex\skills\skill-radar\skill-radar.mjs" recommend "<complete goal>" --json --limit 12`
- If the package is installed on PATH: `skill-radar recommend "<complete goal>" --json --limit 12`

Add `--project "<project dir>"` when the current directory is not the project root. Include the expected deliverable and domain in the goal; do not reduce the request to a single keyword.

## Use the result

1. Treat the returned `chain` as a proposed sequence, not a mandate. Read each candidate's `SKILL.md` before invoking it, and skip or replace a candidate that does not fit the actual task.
2. Each stage provides a primary skill, backup skill, wake-up instruction, expected output, and acceptance criteria; use them to keep the user oriented.
3. In the DSH Skill Radar panel, the user can swap any node skill for another scanned skill (from the recommended candidates or the full library); replacements are saved with the project map and can be restored with the recommended content.
4. Before each project stage, state the selected skill and its purpose in one short line, then use it. This keeps the user aware of why it is being invoked.
5. If the goal or deliverable changes materially, regenerate the chain instead of forcing the old one.
6. For a short single-step request, do not generate a chain. Use the obvious skill directly.

The CLI also supports `list --json`, `search "<query>" --json`, `prompt "<complete goal>"`, `checklist "<complete goal>"`, `copy <skill-name>`, and `refine [query]`.

Refinement is explicit and optional. Use `refine [query] --dry-run` to print a prompt, `--llm --apply` to call an OpenAI-compatible endpoint, or `--response <file> --apply` to import an external model response. Refinements are saved to `~/.skill-radar/refinements.json` (or `SKILL_RADAR_REFINE_FILE`) and never modify the original `SKILL.md`. Restore one skill with `refine --revert <skill-name>` or clear all with `refine --clear`. In the DSH panel, the `精修用途 / 重精修` button uses the host `ctx.llm` only when the user explicitly clicks it.

The tool and CLI read the live DSH skill catalog when available, plus local DSH, Codex, Agents, Claude Code, Cursor, Windsurf, OpenCode, Roo, Cline, and cc-switch skill directories, deduplicating by skill name. Skill names and paths in the result are authoritative for this machine; do not invent a skill that is absent from the result.
