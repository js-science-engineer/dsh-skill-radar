---
name: skill-radar
description: Map a multi-step project to installed agent skills with the recommend_skills tool. Use when starting a project, choosing which local skill to invoke, or reminding the user which skill fits each project stage.
---

# Skill Radar

Use `recommend_skills` at the start of a multi-step project when the useful installed skills are not obvious.

1. Call `recommend_skills` with the user's complete goal and `limit: 12`. Include the expected deliverable and domain when known; do not reduce the request to a single keyword.
2. Treat the returned `chain` as a proposed sequence, not a mandate. Read each candidate's `SKILL.md` before invoking it, and skip or replace a candidate that does not fit the actual task. Each stage provides a primary skill, backup skill, wake-up instruction, expected output, and acceptance criteria; use them to keep the user oriented. In the Skill Radar panel the user can swap any node skill for another scanned skill (search the recommended candidates or the full library); the replacement is saved with the project map and can be reverted with Restore recommendation.
3. Before each project stage, state the selected skill and its purpose in one short line, then use it. This keeps the user aware of why it is being invoked.
4. If the goal or deliverable changes materially, call `recommend_skills` again instead of forcing the old chain.
5. For a short single-step request, do not generate a chain. Use the obvious skill directly.

The tool reads the live DSH skill catalog (including bundled and provider skills) plus the local dsh, Codex, Agents, and cc-switch libraries, then deduplicates by skill name. Skill names and paths in the result are authoritative for this machine; do not invent a skill that is absent from the result.
