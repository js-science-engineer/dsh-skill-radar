import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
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
