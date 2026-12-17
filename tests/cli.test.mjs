import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const cli = fileURLToPath(new URL("../lib/cli.js", import.meta.url));
const fixtures = fileURLToPath(new URL("./fixtures/skills", import.meta.url));
const fixtureArgs = [
  "--no-project",
  "--only-skill-dirs",
  "--skill-dir",
  `claude=${join(fixtures, "claude")}`,
  "--skill-dir",
  `codex=${join(fixtures, "codex")}`,
];

function run(args) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: repoRoot,
    encoding: "utf8",
  });
}

test("cli list --json returns deduped fixture skills", () => {
  const result = run(["list", "--json", ...fixtureArgs]);
  assert.equal(result.status, 0, result.stderr);
  const data = JSON.parse(result.stdout);
  assert.equal(data.total, 2);
  const paper = data.skills.find((skill) => skill.name === "paper-helper");
  assert.deepEqual(paper.sources, ["claude", "codex"]);
});

test("cli search and recommend return usable output", () => {
  const search = run(["search", "论文", "--json", ...fixtureArgs]);
  assert.equal(search.status, 0, search.stderr);
  const results = JSON.parse(search.stdout);
  assert.equal(results.results[0].name, "paper-helper");

  const prompt = run(["recommend", "写一篇论文", "--prompt", ...fixtureArgs]);
  assert.equal(prompt.status, 0, prompt.stderr);
  assert.match(prompt.stdout, /项目目标：写一篇论文/);
  assert.match(prompt.stdout, /阶段 1｜选题与检索/);
});

test("cli copy prints a ready-to-send invocation", () => {
  const result = run(["copy", "paper-helper", ...fixtureArgs]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^请使用「科研写作·paper」\(paper-helper\)：/);
});

test("cli reports usage errors with exit code 2", () => {
  const result = run(["unknown-command"]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /未知命令/);
});

test("cli --version matches package.json", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const result = run(["--version"]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), pkg.version);
});

test("cli refine dry-run, response apply and revert manage overlay", () => {
  const dir = mkdtempSync(join(tmpdir(), "skill-radar-cli-refine-"));
  try {
    const refineFile = join(dir, "refinements.json");
    const responseFile = join(dir, "response.json");
    writeFileSync(
      responseFile,
      JSON.stringify({
        items: [
          {
            name: "paper-helper",
            badge: "论文助手",
            purposeZh: "从选题到润色的一站式论文助手",
            audience: "科研作者",
            category: "科研写作",
          },
        ],
      }),
      "utf8"
    );

    const dry = run(["refine", "--dry-run", "--refine-file", refineFile, ...fixtureArgs]);
    assert.equal(dry.status, 0, dry.stderr);
    assert.match(dry.stdout, /Skill Radar 精修提示词/);
    assert.match(dry.stdout, /paper-helper/);

    const apply = run([
      "refine",
      "--response",
      responseFile,
      "--apply",
      "--refine-file",
      refineFile,
      ...fixtureArgs,
    ]);
    assert.equal(apply.status, 0, apply.stderr);
    assert.match(apply.stdout, /已保存 1 条精修/);

    const list = run(["list", "--json", "--refine-file", refineFile, ...fixtureArgs]);
    assert.equal(list.status, 0, list.stderr);
    const paper = JSON.parse(list.stdout).skills.find((skill) => skill.name === "paper-helper");
    assert.equal(paper.badge, "论文助手");
    assert.equal(paper.audience, "科研作者");
    assert.equal(paper.refined, true);

    const disabled = run(["list", "--json", "--no-refine", ...fixtureArgs]);
    const plain = JSON.parse(disabled.stdout).skills.find((skill) => skill.name === "paper-helper");
    assert.equal(plain.badge, "科研写作·paper");

    const revert = run(["refine", "--revert", "paper-helper", "--refine-file", refineFile, ...fixtureArgs]);
    assert.equal(revert.status, 0, revert.stderr);
    assert.match(revert.stdout, /已撤销/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
