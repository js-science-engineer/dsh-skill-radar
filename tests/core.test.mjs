import assert from "node:assert/strict";
import { test } from "node:test";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import {
  applyRefinements,
  buildChainChecklist,
  buildFlowPrompt,
  buildRefinePrompt,
  chunkSkills,
  collectSkills,
  defaultSkillSources,
  findSkill,
  loadRefinements,
  mergeRefinementResults,
  parseRefineResponse,
  recommendSkills,
  saveRefinements,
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

test("saveRefinements and loadRefinements round-trip lowercased entries", () => {
  const dir = mkdtempSync(join(tmpdir(), "skill-radar-refine-"));
  try {
    const file = join(dir, "nested", "refinements.json");
    saveRefinements(
      {
        "Paper-Helper": {
          badge: "论文助手",
          purposeZh: "协助论文写作与结构规划",
          audience: "科研作者",
          category: "写作",
          model: "test-model",
          updatedAt: "2026-12-17T00:00:00.000Z",
        },
      },
      file
    );
    const loaded = loadRefinements(file);
    const entry = loaded["paper-helper"];
    assert.ok(entry);
    assert.equal(entry.badge, "论文助手");
    assert.equal(entry.purposeZh, "协助论文写作与结构规划");
    assert.equal(entry.audience, "科研作者");
    assert.equal(entry.category, "writing");
    assert.equal(entry.model, "test-model");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("collectSkills applies refinements overlay without touching original files", async () => {
  const dir = mkdtempSync(join(tmpdir(), "skill-radar-refine-"));
  try {
    const file = join(dir, "refinements.json");
    saveRefinements(
      {
        "paper-helper": {
          badge: "精修论文",
          purposeZh: "从选题到润色的一站式论文助手",
          audience: "科研作者",
          category: "research",
        },
      },
      file
    );
    const { skills } = await collectSkills({ sources, refineFile: file });
    const paper = skills.find((skill) => skill.name === "paper-helper");
    assert.ok(paper);
    assert.equal(paper.badge, "精修论文");
    assert.equal(paper.purposeZh, "从选题到润色的一站式论文助手");
    assert.equal(paper.audience, "科研作者");
    assert.equal(paper.category, "research");
    assert.equal(paper.refined, true);

    const disabled = await collectSkills({ sources, refineFile: "" });
    const plain = disabled.skills.find((skill) => skill.name === "paper-helper");
    assert.ok(plain);
    assert.equal(plain.badge, "科研写作·paper");
    assert.equal(plain.refined, undefined);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("applyRefinements leaves unmatched skills untouched", () => {
  const base = [
    { name: "a", description: "", badge: "A", category: "general", sources: ["codex"], path: "/a", purposeZh: "用途A" },
    { name: "b", description: "", badge: "B", category: "general", sources: ["codex"], path: "/b", purposeZh: "用途B" },
  ];
  const out = applyRefinements(base, { a: { badge: "甲", audience: "所有人", category: "not-a-category" } });
  assert.equal(out[0].badge, "甲");
  assert.equal(out[0].audience, "所有人");
  assert.equal(out[0].category, "general");
  assert.equal(out[0].refined, true);
  assert.equal(out[1].badge, "B");
  assert.equal(out[1].refined, undefined);
});

test("buildRefinePrompt truncates long descriptions and keeps the JSON contract", () => {
  const prompt = buildRefinePrompt([
    {
      name: "long-skill",
      description: "x".repeat(900),
      badge: "长描述",
      category: "coding",
      sources: ["codex"],
      path: "/long",
      purposeZh: "测试",
    },
  ]);
  assert.match(prompt.system, /严格 JSON/);
  assert.match(prompt.system, /category/);
  assert.equal(prompt.skills[0].description.length, 401);
  assert.ok(prompt.skills[0].description.endsWith("…"));
  assert.match(prompt.user, /long-skill/);
});

test("parseRefineResponse accepts raw, fenced, items, array and map shapes", async () => {
  const { skills } = await collectSkills({ sources });
  const raw = parseRefineResponse(
    '{"name":"paper-helper","badge":"论文助手","purposeZh":"写好论文","audience":"科研作者","category":"科研写作"}',
    skills
  );
  assert.equal(raw.applied.length, 1);
  assert.equal(raw.applied[0].refinement.category, "writing");

  const fenced = parseRefineResponse(
    '说明文字\n```json\n{"items":[{"name":"sheet-helper","badge":"表格助手","purposeZh":"处理表格","audience":"办公用户","category":"docs"}]}\n```',
    skills
  );
  assert.equal(fenced.applied.length, 1);
  assert.equal(fenced.applied[0].name, "sheet-helper");

  const array = parseRefineResponse(
    '[{"name":"paper-helper","badge":"甲"},{"name":"sheet-helper","badge":"乙"}]',
    skills
  );
  assert.equal(array.applied.length, 2);

  const map = parseRefineResponse(
    '{"skills":{"paper-helper":{"purpose":"写论文"},"sheet-helper":{"target":"数据分析师"}}}',
    skills
  );
  assert.equal(map.applied.length, 2);
  assert.equal(map.applied[1].refinement.audience, "数据分析师");
});

test("parseRefineResponse reports bad JSON, unknown skills and duplicates", async () => {
  const { skills } = await collectSkills({ sources });
  const bad = parseRefineResponse("not json at all", skills);
  assert.equal(bad.applied.length, 0);
  assert.equal(bad.skipped[0].reason, "响应不是合法 JSON");

  const mixed = parseRefineResponse(
    '{"items":[{"name":"paper-helper","badge":"甲"},{"name":"paper-helper","badge":"乙"},{"name":"ghost","badge":"鬼"},{"name":"sheet-helper","badge":""}]}',
    skills
  );
  assert.equal(mixed.applied.length, 1);
  assert.equal(mixed.applied[0].refinement.badge, "甲");
  assert.ok(mixed.skipped.some((item) => item.reason === "重复条目"));
  assert.ok(mixed.skipped.some((item) => item.reason === "未知技能名"));
  assert.ok(mixed.skipped.some((item) => item.reason === "字段无效"));
});

test("mergeRefinementResults and chunkSkills prepare batched overlays", () => {
  const merged = mergeRefinementResults(
    { "paper-helper": { badge: "旧", purposeZh: "旧用途" } },
    {
      applied: [{ name: "Sheet-Helper", refinement: { badge: "表格助手", audience: "办公用户" } }],
      skipped: [],
    },
    { model: "deepseek-chat", updatedAt: "2026-12-17T00:00:00.000Z" }
  );
  assert.equal(merged["paper-helper"].badge, "旧");
  assert.equal(merged["sheet-helper"].badge, "表格助手");
  assert.equal(merged["sheet-helper"].model, "deepseek-chat");
  assert.equal(merged["sheet-helper"].updatedAt, "2026-12-17T00:00:00.000Z");
  assert.deepEqual(chunkSkills([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(chunkSkills([], 2), []);
});
