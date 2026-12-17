import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import {
  CATEGORIES,
  REFINE_LLM_BATCH_SIZE,
  TEMPLATE_LABELS,
  buildChainChecklist,
  buildFlowPrompt,
  buildRefinePrompt,
  chunkSkills,
  collectSkills,
  defaultRefinementFile,
  defaultSkillSources,
  findSkill,
  loadRefinements,
  mergeRefinementResults,
  parseRefineResponse,
  recommendSkills,
  saveRefinements,
  searchSkills,
  skillInvocation,
  sourceLabel,
  type Recommendation,
  type RefineParseResult,
  type SkillCategory,
  type SkillRecord,
  type SkillSource,
} from "./core.js";

declare const __SKILL_RADAR_VERSION__: string;

const VERSION = __SKILL_RADAR_VERSION__;

class UsageError extends Error {}

interface CliOptions {
  json: boolean;
  noColor: boolean;
  help: boolean;
  version: boolean;
  projectDir?: string;
  extraSources: SkillSource[];
  onlySkillDirs: boolean;
  limit?: number;
  source?: string;
  category?: string;
  outputMode?: "prompt" | "checklist";
  save: boolean;
  mapPath?: string;
  noRefine: boolean;
  refineFile?: string;
  llm: boolean;
  apply: boolean;
  dryRun: boolean;
  clear: boolean;
  revert?: string;
  responseFile?: string;
}

function expandHome(value: string): string {
  if (value === "~") return homedir();
  if (value.startsWith("~/") || value.startsWith("~\\")) return join(homedir(), value.slice(2));
  return value;
}

function needValue(argv: string[], index: number, flag: string): string {
  const value = argv[index + 1];
  if (!value || value.startsWith("-")) throw new UsageError(`${flag} 需要一个值`);
  return value;
}

function parseSkillDir(value: string): SkillSource {
  const eq = value.indexOf("=");
  const hasKey = eq > 0 && !/^[A-Za-z]:[\\/]/.test(value);
  const key = hasKey ? value.slice(0, eq) : "custom";
  const rawDir = hasKey ? value.slice(eq + 1) : value;
  return { key, dir: resolve(expandHome(rawDir)) };
}

function parseArgs(argv: string[]): { options: CliOptions; positionals: string[] } {
  const options: CliOptions = {
    json: false,
    noColor: false,
    help: false,
    version: false,
    projectDir: process.cwd(),
    extraSources: [],
    onlySkillDirs: false,
    save: false,
    noRefine: false,
    llm: false,
    apply: false,
    dryRun: false,
    clear: false,
  };
  const positionals: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") options.json = true;
    else if (arg === "--no-color") options.noColor = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg === "--version" || arg === "-v") options.version = true;
    else if (arg === "--project") {
      options.projectDir = resolve(expandHome(needValue(argv, i, arg)));
      i += 1;
    } else if (arg === "--no-project") {
      options.projectDir = undefined;
    } else if (arg === "--skill-dir") {
      options.extraSources.push(parseSkillDir(needValue(argv, i, arg)));
      i += 1;
    } else if (arg === "--only-skill-dirs") {
      options.onlySkillDirs = true;
    } else if (arg === "--limit") {
      const raw = Number(needValue(argv, i, arg));
      if (!Number.isFinite(raw) || raw < 1) throw new UsageError("--limit 必须是正整数");
      options.limit = Math.floor(raw);
      i += 1;
    } else if (arg === "--source") {
      options.source = needValue(argv, i, arg).toLowerCase();
      i += 1;
    } else if (arg === "--category") {
      options.category = needValue(argv, i, arg).toLowerCase();
      i += 1;
    } else if (arg === "--prompt") {
      options.outputMode = "prompt";
    } else if (arg === "--checklist") {
      options.outputMode = "checklist";
    } else if (arg === "--save") {
      options.save = true;
    } else if (arg === "--map") {
      options.save = true;
      options.mapPath = resolve(expandHome(needValue(argv, i, arg)));
      i += 1;
    } else if (arg === "--no-refine") {
      options.noRefine = true;
    } else if (arg === "--refine-file") {
      options.refineFile = resolve(expandHome(needValue(argv, i, arg)));
      i += 1;
    } else if (arg === "--llm") {
      options.llm = true;
    } else if (arg === "--apply") {
      options.apply = true;
    } else if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--clear") {
      options.clear = true;
    } else if (arg === "--revert") {
      options.revert = needValue(argv, i, arg);
      i += 1;
    } else if (arg === "--response") {
      options.responseFile = needValue(argv, i, arg);
      i += 1;
    } else if (arg.startsWith("-")) {
      throw new UsageError(`未知参数：${arg}`);
    } else {
      positionals.push(arg);
    }
  }
  return { options, positionals };
}

function buildSources(options: CliOptions): SkillSource[] {
  if (options.onlySkillDirs) return options.extraSources;
  return [...options.extraSources, ...defaultSkillSources({ projectDir: options.projectDir })];
}

function refineFileFor(options: CliOptions): string {
  if (options.noRefine) return "";
  return options.refineFile ?? defaultRefinementFile();
}

function refineTargetFile(options: CliOptions): string {
  return options.refineFile ?? defaultRefinementFile();
}

function useColor(options: CliOptions): boolean {
  return Boolean(process.stdout.isTTY) && !options.noColor && !process.env.NO_COLOR && !options.json;
}

function paint(text: string, hex: string, enabled: boolean): string {
  if (!enabled) return text;
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `\x1b[38;2;${r};${g};${b}m${text}\x1b[39m`;
}

function dim(text: string, enabled: boolean): string {
  return enabled ? `\x1b[2m${text}\x1b[22m` : text;
}

function categoryMatch(skill: SkillRecord, value: string): boolean {
  const category = CATEGORIES.find((item) => item.id === skill.category);
  if (skill.category.toLowerCase() === value) return true;
  if (!category) return false;
  return category.zh.toLowerCase() === value || category.en.toLowerCase() === value;
}

function filterSkills(skills: SkillRecord[], options: CliOptions): SkillRecord[] {
  return skills.filter((skill) => {
    if (options.source && !skill.sources.map((item) => item.toLowerCase()).includes(options.source)) return false;
    if (options.category && !categoryMatch(skill, options.category)) return false;
    return true;
  });
}

function printHelp(): void {
  console.log(`Skill Radar CLI ${VERSION}

跨智能体技能雷达：扫描本机与项目里的 SKILL.md，生成分阶段技能链路和流程提示词。

用法：
  skill-radar list [--json] [--source <key>] [--category <id|中文名>]
  skill-radar search <关键词...> [--limit <n>] [--json]
  skill-radar recommend <项目目标...> [--limit <n>] [--json] [--prompt|--checklist] [--save] [--map <file>]
  skill-radar prompt <项目目标...> [--limit <n>]
  skill-radar checklist <项目目标...> [--limit <n>]
  skill-radar copy <技能名或关键词> [--json]
  skill-radar refine [关键词...] [--dry-run] [--llm] [--response <file>] [--apply]
  skill-radar refine --revert <技能名>
  skill-radar refine --clear

通用选项：
  --project <dir>     指定项目目录（默认当前目录，用于扫描项目级技能目录）
  --no-project        只扫描用户级技能目录
  --skill-dir <key=dir>  追加自定义技能目录，可重复，例如 --skill-dir myagent=./skills
  --only-skill-dirs   只使用 --skill-dir 指定的目录，不扫描默认目录
  --no-color          禁用终端颜色
  --json              输出 JSON
  --save / --map      保存推荐地图到 .skill-radar/map.json 或指定文件
  --refine-file <p>   指定精修覆盖层文件（默认 ~/.skill-radar/refinements.json）
  --no-refine         本次命令不加载精修覆盖层，只显示本地规则标签
  --version / --help  查看版本或帮助

精修选项（只写入用户级覆盖层，不修改原始 SKILL.md）：
  --dry-run           只输出精修提示词，可复制给任意模型
  --llm               显式调用 OpenAI 兼容接口（读 SKILL_RADAR_LLM_BASE_URL / API_KEY / MODEL）
  --response <file>   导入外部模型返回的 JSON（- 表示从标准输入读取）
  --apply             把精修结果保存到覆盖层
  --revert <技能名>   撤销某个技能的精修覆盖
  --clear             清空全部精修覆盖

示例：
  skill-radar list --category 编程开发
  skill-radar search 论文润色
  skill-radar recommend "写一篇 Nature 论文" --prompt
  skill-radar recommend "开发并调试 DSH 插件" --json --save
  skill-radar copy grill-me
  skill-radar refine --dry-run
  skill-radar refine --llm --apply
  skill-radar refine --revert paper-helper`);
}

function printSkillLine(skill: SkillRecord, options: CliOptions, colorOn: boolean, extra = ""): void {
  const category = CATEGORIES.find((item) => item.id === skill.category);
  const color = category?.color ?? "#cbd5e1";
  const sources = skill.sources.map(sourceLabel).join("/");
  const tags = [sources, extra, skill.refined ? "精修" : ""].filter(Boolean).join(" · ");
  console.log(
    "  " +
      paint(`[${skill.badge}]`, color, colorOn) +
      " " +
      skill.name +
      dim(`  ${tags}`, colorOn)
  );
  const purpose = skill.purposeZh + (skill.audience ? " · 适用：" + skill.audience : "");
  console.log("    " + dim(purpose, colorOn));
}

async function commandList(options: CliOptions): Promise<void> {
  const { skills, categories } = await collectSkills({ sources: buildSources(options), refineFile: refineFileFor(options) });
  const filtered = filterSkills(skills, options);
  if (options.json) {
    console.log(JSON.stringify({ total: filtered.length, skills: filtered, categories }, null, 2));
    return;
  }
  const colorOn = useColor(options);
  if (!filtered.length) {
    console.log(
      skills.length
        ? "没有匹配的技能。"
        : "还没有发现技能。请安装技能，或用 --skill-dir key=dir 指定技能目录。"
    );
    return;
  }
  console.log(`技能雷达 · ${filtered.length} 项技能`);
  for (const category of categories as SkillCategory[]) {
    const list = filtered.filter((skill) => skill.category === category.id);
    if (!list.length) continue;
    console.log("");
    console.log(paint(`${category.icon} ${category.zh} ${category.en} (${list.length})`, category.color, colorOn));
    for (const skill of list) {
      printSkillLine(skill, options, colorOn);
    }
  }
}

async function commandSearch(query: string, options: CliOptions): Promise<void> {
  if (!query) throw new UsageError("search 需要一个关键词");
  const { skills } = await collectSkills({ sources: buildSources(options), refineFile: refineFileFor(options) });
  const pool = filterSkills(skills, options);
  const results = searchSkills(pool, query, options.limit ?? 10);
  if (options.json) {
    console.log(
      JSON.stringify(
        {
          query,
          total: results.length,
          results: results.map((item) => ({ ...item.skill, score: item.score })),
        },
        null,
        2
      )
    );
    return;
  }
  const colorOn = useColor(options);
  if (!results.length) {
    console.log(`没有找到匹配「${query}」的技能。`);
    return;
  }
  console.log(`搜索「${query}」 · ${results.length} 个匹配`);
  for (const { skill, score } of results) {
    printSkillLine(skill, options, colorOn, `score ${score}`);
  }
}

function printRecommendation(task: string, recommendation: Recommendation, options: CliOptions): void {
  const colorOn = useColor(options);
  console.log("技能雷达 · 项目节点技能地图");
  console.log(`模板：${TEMPLATE_LABELS[recommendation.template] ?? recommendation.template} · 可选技能库 ${recommendation.total}`);
  console.log(`任务：${task}`);
  recommendation.chain.forEach((stage, index) => {
    console.log("");
    console.log(`${index + 1}. ${stage.title}  ${dim(stage.hint, colorOn)}`);
    if (!stage.skills.length) {
      console.log(dim("   （当前没有匹配的技能，可先复制通用流程提示词给 agent）", colorOn));
    }
    for (const skill of stage.skills) {
      const category = CATEGORIES.find((item) => item.id === skill.category);
      const color = category?.color ?? "#cbd5e1";
      const role = skill.role === "primary" ? "主选" : "备选";
      console.log(
        "   " +
          dim(role, colorOn) +
          " " +
          paint(`[${skill.badge}]`, color, colorOn) +
          " " +
          skill.name +
          dim(` · ${skill.purposeZh}${skill.audience ? "（适用：" + skill.audience + "）" : ""}`, colorOn)
      );
    }
    console.log("   唤醒：" + stage.wake);
    console.log("   产出：" + stage.output);
    console.log("   验收：" + stage.acceptance);
  });
}

function saveMap(task: string, recommendation: Recommendation, options: CliOptions): string {
  const file = options.mapPath ?? join(options.projectDir ?? process.cwd(), ".skill-radar", "map.json");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    JSON.stringify({ task, savedAt: new Date().toISOString(), ...recommendation }, null, 2) + "\n",
    "utf8"
  );
  return file;
}

async function commandRecommend(task: string, options: CliOptions, forcedMode?: "prompt" | "checklist"): Promise<void> {
  if (!task) throw new UsageError("recommend / prompt / checklist 需要一个项目目标");
  const mode = forcedMode ?? options.outputMode;
  const recommendation = await recommendSkills(task, options.limit ?? 8, { sources: buildSources(options), refineFile: refineFileFor(options) });
  if (options.save) {
    const file = saveMap(task, recommendation, options);
    if (!options.json && mode !== "prompt" && mode !== "checklist") {
      console.error(`已保存项目地图：${file}`);
    }
  }
  if (options.json) {
    console.log(JSON.stringify(recommendation, null, 2));
    return;
  }
  if (mode === "prompt") {
    console.log(buildFlowPrompt(recommendation, task));
    return;
  }
  if (mode === "checklist") {
    console.log(buildChainChecklist(recommendation, task));
    return;
  }
  printRecommendation(task, recommendation, options);
}

async function commandCopy(query: string, options: CliOptions): Promise<void> {
  if (!query) throw new UsageError("copy 需要一个技能名或关键词");
  const { skills } = await collectSkills({ sources: buildSources(options), refineFile: refineFileFor(options) });
  let skill = findSkill(skills, query);
  if (!skill) {
    const hits = searchSkills(skills, query, 1);
    skill = hits[0]?.skill;
  }
  if (!skill) throw new Error(`没有找到匹配的技能：${query}`);
  const invocation = skillInvocation(skill);
  if (options.json) {
    console.log(JSON.stringify({ matched: skill, invocation }, null, 2));
    return;
  }
  console.log(invocation);
}

function readResponseText(file: string): string {
  if (file === "-") return readFileSync(0, "utf8");
  return readFileSync(resolve(expandHome(file)), "utf8");
}

async function requestOpenAiCompatible(
  system: string,
  user: string
): Promise<{ text: string; model: string }> {
  const baseUrl = (process.env.SKILL_RADAR_LLM_BASE_URL || "https://api.deepseek.com/v1").replace(/\/+$/, "");
  const apiKey =
    process.env.SKILL_RADAR_LLM_API_KEY ||
    process.env.DEEPSEEK_API_KEY ||
    process.env.OPENAI_API_KEY ||
    "";
  const model = process.env.SKILL_RADAR_LLM_MODEL || "deepseek-chat";
  if (!apiKey) {
    throw new UsageError(
      "未找到模型 API Key：请设置 SKILL_RADAR_LLM_API_KEY（或 DEEPSEEK_API_KEY / OPENAI_API_KEY）；也可以先用 --dry-run 生成提示词，再用 --response 导入结果"
    );
  }
  const res = await fetch(baseUrl + "/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + apiKey,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`模型接口返回 ${res.status}${body ? "：" + body.slice(0, 300) : ""}`);
  }
  const json: any = await res.json();
  const text = String(json?.choices?.[0]?.message?.content ?? "");
  if (!text.trim()) throw new Error("模型接口没有返回文本内容");
  return { text, model };
}

function printRefineApplied(
  result: RefineParseResult,
  options: CliOptions,
  file: string,
  saved: boolean,
  model?: string
): void {
  const colorOn = useColor(options);
  for (const item of result.applied) {
    const r = item.refinement;
    const detail = [
      r.purposeZh ?? "",
      r.audience ? "适用：" + r.audience : "",
      r.category ? "分类：" + r.category : "",
    ]
      .filter(Boolean)
      .join(" · ");
    console.log(
      "  " +
        paint(`[${r.badge ?? "精修"}]`, "#22d3ee", colorOn) +
        " " +
        item.name +
        dim("  " + detail, colorOn)
    );
  }
  for (const item of result.skipped) {
    console.log("  " + dim(`跳过 ${item.name}：${item.reason}`, colorOn));
  }
  if (saved) console.log(`已保存 ${result.applied.length} 条精修到：${file}`);
  else if (result.applied.length) console.log("当前为预览；确认后加 --apply 保存到覆盖层。");
  if (model) console.log(`模型：${model}`);
}

async function commandRefine(query: string, options: CliOptions): Promise<void> {
  const file = refineTargetFile(options);

  if (options.clear) {
    const existing = loadRefinements(file);
    const count = Object.keys(existing).length;
    saveRefinements({}, file);
    if (options.json) console.log(JSON.stringify({ cleared: count, file }, null, 2));
    else console.log(`已清空 ${count} 条精修覆盖层：${file}`);
    return;
  }

  if (options.revert !== undefined) {
    const existing = loadRefinements(file);
    const rawName = options.revert.trim();
    if (!rawName) throw new UsageError("--revert 需要一个技能名");
    let key = rawName.toLowerCase();
    if (!existing[key]) {
      const { skills } = await collectSkills({ sources: buildSources(options), refineFile: file });
      const hit = findSkill(skills, rawName);
      if (hit) key = hit.name.toLowerCase();
    }
    if (!existing[key]) {
      if (options.json) console.log(JSON.stringify({ reverted: false, name: rawName, file }, null, 2));
      else console.log(`没有找到该技能的精修覆盖：${rawName}`);
      return;
    }
    delete existing[key];
    saveRefinements(existing, file);
    if (options.json) console.log(JSON.stringify({ reverted: true, name: key, file }, null, 2));
    else console.log(`已撤销「${key}」的精修覆盖，恢复本地规则标签。`);
    return;
  }

  const { skills } = await collectSkills({ sources: buildSources(options), refineFile: "" });
  let pool = skills;
  if (query) {
    const q = query.toLowerCase();
    pool = skills.filter(
      (skill) =>
        skill.name.toLowerCase().includes(q) ||
        skill.badge.toLowerCase().includes(q) ||
        skill.purposeZh.toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q) ||
        (skill.audience ?? "").toLowerCase().includes(q)
    );
    if (!pool.length) throw new UsageError(`没有匹配「${query}」的技能`);
  }
  if (!pool.length) throw new UsageError("没有发现可精修的技能");

  if (!options.llm && !options.dryRun && options.responseFile === undefined) {
    const existing = loadRefinements(file);
    if (options.json) {
      console.log(
        JSON.stringify(
          {
            file,
            skills: pool.length,
            refinements: Object.keys(existing).length,
            hint: "使用 --dry-run / --llm / --response 触发精修",
          },
          null,
          2
        )
      );
      return;
    }
    console.log("精修需要显式触发（不会后台联网）：");
    console.log(`  可精修技能：${pool.length} 项 · 当前覆盖层：${Object.keys(existing).length} 条`);
    console.log(`  覆盖层文件：${file}`);
    console.log("  skill-radar refine --dry-run                         只输出提示词，复制给任意模型");
    console.log("  skill-radar refine --llm --apply                     用 OpenAI 兼容接口精修并保存");
    console.log("  skill-radar refine --response result.json --apply    导入外部模型返回的 JSON");
    return;
  }

  if (options.dryRun) {
    const prompt = buildRefinePrompt(pool);
    if (options.json) {
      console.log(
        JSON.stringify(
          { file, count: pool.length, system: prompt.system, user: prompt.user, skills: prompt.skills },
          null,
          2
        )
      );
      return;
    }
    console.log("# Skill Radar 精修提示词\n");
    console.log(prompt.system);
    console.log("\n---\n");
    console.log(prompt.user);
    return;
  }

  let merged = loadRefinements(file);
  let modelLabel = "";

  if (options.responseFile !== undefined) {
    const text = readResponseText(options.responseFile);
    const parsed = parseRefineResponse(text, pool);
    merged = mergeRefinementResults(merged, parsed, { model: "external-response" });
    modelLabel = "external-response";
    if (options.apply) saveRefinements(merged, file);
    if (options.json) {
      console.log(
        JSON.stringify(
          { file, saved: options.apply, applied: parsed.applied.length, skipped: parsed.skipped, model: modelLabel },
          null,
          2
        )
      );
      return;
    }
    printRefineApplied(parsed, options, file, options.apply, modelLabel);
    return;
  }

  if (options.llm) {
    const batches = chunkSkills(pool, REFINE_LLM_BATCH_SIZE);
    const applied: RefineParseResult["applied"] = [];
    const skipped: RefineParseResult["skipped"] = [];
    for (let i = 0; i < batches.length; i += 1) {
      const batch = batches[i];
      const prompt = buildRefinePrompt(batch);
      if (!options.json) console.log(`精修批次 ${i + 1}/${batches.length}（${batch.length} 项）…`);
      const { text, model } = await requestOpenAiCompatible(prompt.system, prompt.user);
      modelLabel = model;
      const parsed = parseRefineResponse(text, batch);
      merged = mergeRefinementResults(merged, parsed, { model });
      applied.push(...parsed.applied);
      skipped.push(...parsed.skipped);
    }
    if (options.apply) saveRefinements(merged, file);
    if (options.json) {
      console.log(
        JSON.stringify(
          { file, saved: options.apply, applied: applied.length, skipped, model: modelLabel },
          null,
          2
        )
      );
      return;
    }
    printRefineApplied({ applied, skipped }, options, file, options.apply, modelLabel);
  }
}
async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  if (!argv.length || argv[0] === "help") {
    printHelp();
    return;
  }
  const { options, positionals } = parseArgs(argv);
  if (options.help) {
    printHelp();
    return;
  }
  if (options.version) {
    console.log(VERSION);
    return;
  }
  const [command, ...rest] = positionals;
  const query = rest.join(" ").trim();
  switch (command) {
    case "list":
      await commandList(options);
      return;
    case "search":
      await commandSearch(query, options);
      return;
    case "recommend":
      await commandRecommend(query, options);
      return;
    case "prompt":
      await commandRecommend(query, options, "prompt");
      return;
    case "checklist":
      await commandRecommend(query, options, "checklist");
      return;
    case "copy":
      await commandCopy(query, options);
      return;
    case "refine":
      await commandRefine(query, options);
      return;
    case "version":
      console.log(VERSION);
      return;
    default:
      throw new UsageError(`未知命令：${command ?? ""}\n运行 skill-radar --help 查看用法`);
  }
}

main().catch((error) => {
  console.error(`skill-radar: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(error instanceof UsageError ? 2 : 1);
});
