import { homedir } from "node:os";
import { mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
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
  /** 适用对象，可由 LLM 精修层补充。 */
  audience?: string;
  /** 是否应用了用户级精修覆盖层。 */
  refined?: boolean;
}

export interface SkillRefinement {
  badge?: string;
  purposeZh?: string;
  audience?: string;
  category?: string;
  updatedAt?: string;
  model?: string;
}

export type RefinementMap = Record<string, SkillRefinement>;

export interface RefinePrompt {
  system: string;
  user: string;
  skills: Array<{ name: string; description: string; badge: string; purposeZh: string; category: string }>;
}

export interface SkillSource {
  key: string;
  dir: string | (() => string);
}

export interface NativeSkillSummary {
  name?: string;
  description?: string;
  whenToUse?: string;
  path?: string;
  provider?: string;
}

export type NativeSkillProvider = () => Promise<NativeSkillSummary[]> | NativeSkillSummary[];

export interface CollectSkillsOptions {
  sources?: SkillSource[];
  native?: NativeSkillProvider | null;
  nativeSourceKey?: string;
  projectDir?: string;
  /** 直接传入的精修覆盖层；优先级高于 refineFile。 */
  refinements?: RefinementMap;
  /** 精修覆盖层 JSON 文件路径；传空字符串可禁用覆盖层。 */
  refineFile?: string;
}

export interface ChainCandidate {
  name: string;
  badge: string;
  category: string;
  categoryZh: string;
  purposeZh: string;
  audience?: string;
  sources: string[];
  path: string;
  score: number;
}

export interface ChainSkill {
  name: string;
  badge: string;
  category: string;
  categoryZh: string;
  purposeZh: string;
  audience?: string;
  sources: string[];
  score: number;
  role: "primary" | "backup";
}

export interface ChainStage {
  id: string;
  title: string;
  hint: string;
  output: string;
  acceptance: string;
  wake: string;
  skills: ChainSkill[];
}

export interface Recommendation {
  stage: "m3";
  template: string;
  total: number;
  chain: ChainStage[];
  candidates: ChainCandidate[];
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

export const SOURCE_LABELS: Record<string, string> = {
  dsh: "DSH",
  codex: "Codex",
  agents: "Agents",
  ccswitch: "cc-switch",
  claude: "Claude",
  cursor: "Cursor",
  windsurf: "Windsurf",
  opencode: "OpenCode",
  roo: "Roo",
  cline: "Cline",
};

export const TEMPLATE_LABELS: Record<string, string> = {
  paper: "论文",
  ppt: "演示",
  coding: "开发",
  knowledge: "知识库",
  docs: "文档",
  general: "通用",
};

export function sourceLabel(key: string): string {
  return SOURCE_LABELS[key] ?? key;
}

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
  "diagnose-windows-sandbox-acl": "Windows ACL",
  "disk-hygiene": "磁盘体检",
  "dsh-badge": "DSH 徽章",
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
  "office": "Office 套件",
  "office-docx": "Word 文档",
  "office-pptx": "PPT 演示",
  "office-xlsx": "Excel 表格",
  "official-plugins": "官方插件",
  "personalized-pages": "个性化页面",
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
  "office": "读写、转换和计算 Office 文件与 PDF",
  "office-docx": "创建、读取、编辑并校验 Word 文档",
  "office-pptx": "创建、读取、编辑并校验 PowerPoint 演示文稿",
  "office-xlsx": "读取、创建、编辑并校验 Excel 工作簿",
  "diagnose-windows-sandbox-acl": "诊断并修复 Windows 沙箱路径访问权限问题",
  "dsh-badge": "在文档、PR 或合并请求中添加 dsh 徽章",
  "official-plugins": "查询 DSH 官方可选插件与能力",
  "personalized-pages": "规划当前应用内的页面、标签或小工具",
};

const GLOBAL_SOURCES: SkillSource[] = [
  { key: "dsh", dir: () => join(process.env.DSH_HOME || join(homedir(), ".dsh"), "skills") },
  { key: "codex", dir: () => join(homedir(), ".codex", "skills") },
  { key: "agents", dir: () => join(homedir(), ".agents", "skills") },
  { key: "ccswitch", dir: () => join(homedir(), ".cc-switch", "skills") },
  { key: "claude", dir: () => join(homedir(), ".claude", "skills") },
  { key: "cursor", dir: () => join(homedir(), ".cursor", "skills") },
  { key: "windsurf", dir: () => join(homedir(), ".windsurf", "skills") },
  { key: "opencode", dir: () => join(homedir(), ".config", "opencode", "skills") },
  { key: "roo", dir: () => join(homedir(), ".roo", "skills") },
  { key: "cline", dir: () => join(homedir(), ".cline", "skills") },
];

const PROJECT_SKILL_DIRS: Array<{ key: string; segments: string[] }> = [
  { key: "claude", segments: [".claude", "skills"] },
  { key: "codex", segments: [".codex", "skills"] },
  { key: "agents", segments: [".agents", "skills"] },
  { key: "cursor", segments: [".cursor", "skills"] },
  { key: "windsurf", segments: [".windsurf", "skills"] },
  { key: "opencode", segments: [".opencode", "skills"] },
  { key: "roo", segments: [".roo", "skills"] },
  { key: "cline", segments: [".cline", "skills"] },
];

export function defaultSkillSources(options: { projectDir?: string } = {}): SkillSource[] {
  const projectSources: SkillSource[] = options.projectDir
    ? PROJECT_SKILL_DIRS.map(({ key, segments }) => ({
        key,
        dir: join(options.projectDir as string, ...segments),
      }))
    : [];
  return [...projectSources, ...GLOBAL_SOURCES];
}

function isInsideDir(file: string, dir: string): boolean {
  const rel = relative(resolve(dir), resolve(file));
  return Boolean(rel) && !rel.startsWith("..") && !isAbsolute(rel);
}

function sourceKeyForPath(filePath: string | undefined, sources: SkillSource[], fallback = "dsh"): string {
  if (!filePath) return fallback;
  for (const source of sources) {
    const dir = typeof source.dir === "function" ? source.dir() : source.dir;
    try {
      if (isInsideDir(filePath, dir)) return source.key;
    } catch {
      // Ignore a source directory that cannot be resolved.
    }
  }
  return fallback;
}

async function readFrontmatter(file: string): Promise<Record<string, unknown> | null> {
  try {
    const text = await readFile(file, "utf8");
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return {};
    const data = parseYaml(match[1]);
    return data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  } catch {
    return null;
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
  "cad": "design",
  "post-acceptance": "writing",
  "nature-data": "research",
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
  "doc-coauthoring": "docs",
  "planning-with-files": "general",
  "verification-loop": "coding",
  "disk-hygiene": "ops",
  "grill-me": "general",
  "grill-me-skill-main": "general",
  "office": "docs",
  "office-docx": "docs",
  "office-pptx": "design",
  "office-xlsx": "docs",
  "diagnose-windows-sandbox-acl": "ops",
  "dsh-badge": "docs",
  "official-plugins": "ops",
  "personalized-pages": "coding",
};

function badgeFor(name: string, category: string, rawName?: string): string {
  if (BADGES[name]) return BADGES[name];
  if (rawName && BADGES[rawName]) return BADGES[rawName];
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

export async function collectSkills(
  options: CollectSkillsOptions = {}
): Promise<{ skills: SkillRecord[]; categories: SkillCategory[] }> {
  const sources = options.sources ?? defaultSkillSources({ projectDir: options.projectDir });
  const native = options.native ?? null;
  const nativeSourceKey = options.nativeSourceKey ?? "dsh";
  const byName = new Map<string, SkillRecord>();

  for (const source of sources) {
    const sourceDir = typeof source.dir === "function" ? source.dir() : source.dir;
    let entries: string[] = [];
    try {
      entries = (await readdir(sourceDir, { withFileTypes: true }))
        .filter((entry) => (entry.isDirectory() || entry.isSymbolicLink()) && !entry.name.startsWith("."))
        .map((entry) => entry.name);
    } catch {
      continue;
    }
    for (const dir of entries) {
      const dirPath = join(sourceDir, dir);
      const fm = await readFrontmatter(join(dirPath, "SKILL.md"));
      if (!fm) continue;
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
        badge: badgeFor(dir, category, rawName),
        category,
        sources: [source.key],
        path: dirPath,
        purposeZh: purposeFor(dir, rawName, description, category),
      });
    }
  }

  if (native) {
    let nativeSummaries: NativeSkillSummary[] = [];
    try {
      const list = await native();
      if (Array.isArray(list)) nativeSummaries = list;
    } catch {
      nativeSummaries = [];
    }
    for (const summary of nativeSummaries) {
      const name = typeof summary.name === "string" ? summary.name.trim() : "";
      if (!name) continue;
      const key = name.toLowerCase();
      const description = String(summary.description ?? summary.whenToUse ?? "")
        .trim()
        .replace(/\s+/g, " ");
      const filePath = typeof summary.path === "string" ? summary.path : "";
      const dir = filePath
        ? basename(filePath) === "SKILL.md"
          ? basename(dirname(filePath))
          : basename(filePath)
        : name;
      const sourceKey = sourceKeyForPath(filePath, sources, nativeSourceKey);
      const existing = byName.get(key);
      if (existing) {
        if (!existing.sources.includes(sourceKey)) existing.sources.push(sourceKey);
        if (!existing.description && description) existing.description = description;
        continue;
      }
      const category = classify(dir, description);
      byName.set(key, {
        name,
        description,
        badge: badgeFor(dir, category, name),
        category,
        sources: [sourceKey],
        path: filePath || nativeSourceKey + ":" + name,
        purposeZh: purposeFor(dir, name, description, category),
      });
    }
  }

  const refinements =
    options.refinements ?? (options.refineFile ? loadRefinements(options.refineFile) : undefined);
  if (refinements) {
    const normalized = normalizeRefinementMap(refinements as Record<string, unknown>);
    for (const [key, skill] of byName) {
      const entry = normalized[key];
      if (!entry) continue;
      if (entry.badge) skill.badge = entry.badge;
      if (entry.purposeZh) skill.purposeZh = entry.purposeZh;
      if (entry.audience) skill.audience = entry.audience;
      if (entry.category && CATEGORIES.some((category) => category.id === entry.category)) {
        skill.category = entry.category;
      }
      skill.refined = true;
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

export function scoreSkill(skill: SkillRecord, query: string): number {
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


interface StageSpec {
  id: string;
  title: string;
  hint: string;
  categories: string[];
  keywords: string[];
  preferred?: string[];
  avoid?: string[];
  output: string;
  acceptance: string;
}

export const STAGE_TEMPLATES: Record<string, StageSpec[]> = {
  paper: [
    { id: "topic", title: "选题与检索", hint: "确定问题，检索并整理文献", categories: ["research", "knowledge"], keywords: ["选题", "文献", "检索", "ideation", "literature", "research", "survey"], output: "选题说明、检索式与文献清单", acceptance: "研究问题、受众与创新点明确；关键文献可追溯" },
    { id: "data", title: "数据与分析", hint: "实验、数据处理与统计", categories: ["research"], keywords: ["实验", "数据", "分析", "统计", "data", "analysis", "statistic", "kaggle"], output: "数据处理记录、图表与统计结论", acceptance: "统计口径一致、结果可复现、结论有证据" },
    { id: "write", title: "撰写与润色", hint: "成稿、改写与语言润色", categories: ["writing"], keywords: ["写作", "润色", "论文", "manuscript", "writing", "polish", "draft"], output: "章节初稿与修改记录", acceptance: "结构完整、论证连贯、引用与术语一致" },
    { id: "figure", title: "图表与呈现", hint: "出版级图表与汇报材料", categories: ["design"], keywords: ["图表", "绘图", "figure", "chart", "presentation", "ppt"], output: "出版级图表与图注", acceptance: "分辨率、字体和配色符合目标期刊；图注自洽" },
    { id: "submit", title: "投稿与复审", hint: "自查、投稿与回复审稿", categories: ["writing"], keywords: ["投稿", "审稿", "review", "response", "patent", "nsfc"], output: "投稿包与审稿回复草稿", acceptance: "格式、声明和附件齐全；审稿意见逐条回应" }
  ],
  ppt: [
    { id: "outline", title: "内容梳理", hint: "搭大纲、定主线与叙事", categories: ["writing", "design", "docs"], keywords: ["大纲", "内容", "outline", "story", "结构", "文档", "共写", "draft"], preferred: ["doc-coauthoring", "planning-with-files"], avoid: ["sci-skills-journal-recommendation", "writing-anti-ai", "paper2patent", "sci-skills-manuscript-writing", "nature-writing", "latex-conference-template-organizer"], output: "故事线、目录与逐页提纲", acceptance: "主线清楚、受众与时长匹配；每页只表达一个重点" },
    { id: "design", title: "视觉设计", hint: "配色、版式与模板", categories: ["design"], keywords: ["设计", "配色", "模板", "design", "theme", "layout", "ppt", "slide"], avoid: ["pcb", "cad", "engineering-drawing", "fea", "lceda-layout-skill", "robot-simulation", "print3d", "sendcutsend", "render", "architecture-design", "frontend-design", "ui-ux-pro-max"], output: "视觉规范与模板", acceptance: "版式统一、层级清晰、关键数据可读" },
    { id: "build", title: "生成与打磨", hint: "产出幻灯片并逐页优化", categories: ["design", "docs"], keywords: ["ppt", "slide", "presentation", "deck"], preferred: ["ppt-master", "ai-image-prompts-skill", "gzr-nsfc-ppt"], output: "完整幻灯片与素材包", acceptance: "全页完成、无溢出错位；图表与文字一致" },
    { id: "script", title: "讲稿与交付", hint: "讲稿、备注与最终交付", categories: ["writing", "docs"], keywords: ["讲稿", "备注", "script", "speaker", "汇报", "交付", "output"], preferred: ["expression-skill", "agent-output-spec", "doc-coauthoring"], avoid: ["citation-verification", "sci-skills-manuscript-writing", "nature-writing", "ml-paper-writing", "paper-self-review", "review-response", "sci-skills-reviewer-response"], output: "讲稿、备注与交付包", acceptance: "能在目标时长讲完、过渡自然；文件命名和格式合规" }
  ],
  coding: [
    { id: "clarify", title: "需求澄清", hint: "把目标、边界和验收问清楚", categories: ["general", "coding", "docs"], keywords: ["需求", "澄清", "grill", "spec", "plan"], preferred: ["grill-me", "planning-with-files"], avoid: ["bug-detective", "plugin-structure"], output: "需求说明、边界与验收清单", acceptance: "目标、非目标、约束和验收标准都可执行" },
    { id: "design", title: "方案设计", hint: "架构、接口与插件结构", categories: ["coding", "design"], keywords: ["架构", "设计", "plugin", "architecture", "api"], preferred: ["plugin-structure", "architecture-design", "orchestration"], output: "技术方案、接口与任务拆分", acceptance: "关键模块、数据流、失败路径和依赖明确" },
    { id: "build", title: "编码实现", hint: "写代码、接依赖、跑通主流程", categories: ["coding"], keywords: ["开发", "编码", "coding", "implement", "build"], preferred: ["daily-coding", "frontend-design", "plugin-structure"], output: "可运行实现与变更说明", acceptance: "主流程跑通、关键路径有错误处理、无无关改动" },
    { id: "test", title: "测试验证", hint: "复现问题、测试与回归", categories: ["coding"], keywords: ["测试", "调试", "bug", "test", "verification", "debug"], output: "测试记录与缺陷清单", acceptance: "核心场景通过、失败可复现、回归范围明确" },
    { id: "ship", title: "审查与交付", hint: "代码审查、提交与产出规范", categories: ["coding", "ops"], keywords: ["审查", "review", "git", "output", "交付"], preferred: ["git-workflow", "agent-output-spec", "code-review-excellence"], output: "审查结论、提交与交付说明", acceptance: "差异可审查、构建通过、文档与版本信息完整" }
  ],
  knowledge: [
    { id: "ingest", title: "采集入库", hint: "抓取资料并清洗入库", categories: ["knowledge"], keywords: ["采集", "入库", "source", "ingest", "web"], output: "原始资料、元数据与入库记录", acceptance: "来源可追溯、去重完成、命名和目录规范" },
    { id: "connect", title: "整理连接", hint: "做笔记、建索引、连知识", categories: ["knowledge"], keywords: ["整理", "笔记", "note", "link", "obsidian", "zotero"], output: "知识库索引、笔记与双向链接", acceptance: "主题结构清楚、关键概念有链接、无孤立条目" },
    { id: "produce", title: "产出复用", hint: "综述、报告与可复用产物", categories: ["knowledge", "writing"], keywords: ["产出", "综述", "artifact", "summary", "report"], preferred: ["results-report", "obsidian-kb-artifacts"], output: "综述或报告与可复用产物", acceptance: "结论有出处、结构可复用、导出格式可用" }
  ],
  docs: [
    { id: "plan", title: "结构规划", hint: "定结构、大纲与交付格式", categories: ["docs", "writing", "general"], keywords: ["结构", "大纲", "outline", "spec", "文档", "报告", "排版"], preferred: ["planning-with-files", "doc-coauthoring", "agent-output-spec"], avoid: ["latex-conference-template-organizer", "paper2patent", "writing-anti-ai", "sci-skills-manuscript-writing", "nature-writing", "paper-self-review"], output: "文档大纲、受众与格式规范", acceptance: "结构完整、范围明确、交付格式确定" },
    { id: "build", title: "生成整理", hint: "文档、表格与归档整理", categories: ["docs"], keywords: ["文档", "表格", "excel", "pdf", "document", "spreadsheet", "整理", "报告", "归档"], preferred: ["doc-coauthoring", "agent-output-spec", "spreadsheets", "documents", "pdf"], avoid: ["latex-conference-template-organizer", "paper2patent", "writing-anti-ai", "sci-skills-manuscript-writing", "nature-writing", "paper-self-review", "review-response"], output: "文档或表格成品", acceptance: "内容齐全、样式统一、数据和引用准确" },
    { id: "check", title: "校对交付", hint: "校对、规范与最终验收", categories: ["docs", "writing"], keywords: ["校对", "规范", "output", "review", "验收", "交付"], preferred: ["expression-skill", "agent-output-spec", "doc-coauthoring"], avoid: ["writing-anti-ai", "latex-conference-template-organizer", "paper2patent", "sci-skills-manuscript-writing", "nature-writing", "sci-skills-academic-polishing", "paper-self-review", "review-response", "ml-paper-writing"], output: "校对记录与最终交付包", acceptance: "错漏清零、命名规范、可打开且版本明确" }
  ],
  general: [
    { id: "clarify", title: "澄清需求", hint: "先明确目标和约束", categories: ["general", "ops"], keywords: ["需求", "clarity", "plan", "grill"], preferred: ["grill-me", "planning-with-files"], avoid: ["paper2patent", "latex-conference-template-organizer", "writing-anti-ai"], output: "目标、约束与验收清单", acceptance: "范围明确、关键决策有依据" },
    { id: "execute", title: "执行任务", hint: "选择合适技能推进主线", categories: [], keywords: ["计划", "规划", "安排", "执行", "推进", "plan", "schedule"], preferred: ["orchestration", "planning-with-files"], avoid: ["paper2patent", "latex-conference-template-organizer", "writing-anti-ai", "sci-skills-manuscript-writing", "nature-writing", "paper-self-review", "ml-paper-writing", "review-response"], output: "任务产物与过程记录", acceptance: "产物满足目标、关键步骤可复现" },
    { id: "verify", title: "验证交付", hint: "检查结果并规范产出", categories: ["ops", "docs"], keywords: ["验证", "test", "output", "review", "交付"], preferred: ["agent-output-spec", "verification-loop", "orchestration"], avoid: ["paper2patent", "latex-conference-template-organizer", "writing-anti-ai", "sci-skills-manuscript-writing", "nature-writing"], output: "验收记录与最终交付", acceptance: "结果可验证、风险已说明、文件完整" }
  ]
};

function pickTemplate(query: string): string {
  const q = query.toLowerCase();
  if (/插件|代码|开发|调试|bug|plugin|api|git|测试|编程|重构|coding|web|page|site|frontend|backend|landing|deploy/.test(q)) return "coding";
  if (/ppt|演示|幻灯片|汇报|答辩|slide|presentation|deck/.test(q)) return "ppt";
  if (/知识库|笔记|obsidian|zotero|文献管理|knowledge|vault|wiki|notes?/.test(q)) return "knowledge";
  if (/论文|paper|manuscript|投稿|期刊|文献|research|审稿|patent|nsfc|nsf\b|grant|proposal|thesis|dissertation|journal|academic/.test(q)) return "paper";
  if (/文档|表格|excel|pdf|报告|归档|整理|document|spreadsheet|doc\b|report|sheet/.test(q)) return "docs";
  return "general";
}

function tokenize(text: string): string[] {
  const lower = text.toLowerCase();
  const ascii = lower.match(/[a-z0-9][a-z0-9+#._-]*/g) ?? [];
  const cjkRuns = lower.match(/[\u4e00-\u9fff]+/g) ?? [];
  const out = [...ascii];
  for (const run of cjkRuns) {
    out.push(run);
    for (let i = 0; i < run.length - 1; i++) out.push(run.slice(i, i + 2));
  }
  return out;
}

function skillDoc(skill: SkillRecord): string {
  return [skill.name, skill.name, skill.name, skill.badge, skill.badge, skill.purposeZh, skill.purposeZh, skill.description].join(" ");
}

export function bm25Scores(skills: SkillRecord[], query: string): number[] {
  const docs = skills.map((skill) => tokenize(skillDoc(skill)));
  const avg = docs.reduce((sum, doc) => sum + doc.length, 0) / Math.max(docs.length, 1);
  const df = new Map<string, number>();
  for (const doc of docs) for (const term of new Set(doc)) df.set(term, (df.get(term) ?? 0) + 1);
  const terms = [...new Set(tokenize(query))];
  const n = skills.length;
  return docs.map((doc) => {
    const tf = new Map<string, number>();
    for (const term of doc) tf.set(term, (tf.get(term) ?? 0) + 1);
    let score = 0;
    for (const term of terms) {
      const f = tf.get(term) ?? 0;
      if (!f) continue;
      const docFreq = df.get(term) ?? 0;
      const idf = Math.log(1 + (n - docFreq + 0.5) / (docFreq + 0.5));
      const norm = 1 - 0.75 + 0.75 * (doc.length / Math.max(avg, 1));
      score += ((f * 2.2) / (f + 1.2 * norm)) * idf;
    }
    return score;
  });
}

function keywordHits(text: string, words: string[]): number {
  const lower = text.toLowerCase();
  let hits = 0;
  for (const word of words) if (lower.includes(word.toLowerCase())) hits += 1;
  return hits;
}

export async function recommendSkills(
  query: string,
  limit = 8,
  options: CollectSkillsOptions = {}
): Promise<Recommendation> {
  const { skills, categories } = await collectSkills(options);
  const lim = Math.min(Math.max(Number(limit) || 8, 1), 20);
  const categoryZh = new Map(categories.map((category) => [category.id, category.zh]));
  const bm = bm25Scores(skills, query);
  const weighted = skills.map((skill, index) => ({
    skill,
    index,
    score: bm[index] * 2 + scoreSkill(skill, query)
  }));
  const ranked = [...weighted].sort((a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name));
  const candidates = ranked
    .filter((item) => item.score > 0)
    .slice(0, lim)
    .map((item) => ({
      name: item.skill.name,
      badge: item.skill.badge,
      category: item.skill.category,
      categoryZh: categoryZh.get(item.skill.category) ?? item.skill.category,
      purposeZh: item.skill.purposeZh,
      audience: item.skill.audience,
      sources: item.skill.sources,
      path: item.skill.path,
      score: Math.round(item.score * 100) / 100
    }));

  const templateKey = pickTemplate(query);
  const used = new Set<string>();
  const chain = (STAGE_TEMPLATES[templateKey] ?? STAGE_TEMPLATES.general).map((stage) => {
    const scored = weighted.map((item) => {
      const text = item.skill.name + " " + item.skill.purposeZh;
      let score = item.score * 0.6;
      if (stage.categories.includes(item.skill.category)) score += 2;
      score += keywordHits(text, stage.keywords) * 5;
      if (stage.avoid?.some((name) => item.skill.name.toLowerCase() === name.toLowerCase())) score -= 40;
      return { ...item, score };
    });
    const preferredOrder = (stage.preferred ?? []).map((name) => name.toLowerCase());
    const preferredPool = preferredOrder.length
      ? scored.filter((item) => preferredOrder.includes(item.skill.name.toLowerCase()))
      : [];
    let pool: Array<(typeof scored)[number]>;
    if (preferredPool.length) {
      const rank = (item: (typeof scored)[number]) => preferredOrder.indexOf(item.skill.name.toLowerCase());
      pool = [...preferredPool].sort((a, b) => rank(a) - rank(b));
    } else {
      const inCategory = stage.categories.length
        ? scored.filter((item) => stage.categories.includes(item.skill.category))
        : scored;
      const base = inCategory.length
        ? inCategory
        : stage.categories.length
          ? scored.filter((item) => item.score >= 1)
          : scored;
      const fresh = base.filter((item) => !used.has(item.skill.name));
      pool = [...(fresh.length ? fresh : base)].sort(
        (a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name)
      );
    }
    const chosen = pool.slice(0, 2);
    for (const item of chosen) used.add(item.skill.name);
    const primary = chosen[0]?.skill;
    return {
      id: stage.id,
      title: stage.title,
      hint: stage.hint,
      output: stage.output,
      acceptance: stage.acceptance,
      wake: primary
        ? `现在进入「${stage.title}」阶段，请使用「${primary.badge}」(${primary.name})。目标：${stage.hint}；产出：${stage.output}；验收：${stage.acceptance}。`
        : `现在进入「${stage.title}」阶段。目标：${stage.hint}；产出：${stage.output}；验收：${stage.acceptance}。`,
      skills: chosen.map((item, skillIndex) => ({
        name: item.skill.name,
        badge: item.skill.badge,
        category: item.skill.category,
        categoryZh: categoryZh.get(item.skill.category) ?? item.skill.category,
        purposeZh: item.skill.purposeZh,
        audience: item.skill.audience,
        sources: item.skill.sources,
        score: Math.round(item.score * 100) / 100,
        role: skillIndex === 0 ? ("primary" as const) : ("backup" as const)
      }))
    };
  });

  return { stage: "m3", template: templateKey, total: skills.length, chain, candidates };
}

export function skillInvocation(skill: { name: string; badge: string; purposeZh?: string }): string {
  return "请使用「" + skill.badge + "」(" + skill.name + ")" + (skill.purposeZh ? "：" + skill.purposeZh : "");
}

export function findSkill(skills: SkillRecord[], query: string): SkillRecord | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  const exact = skills.find((skill) => skill.name.toLowerCase() === q);
  if (exact) return exact;
  const nameHit = skills.find((skill) => skill.name.toLowerCase().includes(q));
  if (nameHit) return nameHit;
  return skills.find(
    (skill) =>
      skill.badge.toLowerCase().includes(q) ||
      skill.purposeZh.toLowerCase().includes(q) ||
      skill.description.toLowerCase().includes(q)
  );
}

export function searchSkills(
  skills: SkillRecord[],
  query: string,
  limit = 8
): Array<{ skill: SkillRecord; score: number }> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const bm = bm25Scores(skills, trimmed);
  const lim = Math.min(Math.max(Number(limit) || 8, 1), 50);
  return skills
    .map((skill, index) => ({
      skill,
      score: Math.round((bm[index] * 2 + scoreSkill(skill, trimmed)) * 100) / 100,
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name))
    .slice(0, lim);
}

export function stageChecklist(
  stage: ChainStage,
  index: number,
  checked?: (stageId: string, skillName: string) => boolean
): string {
  const items = stage.skills.map((skill) => {
    const role = skill.role === "primary" ? "主选" : "备选";
    const mark = checked?.(stage.id, skill.name) ? "x" : " ";
    return "- [" + mark + "] " + role + " " + skill.badge + " (" + skill.name + ")";
  });
  return [
    index + 1 + ". " + stage.title,
    "   目标：" + stage.hint,
    ...items,
    "   唤醒：" + stage.wake,
    "   产出：" + stage.output,
    "   验收：" + stage.acceptance,
  ].join("\n");
}

export function buildChainChecklist(
  recommendation: Recommendation,
  goal = "",
  checked?: (stageId: string, skillName: string) => boolean
): string {
  const head = ["技能雷达 · 项目节点技能清单", goal.trim() ? "项目目标：" + goal.trim() : ""]
    .filter(Boolean)
    .join("\n\n");
  const body = recommendation.chain
    .map((stage, index) => stageChecklist(stage, index, checked))
    .join("\n\n");
  return body ? head + "\n\n" + body : head;
}

export function buildFlowPrompt(recommendation: Recommendation, goal: string): string {
  const templateName = TEMPLATE_LABELS[recommendation.template] ?? recommendation.template;
  const target = goal.trim() || "（填写项目目标）";
  const header =
    "请按下面的技能流程推进这个项目。\n\n" +
    "执行规则：\n" +
    "1. 每进入一个阶段，先用一行说明「当前阶段 + 使用的 skill + 目的」，再调用对应 skill。\n" +
    "2. 主选技能不适用时改用备选技能；替换技能时说明原因。\n" +
    "3. 每阶段结束按「验收」自检并汇报产出，再进入下一阶段。\n" +
    "4. 全部阶段结束后汇总：已完成产出、未完成项、风险。\n\n" +
    "项目目标：" + target + "\n" +
    "流程模板：" + templateName + "\n";
  const stages = recommendation.chain.map((stage, index) => {
    const lines = stage.skills.map((skill) => {
      const role = skill.role === "primary" ? "主选" : "备选";
      return (
        "- " +
        role +
        "：" +
        skill.badge +
        " (" +
        skill.name +
        ")" +
        (skill.purposeZh ? "：" + skill.purposeZh : "")
      );
    });
    return (
      "阶段 " +
      (index + 1) +
      "｜" +
      stage.title +
      "\n" +
      "- 目标：" +
      stage.hint +
      "\n" +
      (lines.length ? lines.join("\n") + "\n" : "") +
      "- 唤醒语：" +
      stage.wake +
      "\n" +
      "- 产出：" +
      stage.output +
      "\n" +
      "- 验收：" +
      stage.acceptance
    );
  });
  return header + "\n流程阶段：\n\n" + stages.join("\n\n");
}


// ---------------------------------------------------------------------------
// M4: 用户级精修覆盖层（不修改原始 SKILL.md）
// ---------------------------------------------------------------------------

export const REFINE_BATCH_SIZE = 25;

function cleanRefineText(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s"'\`“”‘’]+|[\s"'\`“”‘’]+$/g, "")
    .trim();
  if (!text) return undefined;
  return text.length > max ? text.slice(0, max).trim() : text;
}

function normalizeRefineCategory(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const query = value.trim().toLowerCase();
  if (!query) return undefined;
  const hit = CATEGORIES.find(
    (category) =>
      category.id === query ||
      category.zh.toLowerCase() === query ||
      category.en.toLowerCase() === query
  );
  if (hit) return hit.id;
  const partial = CATEGORIES.filter(
    (category) =>
      category.zh.toLowerCase().includes(query) ||
      category.en.toLowerCase().includes(query)
  );
  return partial.length === 1 ? partial[0].id : undefined;
}

export function normalizeRefinement(value: unknown): SkillRefinement | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const out: SkillRefinement = {};
  const badge = cleanRefineText(raw.badge, 16);
  if (badge) out.badge = badge;
  const purposeZh = cleanRefineText(raw.purposeZh ?? raw.purpose, 80);
  if (purposeZh) out.purposeZh = purposeZh;
  const audience = cleanRefineText(raw.audience ?? raw.target, 40);
  if (audience) out.audience = audience;
  const category = normalizeRefineCategory(raw.category);
  if (category) out.category = category;
  const updatedAt = cleanRefineText(raw.updatedAt, 40);
  if (updatedAt) out.updatedAt = updatedAt;
  const model = cleanRefineText(raw.model, 120);
  if (model) out.model = model;
  return out.badge || out.purposeZh || out.audience || out.category ? out : null;
}

export function normalizeRefinementMap(source: Record<string, unknown>): RefinementMap {
  const out: RefinementMap = {};
  for (const [key, value] of Object.entries(source ?? {})) {
    const name = String(key).trim().toLowerCase();
    if (!name) continue;
    const entry = normalizeRefinement(value);
    if (entry) out[name] = entry;
  }
  return out;
}

export function defaultRefinementFile(): string {
  const env = process.env.SKILL_RADAR_REFINE_FILE;
  if (env && env.trim()) return env.trim();
  return join(homedir(), ".skill-radar", "refinements.json");
}

export function loadRefinements(file = defaultRefinementFile()): RefinementMap {
  try {
    const raw = JSON.parse(readFileSync(file, "utf8"));
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const source =
      raw.refinements && typeof raw.refinements === "object" && !Array.isArray(raw.refinements)
        ? raw.refinements
        : raw;
    return normalizeRefinementMap(source as Record<string, unknown>);
  } catch {
    return {};
  }
}

export function saveRefinements(map: RefinementMap, file = defaultRefinementFile()): void {
  mkdirSync(dirname(file), { recursive: true });
  const payload = {
    version: 1,
    updatedAt: new Date().toISOString(),
    refinements: normalizeRefinementMap(map as Record<string, unknown>),
  };
  const temp = file + ".part";
  writeFileSync(temp, JSON.stringify(payload, null, 2) + "\n", "utf8");
  try {
    renameSync(temp, file);
  } catch {
    try {
      unlinkSync(file);
    } catch {
      // Target does not exist; rename below can proceed.
    }
    renameSync(temp, file);
  }
}

export function applyRefinements(skills: SkillRecord[], refinements: RefinementMap): SkillRecord[] {
  const normalized = normalizeRefinementMap(refinements as Record<string, unknown>);
  return skills.map((skill) => {
    const entry = normalized[skill.name.toLowerCase()];
    if (!entry) return skill;
    return {
      ...skill,
      badge: entry.badge ?? skill.badge,
      purposeZh: entry.purposeZh ?? skill.purposeZh,
      audience: entry.audience ?? skill.audience,
      category:
        entry.category && CATEGORIES.some((category) => category.id === entry.category)
          ? entry.category
          : skill.category,
      refined: true,
    };
  });
}

const REFINE_SYSTEM_PROMPT = [
  "你是智能体技能库的中文标签编辑。",
  "任务：为每个已安装 skill 生成更清晰的展示标签，让用户一眼看懂它的用途和适用对象。",
  "只根据给出的 name / description / 当前标签推断；不要编造描述里不存在的能力。描述为空或过短时保守表述。",
  "输出必须是严格 JSON，不要 Markdown 代码块，不要额外解释。格式：",
  '{"items":[{"name":"技能原名","badge":"徽章","purposeZh":"一句话中文用途","audience":"适用对象","category":"分类id"}]}',
  "要求：",
  "- badge：2~8 个中文字符（可含简短英文），简洁好记，不要和 name 完全重复，不使用换行或引号。",
  "- purposeZh：一句中文，约 20~50 字，说清「做什么 + 输出什么」，结尾不加句号。",
  "- audience：不超过 16 字，如「科研作者」「前端开发者」「论文投稿者」。",
  "- category：只能从以下 id 中选择：" + CATEGORIES.map((category) => category.id + "(" + category.zh + ")").join("、"),
  "- 每个输入技能必须返回且只返回一次；name 必须与输入完全一致。",
].join("\n");

export function buildRefinePrompt(skills: SkillRecord[]): RefinePrompt {
  const items = skills.map((skill) => ({
    name: skill.name,
    description: skill.description.length > 400 ? skill.description.slice(0, 400) + "…" : skill.description,
    badge: skill.badge,
    purposeZh: skill.purposeZh,
    category: skill.category,
  }));
  const user = ["请为下面这批技能生成中文展示标签，返回 JSON：", JSON.stringify(items, null, 2)].join("\n");
  return { system: REFINE_SYSTEM_PROMPT, user, skills: items };
}

export interface RefineParseResult {
  applied: Array<{ name: string; refinement: SkillRefinement }>;
  skipped: Array<{ name: string; reason: string }>;
}

function extractJsonCandidates(text: string): string[] {
  const out: string[] = [];
  const trimmed = text.trim();
  if (!trimmed) return out;
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) out.push(trimmed);
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) out.push(fenced[1].trim());
  const firstObj = trimmed.indexOf("{");
  const lastObj = trimmed.lastIndexOf("}");
  if (firstObj >= 0 && lastObj > firstObj) out.push(trimmed.slice(firstObj, lastObj + 1));
  const firstArr = trimmed.indexOf("[");
  const lastArr = trimmed.lastIndexOf("]");
  if (firstArr >= 0 && lastArr > firstArr) out.push(trimmed.slice(firstArr, lastArr + 1));
  return [...new Set(out)];
}

export function parseRefineResponse(text: string, skills: SkillRecord[]): RefineParseResult {
  const byName = new Map(skills.map((skill) => [skill.name.toLowerCase(), skill]));
  let data: unknown;
  for (const candidate of extractJsonCandidates(text)) {
    try {
      data = JSON.parse(candidate);
      break;
    } catch {
      // Try the next candidate shape.
    }
  }
  if (data === undefined) {
    return { applied: [], skipped: [{ name: "*", reason: "响应不是合法 JSON" }] };
  }
  let entries: Array<{ name: string; value: unknown }> = [];
  if (Array.isArray(data)) {
    entries = data.map((item) => ({ name: String((item as Record<string, unknown> | null)?.name ?? ""), value: item }));
  } else if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.items)) {
      entries = obj.items.map((item) => ({
        name: String((item as Record<string, unknown> | null)?.name ?? ""),
        value: item,
      }));
    } else if (obj.skills && typeof obj.skills === "object" && !Array.isArray(obj.skills)) {
      entries = Object.entries(obj.skills as Record<string, unknown>).map(([name, value]) => ({ name, value }));
    } else if (obj.refinements && typeof obj.refinements === "object" && !Array.isArray(obj.refinements)) {
      entries = Object.entries(obj.refinements as Record<string, unknown>).map(([name, value]) => ({ name, value }));
    } else if (
      typeof obj.name === "string" &&
      ("badge" in obj || "purposeZh" in obj || "purpose" in obj || "audience" in obj || "target" in obj || "category" in obj)
    ) {
      entries = [{ name: obj.name, value: obj }];
    } else {
      entries = Object.entries(obj).map(([name, value]) => ({ name, value }));
    }
  }

  const applied: Array<{ name: string; refinement: SkillRefinement }> = [];
  const skipped: Array<{ name: string; reason: string }> = [];
  const seen = new Set<string>();
  for (const { name, value } of entries) {
    const key = name.trim().toLowerCase();
    const skill = byName.get(key);
    if (!skill) {
      skipped.push({ name: name || "(空)", reason: "未知技能名" });
      continue;
    }
    if (seen.has(key)) {
      skipped.push({ name: skill.name, reason: "重复条目" });
      continue;
    }
    seen.add(key);
    const refinement = normalizeRefinement(value);
    if (!refinement) {
      skipped.push({ name: skill.name, reason: "字段无效" });
      continue;
    }
    applied.push({ name: skill.name, refinement });
  }
  return { applied, skipped };
}

export const REFINE_LLM_BATCH_SIZE = 12;

export function chunkSkills<T>(items: T[], size = REFINE_BATCH_SIZE): T[][] {
  const step = Math.max(1, Math.floor(size) || REFINE_BATCH_SIZE);
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += step) out.push(items.slice(i, i + step));
  return out;
}

export function mergeRefinementResults(
  existing: RefinementMap,
  result: RefineParseResult,
  meta: { model?: string; updatedAt?: string } = {}
): RefinementMap {
  const out: RefinementMap = { ...normalizeRefinementMap(existing as Record<string, unknown>) };
  const updatedAt = meta.updatedAt ?? new Date().toISOString();
  for (const item of result.applied) {
    const key = item.name.trim().toLowerCase();
    if (!key) continue;
    out[key] = {
      ...item.refinement,
      ...(meta.model ? { model: meta.model } : {}),
      updatedAt,
    };
  }
  return out;
}
