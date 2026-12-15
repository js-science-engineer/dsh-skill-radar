import { homedir } from "node:os";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

export interface SkillCategory {
  id: string;
  zh: string;
  en: string;
  color: string;
  icon: string;
}

export interface SkillRecord {
  name: string;
  description: string;
  badge: string;
  category: string;
  sources: string[];
  path: string;
  purposeZh: string;
}

export const CATEGORIES: SkillCategory[] = [
  { id: "design", zh: "设计演示", en: "Design", color: "#f472b6", icon: "🎨" },
  { id: "writing", zh: "科研写作", en: "Writing", color: "#a78bfa", icon: "✍️" },
  { id: "research", zh: "科研分析", en: "Research", color: "#34d399", icon: "🔬" },
  { id: "knowledge", zh: "知识管理", en: "Knowledge", color: "#fbbf24", icon: "📚" },
  { id: "docs", zh: "文档办公", en: "Docs", color: "#94a3b8", icon: "📄" },
  { id: "coding", zh: "编程开发", en: "Coding", color: "#22d3ee", icon: "⚡" },
  { id: "ops", zh: "系统运维", en: "Ops", color: "#60a5fa", icon: "🛠" },
  { id: "general", zh: "通用", en: "General", color: "#cbd5e1", icon: "✨" },
];

const CATEGORY_RULES: Array<{ id: string; words: string[] }> = [
  { id: "design", words: ["ppt", "presentation", "slide", "image", "chart", "figure", "figures", "poster", "diagram", "drawing", "render", "pcb", "frontend", "ui", "ux", "print3d", "simulation", "设计", "图表", "绘图", "配色", "海报"] },
  { id: "writing", words: ["paper", "manuscript", "nature", "polish", "writing", "write", "nsfc", "academic", "citation", "reference", "reviewer", "response", "patent", "abstract", "essay", "draft", "论文", "写作", "润色", "投稿", "审稿", "专利", "摘要"] },
  { id: "research", words: ["research", "experiment", "analysis", "statistic", "kaggle", "dataset", "data-acquisition", "scientific", "ideation", "fea", "survey", "调研", "实验", "分析", "统计", "数据"] },
  { id: "knowledge", words: ["obsidian", "literature", "zotero", "knowledge", "note", "vault", "文献", "知识库", "笔记", "阅读"] },
  { id: "docs", words: ["document", "spreadsheet", "excel", "pdf", "docx", "archive", "office", "file", "模板", "文档", "表格", "文件", "整理"] },
  { id: "coding", words: ["bug", "debug", "code", "coding", "git", "test", "review", "app", "web", "game", "typescript", "python", "api", "plugin", "hook", "command", "refactor", "verification", "代码", "调试", "编程", "开发", "测试", "插件"] },
  { id: "ops", words: ["disk", "mcp", "cli", "orchestration", "computer", "agent", "skill", "workflow", "系统", "磁盘", "运维", "编排", "技能"] },
];

const BADGES: Record<string, string> = {
  "agent-output-spec": "产出规范",
  "ai-image-prompts-skill": "出图提示",
  "disk-hygiene": "磁盘体检",
  "find-skills": "找技能",
  "find-skills-": "找技能",
  "grill-me": "拷问方案",
  "grill-me-skill-main": "拷问方案",
  "gzr-nsfc-ppt": "国自然PPT",
  "gzr-nsfc-ppt-skill": "国自然PPT",
  "lieflat-less-ai-tone": "去AI味",
  "openmotion": "做游戏",
  "orca-cli": "命令行操控",
  "orca-computer-use": "电脑操作",
  "orchestration": "编排调度",
  "ppt-master": "PPT 工坊",
  "nature-data": "论文数据",
  "nature-polishing": "论文润色",
  "nature-writing": "论文写作",
  "paper2patent": "论文转专利",
  "paper-self-review": "论文自审",
  "publication-chart-skill": "出版图表",
  "research-ideation": "选题构思",
  "results-analysis": "结果分析",
  "results-report": "结果报告",
  "zotero-obsidian-bridge": "文献桥",
  "obsidian-kb-artifacts": "知识库产物",
  "obsidian-literature-workflow": "文献工作流",
  "obsidian-project-kb-core": "项目知识库",
  "obsidian-source-ingestion": "资料入库",
  "mcp-integration": "MCP 接入",
  "bug-detective": "调试侦探",
  "code-review-excellence": "代码审查",
  "daily-coding": "日常编码",
  "git-workflow": "Git 流程",
  "uv-package-manager": "依赖管理",
  "webapp-testing": "Web 测试",
  "writing-anti-ai": "去AI味",
  "doc-coauthoring": "文档共写",
  "latex-conference-template-organizer": "会议模板",
  "kaggle-learner": "Kaggle 学习",
  "expression-skill": "表达优化",
  "sci-skills": "科研套件",
  "sci-skills-academic-polishing": "学术润色",
  "sci-skills-aigc-authorial-rewriting": "AIGC改写",
  "sci-skills-data-availability": "数据声明",
  "sci-skills-journal-recommendation": "选刊推荐",
  "sci-skills-literature-search": "文献检索",
  "sci-skills-manuscript-writing": "稿件写作",
  "sci-skills-paper-deep-reading": "论文精读",
  "sci-skills-paper-presentation": "论文汇报",
  "sci-skills-presubmission-review": "投稿前审",
  "sci-skills-reviewer-response": "回复审稿",
  "sci-skills-scientific-figures": "科研绘图",
  "sci-skills-statistical-reporting": "统计报告",
  "sci-skills-web-data-acquisition": "网页采数",
};


const PURPOSE_ZH: Record<string, string> = {
  "agent-output-spec": "统一智能体产出目录、命名与清单，让交付物可追溯",
  "ai-image-prompts-skill": "为任意绘图模型挑选高质量出图提示词",
  "disk-hygiene": "磁盘空间体检，按清单安全回收清理",
  "find-skills": "从技能市场检索、评估并安装所需技能",
  "grill-me": "用连环追问把模糊需求和方案问清楚",
  "grill-me-skill-main": "用连环追问把模糊需求和方案问清楚",
  "gzr-nsfc-ppt": "制作国自然申报与答辩风格 PPT",
  "gzr-nsfc-ppt-skill": "制作国自然申报与答辩风格 PPT",
  "lieflat-less-ai-tone": "去掉文字里的 AI 腔，写得更像真人",
  openmotion: "用代码快速做出可玩的小游戏或动画",
  "orca-cli": "用命令行远程操控 Orca 环境",
  "orca-computer-use": "像人一样操作电脑界面完成任务",
  orchestration: "把复杂任务拆成多智能体协同流程",
  "ppt-master": "从大纲到成品 PPT 的一站式制作",
  "nature-data": "按 Nature 规范整理与呈现论文数据",
  "nature-polishing": "按 Nature 风格润色英文论文",
  "nature-writing": "撰写或重构 Nature 风格论文各章节",
  "nature-response": "撰写 Nature 投稿的审稿回复",
  paper2patent: "把论文技术点改写成专利交底书与权利要求",
  "paper-self-review": "投稿前按审稿人视角自查论文",
  "publication-chart-skill": "生成符合期刊要求的出版级图表",
  "research-ideation": "从研究方向到可执行课题的选题构思",
  "results-analysis": "分析实验结果并提炼可靠结论",
  "results-report": "把研究结果整理成结构化报告",
  "zotero-obsidian-bridge": "打通 Zotero 文献与 Obsidian 笔记",
  "obsidian-kb-artifacts": "生成知识库所需的结构化产物",
  "obsidian-literature-workflow": "文献阅读到笔记再到综述的工作流",
  "obsidian-project-kb-core": "搭建项目知识库骨架与索引",
  "obsidian-source-ingestion": "把资料清洗后入库到 Obsidian",
  "mcp-integration": "为插件或应用接入 MCP 外部服务",
  "bug-detective": "定位并复现疑难 bug 的根因",
  "code-review-excellence": "按高标准审查代码与 Pull Request",
  "daily-coding": "日常编码任务的轻量工作流",
  "git-workflow": "规范的分支、提交与 PR 流程",
  "uv-package-manager": "用 uv 管理 Python 依赖与虚拟环境",
  "webapp-testing": "对 Web 应用做端到端测试",
  "writing-anti-ai": "去除 AI 写作痕迹，让表达更自然",
  "doc-coauthoring": "与用户协作撰写和打磨长文档",
  "latex-conference-template-organizer": "整理会议 LaTeX 模板与投稿结构",
  "kaggle-learner": "手把手学习 Kaggle 竞赛流程",
  "expression-skill": "优化表达，让文字更清晰有力",
  defuddle: "从网页提取干净的正文内容",
  "skill-development": "开发与调试新的 agent 技能",
  "skill-improver": "诊断并改进已有技能的质量",
  "skill-quality-reviewer": "按标准评审技能写得是否合格",
  "planning-with-files": "用文件管理多步任务的计划与进度",
  "verification-loop": "改完代码后自动验证直到通过",
  "hook-development": "为 agent 开发事件钩子",
  "command-development": "为 agent 开发自定义命令",
  "plugin-structure": "理解并搭建插件目录结构",
  "web-design-reviewer": "审查网页设计的可用性与美感",
  "ui-ux-pro-max": "设计与评审 UI/UX 界面",
  "architecture-design": "做系统或建筑方案设计",
  "engineering-drawing": "绘制工程图纸",
  "lceda-layout-skill": "在立创 EDA 中做 PCB 布局布线",
  pcb: "PCB 电路板设计",
  print3d: "3D 打印模型检查与切片准备",
  render: "生成渲染图或可视化效果",
  "robot-simulation": "搭建与运行机器人仿真",
  sendcutsend: "为 SendCutSend 准备激光切割文件",
  "post-acceptance": "论文录用后的收尾与材料整理",
  cad: "CAD 建模与图纸处理",
  fea: "有限元分析仿真",
  "agent-identifier": "识别和描述当前 agent 的身份能力",
  "sci-skills": "科研论文全流程技能合集入口",
  "sci-skills-academic-polishing": "学术英语润色，提升表达准确度",
  "sci-skills-aigc-authorial-rewriting": "把 AI 生成稿改写成人味学术表达",
  "sci-skills-data-availability": "撰写论文数据可用性声明",
  "sci-skills-journal-recommendation": "根据论文内容匹配合适期刊",
  "sci-skills-literature-search": "系统检索并整理文献",
  "sci-skills-manuscript-writing": "按期刊结构撰写论文稿件",
  "sci-skills-paper-deep-reading": "深读论文并提炼方法与要点",
  "sci-skills-paper-presentation": "把论文做成组会或答辩 PPT",
  "sci-skills-presubmission-review": "投稿前模拟同行评审自查",
  "sci-skills-reviewer-response": "撰写审稿意见回复信",
  "sci-skills-scientific-figures": "科研绘图与图注规范",
  "sci-skills-statistical-reporting": "规范报告统计结果",
  "sci-skills-web-data-acquisition": "从网页采集研究数据",
};

const SOURCES = [
  { key: "dsh", dir: () => join(process.env.DSH_HOME || join(homedir(), ".dsh"), "skills") },
  { key: "codex", dir: () => join(homedir(), ".codex", "skills") },
  { key: "agents", dir: () => join(homedir(), ".agents", "skills") },
  { key: "ccswitch", dir: () => join(homedir(), ".cc-switch", "skills") },
];

async function readFrontmatter(file: string): Promise<Record<string, unknown>> {
  try {
    const text = await readFile(file, "utf8");
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return {};
    const data = parseYaml(match[1]);
    return data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function wordHits(haystack: string, word: string): boolean {
  if (/^[a-z0-9]+$/.test(word) && word.length <= 3) {
    return new RegExp("(?:^|[^a-z0-9])" + word + "(?:$|[^a-z0-9])").test(haystack);
  }
  return haystack.includes(word);
}
function classify(name: string, description: string): string {
  const nameL = name.toLowerCase();
  const descL = description.toLowerCase();
  const override = CATEGORY_OVERRIDES[nameL];
  if (override) return override;
  let bestId = "general";
  let bestScore = 0;
  for (const rule of CATEGORY_RULES) {
    let score = 0;
    for (const word of rule.words) {
      const w = word.toLowerCase();
      if (wordHits(nameL, w)) score += 4;
      if (wordHits(descL, w)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = rule.id;
    }
  }
  return bestId;
}
const CATEGORY_OVERRIDES: Record<string, string> = {
  "openmotion": "coding",
  "git-workflow": "coding",
  "orca-cli": "coding",
  "lceda-layout-skill": "design",
  "sendcutsend": "design",
  "architecture-design": "design",
  "expression-skill": "writing",

  "sci-skills": "writing",
  "sci-skills-academic-polishing": "writing",
  "sci-skills-aigc-authorial-rewriting": "writing",
  "sci-skills-data-availability": "writing",
  "sci-skills-journal-recommendation": "writing",
  "sci-skills-literature-search": "knowledge",
  "sci-skills-manuscript-writing": "writing",
  "sci-skills-paper-deep-reading": "knowledge",
  "sci-skills-paper-presentation": "design",
  "sci-skills-presubmission-review": "writing",
  "sci-skills-reviewer-response": "writing",
  "sci-skills-scientific-figures": "design",
  "sci-skills-statistical-reporting": "research",
  "sci-skills-web-data-acquisition": "research",
  "zotero-obsidian-bridge": "knowledge",
  "obsidian-literature-workflow": "knowledge",
  "obsidian-source-ingestion": "knowledge",
  "obsidian-project-kb-core": "knowledge",
  "obsidian-kb-artifacts": "knowledge",
  defuddle: "knowledge",
  "find-skills": "ops",
  "skill-development": "ops",
  "skill-improver": "ops",
  "skill-quality-reviewer": "ops",
  "mcp-integration": "ops",
  "agent-output-spec": "docs",
  "disk-hygiene": "ops",
  "grill-me": "general",
};

function badgeFor(name: string, category: string): string {
  if (BADGES[name]) return BADGES[name];
  const cat = CATEGORIES.find((item) => item.id === category);
  const head = name.split("-")[0] || name;
  return cat ? cat.zh + "·" + head : head;
}

function purposeFor(dir: string, rawName: string, description: string, category: string): string {
  const hit = PURPOSE_ZH[dir] ?? PURPOSE_ZH[rawName];
  if (hit) return hit;
  const first = description.split(/(?<=[.!?。！？])\s/)[0] ?? "";
  const clipped = first.length > 90 ? first.slice(0, 90) + "…" : first;
  if (clipped) return clipped;
  const cat = CATEGORIES.find((item) => item.id === category);
  return "用于" + (cat?.zh ?? "通用") + "相关任务的技能";
}

export async function collectSkills(): Promise<{ skills: SkillRecord[]; categories: SkillCategory[] }> {
  const byName = new Map<string, SkillRecord>();
  for (const source of SOURCES) {
    let entries: string[] = [];
    try {
      entries = (await readdir(source.dir(), { withFileTypes: true }))
        .filter((entry) => (entry.isDirectory() || entry.isSymbolicLink()) && !entry.name.startsWith("."))
        .map((entry) => entry.name);
    } catch {
      continue;
    }
    for (const dir of entries) {
      const dirPath = join(source.dir(), dir);
      const fm = await readFrontmatter(join(dirPath, "SKILL.md"));
      const rawName = typeof fm.name === "string" && fm.name.trim() ? fm.name.trim() : dir;
      const key = rawName.toLowerCase();
      const description =
        typeof fm.description === "string" ? fm.description.trim().replace(/\s+/g, " ") : "";
      const existing = byName.get(key);
      if (existing) {
        if (!existing.sources.includes(source.key)) existing.sources.push(source.key);
        if (!existing.description && description) existing.description = description;
        continue;
      }
      const category = classify(dir, description);
      byName.set(key, {
        name: rawName,
        description,
        badge: badgeFor(dir, category),
        category,
        sources: [source.key],
        path: dirPath,
        purposeZh: purposeFor(dir, rawName, description, category),
      });
    }
  }
  const order = new Map(CATEGORIES.map((category, index) => [category.id, index]));
  const skills = [...byName.values()].sort((a, b) => {
    const diff = (order.get(a.category) ?? 99) - (order.get(b.category) ?? 99);
    if (diff !== 0) return diff;
    const aDsh = a.sources.includes("dsh") ? 0 : 1;
    const bDsh = b.sources.includes("dsh") ? 0 : 1;
    return aDsh !== bDsh ? aDsh - bDsh : a.name.localeCompare(b.name);
  });
  return { skills, categories: CATEGORIES };
}

const CATEGORY_TRIGGERS: Record<string, string[]> = {
  design: ["ppt", "演示", "幻灯片", "图表", "绘图", "配色", "海报", "设计"],
  writing: ["论文", "写作", "润色", "投稿", "审稿", "专利", "摘要", "文稿"],
  research: ["调研", "实验", "分析", "统计", "数据", "选题", "文献综述"],
  knowledge: ["文献", "知识库", "笔记", "obsidian", "zotero", "阅读"],
  docs: ["文档", "表格", "excel", "pdf", "归档", "整理"],
  coding: ["代码", "调试", "bug", "开发", "测试", "重构", "审查", "git", "插件"],
  ops: ["磁盘", "清理", "mcp", "编排", "运维", "技能"],
};

function scoreSkill(skill: SkillRecord, query: string): number {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return 0;
  const haystack = (skill.name + " " + skill.description + " " + skill.badge + " " + skill.purposeZh).toLowerCase();
  let score = haystack.includes(normalized) ? 3 : 0;
  const tokens = normalized.split(/[\s,，、;；:：/]+/).filter((token) => token.length > 1);
  for (const token of tokens) {
    if (haystack.includes(token)) score += 2;
  }
  const triggers = CATEGORY_TRIGGERS[skill.category] || [];
  for (const trigger of triggers) {
    if (normalized.includes(trigger.toLowerCase())) {
      score += 2;
      if (haystack.includes(trigger.toLowerCase())) score += 3;
    }
  }
  return score;
}

export async function recommendSkills(query: string, limit = 8) {
  const { skills, categories } = await collectSkills();
  const lim = Math.min(Math.max(Number(limit) || 8, 1), 20);
  const categoryZh = new Map(categories.map((category) => [category.id, category.zh]));
  const ranked = skills
    .map((skill) => ({ skill, score: scoreSkill(skill, query) }))
    .sort((a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name));
  const candidates = ranked
    .filter((item) => item.score > 0)
    .slice(0, lim)
    .map((item) => ({
      name: item.skill.name,
      badge: item.skill.badge,
      category: item.skill.category,
      categoryZh: categoryZh.get(item.skill.category) ?? item.skill.category,
      description: item.skill.description,
      purposeZh: item.skill.purposeZh,
      sources: item.skill.sources,
      path: item.skill.path,
      score: item.score
    }));
  return { stage: "m1", total: skills.length, candidates };
}

export const name = "dsh-skill-radar";
export const inject = ["tools"];

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function registerRoutes(ctx: any) {
  if (typeof ctx.inject !== "function") return;
  ctx.inject(["connection"], (connCtx: any) => {
    const connection = connCtx.connection ?? (typeof connCtx.get === "function" ? connCtx.get("connection") : undefined);
    if (!connection?.fetch?.register) return;
    const handler = async () => {
      try {
        const data = await collectSkills();
        return jsonResponse({ ok: true, data });
      } catch (error) {
        return jsonResponse({ ok: false, error: String(error) }, 500);
      }
    };
    const register = () =>
      connection.fetch.register({
        path: "/api/skill-radar/skills",
        methods: ["GET"],
        requestBody: "buffered",
        fetch: handler,
      });
    if (typeof connCtx.effect === "function") {
      connCtx.effect(register, "skill-radar skills route");
    } else {
      register();
    }
  });
}

export function apply(ctx: any) {
  registerRoutes(ctx);
  const registerTool = () =>
    ctx.tools.register({
      name: "recommend_skills",
      description:
        "List locally installed agent skills that match a user task or project description. Scans dsh/codex/agents/cc-switch skill libraries, dedupes by skill name, and scores by bilingual category keywords. Full stage chains and project node maps land in later milestones.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "User task or project description, Chinese or English."
          },
          limit: {
            type: "number",
            description: "Maximum number of candidates to return. Default 8, max 20."
          }
        },
        required: ["query"],
        additionalProperties: false
      },
      output: {
        schema: { type: "object" },
        render: (_args: any, value: any) => {
          const candidates = Array.isArray(value?.candidates) ? value.candidates : [];
          const lines = candidates.map(
            (candidate: any) =>
              "- [" +
              candidate.categoryZh +
              "] " +
              candidate.name +
              " (" +
              candidate.badge +
              ")" +
              (candidate.purposeZh ? " — " + candidate.purposeZh : "")
          );
          const header =
            "skill-radar: matched " + candidates.length + "/" + String(value?.total ?? 0) + " skills.";
          return [{ type: "text", text: lines.length ? header + "\n" + lines.join("\n") : header }];
        }
      },
      async execute(args: any) {
        return recommendSkills(String(args?.query ?? ""), Number(args?.limit) || 8);
      },
      presentCall(args: any) {
        return {
          card: "generic",
          title: "Skill Radar",
          kind: "search",
          rawInput: args?.query ? String(args.query) : undefined
        };
      }
    });
  if (typeof ctx.effect === "function") {
    ctx.effect(registerTool, "skill-radar recommend_skills tool");
  } else {
    registerTool();
  }
}







