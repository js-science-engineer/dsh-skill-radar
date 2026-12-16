import assert from "node:assert/strict";
import { test } from "node:test";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildChainChecklist,
  buildFlowPrompt,
  collectSkills,
  defaultSkillSources,
  findSkill,
  recommendSkills,
  searchSkills,
  skillInvocation,
} from "../lib/core.js";

const fixtures = fileURLToPath(new URL("./fixtures/skills", import.meta.url));
const sources = [
  { key: "claude", dir: join(fixtures, "claude") },
  { key: "codex", dir: join(fixtures, "codex") },
];

test("collectSkills dedupes by name, merges sources, and skips directories without SKILL.md", async () => {
  const { skills, categories } = await collectSkills({ sources });
  assert.equal(categories.length, 8);
  assert.equal(skills.length, 2);
  const paper = skills.find((skill) => skill.name === "paper-helper");
  assert.ok(paper);
  assert.deepEqual(paper.sources, ["claude", "codex"]);
  assert.equal(paper.category, "writing");
  assert.equal(paper.badge, "科研写作·paper");
  assert.match(paper.purposeZh, /学术论文写作/);
  const sheet = skills.find((skill) => skill.name === "sheet-helper");
  assert.ok(sheet);
  assert.deepEqual(sheet.sources, ["codex"]);
  assert.equal(sheet.category, "docs");
});

test("searchSkills ranks the relevant skill with a positive BM25 score", async () => {
  const { skills } = await collectSkills({ sources });
  const results = searchSkills(skills, "论文写作", 5);
  assert.ok(results.length > 0);
  assert.equal(results[0].skill.name, "paper-helper");
  assert.ok(results[0].score > 0);
});

test("recommendSkills builds a paper chain and copyable prompt and checklist", async () => {
  const recommendation = await recommendSkills("写一篇论文", 5, { sources });
  assert.equal(recommendation.template, "paper");
  assert.equal(recommendation.total, 2);
  assert.equal(recommendation.chain.length, 5);
  const prompt = buildFlowPrompt(recommendation, "写一篇论文");
  assert.match(prompt, /项目目标：写一篇论文/);
  assert.match(prompt, /流程模板：论文/);
  assert.match(prompt, /阶段 1｜选题与检索/);
  const checklist = buildChainChecklist(recommendation, "写一篇论文", () => true);
  assert.match(checklist, /\[x\] 主选/);
  assert.match(checklist, /研究问题、受众与创新点明确/);
});

test("findSkill, skillInvocation and defaultSkillSources cover project and global dirs", async () => {
  const { skills } = await collectSkills({ sources });
  const paper = findSkill(skills, "paper");
  assert.equal(paper?.name, "paper-helper");
  assert.equal(
    skillInvocation(paper),
    "请使用「科研写作·paper」(paper-helper)：学术论文写作与语言润色，帮助规划章节结构。"
  );
  const projectSources = defaultSkillSources({ projectDir: fixtures });
  assert.ok(
    projectSources.some(
      (source) => source.key === "claude" && source.dir === join(fixtures, ".claude", "skills")
    )
  );
  assert.ok(projectSources.some((source) => source.key === "opencode"));
});

test("recommendSkills still returns a staged framework when no skills exist", async () => {
  const recommendation = await recommendSkills("写论文", 5, {
    sources: [{ key: "empty", dir: join(fixtures, "missing") }],
  });
  assert.equal(recommendation.total, 0);
  assert.equal(recommendation.chain.length, 5);
  assert.ok(recommendation.chain.every((stage) => stage.skills.length === 0));
  const prompt = buildFlowPrompt(recommendation, "写论文");
  assert.match(prompt, /阶段 1｜选题与检索/);
});
