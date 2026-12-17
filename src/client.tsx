import * as React from "react";

type Skill = {
  name: string;
  description: string;
  badge: string;
  category: string;
  sources: string[];
  path: string;
  purposeZh: string;
  audience?: string;
  refined?: boolean;
};

type Category = { id: string; zh: string; en: string; color: string; icon: string };

type ChainSkill = {
  name: string;
  badge: string;
  category: string;
  categoryZh: string;
  purposeZh: string;
  audience?: string;
  sources: string[];
  score: number;
  role: "primary" | "backup";
};

type ChainStage = {
  id: string;
  title: string;
  hint: string;
  output: string;
  acceptance: string;
  wake: string;
  skills: ChainSkill[];
};

type ChainData = { template: string; total: number; chain: ChainStage[]; candidates: ChainSkill[] };

type StageEdit = { wake?: string; output?: string; acceptance?: string };

const STORAGE_KEY = "dsh-skill-radar:project-map:v1";

const SOURCE_LABEL: Record<string, string> = {
  dsh: "DSH",
  codex: "Codex",
  agents: "Agents",
  ccswitch: "cc-switch",
  claude: "Claude",
  cursor: "Cursor",
  windsurf: "Windsurf",
  opencode: "OpenCode",
  roo: "Roo",
  cline: "Cline"
};

const TEMPLATE_LABEL: Record<string, string> = {
  paper: "论文",
  ppt: "演示",
  coding: "开发",
  knowledge: "知识库",
  docs: "文档",
  general: "通用"
};

function rgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
}

function mixWhite(hex: string, ratio: number): string {
  const h = hex.replace("#", "");
  const ch = (i: number) => parseInt(h.slice(i, i + 2), 16);
  const mix = (v: number) => Math.round(v + (255 - v) * ratio);
  const to = (v: number) => v.toString(16).padStart(2, "0");
  return "#" + to(mix(ch(0))) + to(mix(ch(2))) + to(mix(ch(4)));
}

function skillInvocation(skill: { name: string; badge: string; purposeZh?: string }): string {
  return "请使用「" + skill.badge + "」(" + skill.name + ")" + (skill.purposeZh ? "：" + skill.purposeZh : "");
}

const CSS = [
  ".sr-root{display:flex;flex-direction:column;gap:8px;height:100%;width:100%;min-width:0;max-width:100%;box-sizing:border-box;overflow-x:hidden;padding:13px 11px 9px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;font-size:12px;color:inherit;--sr-border:rgba(148,163,184,.22);}",
  ".sr-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}",
  ".sr-title{font-size:17px;font-weight:800;letter-spacing:.6px;background:linear-gradient(92deg,#22d3ee,#818cf8 45%,#f472b6);-webkit-background-clip:text;background-clip:text;color:transparent;}",
  ".sr-count{font-size:10px;padding:1px 8px;border-radius:999px;border:1px solid rgba(129,140,248,.5);color:#a5b4fc;white-space:nowrap;}",
  ".sr-headacts{margin-left:auto;display:flex;align-items:center;gap:5px;flex:none;}\n  .sr-refine{border:1px solid rgba(129,140,248,.55);background:rgba(129,140,248,.1);color:#c7d2fe;border-radius:7px;font-size:10px;padding:2px 7px;cursor:pointer;white-space:nowrap;}\n  .sr-refine:hover{border-color:rgba(129,140,248,.85);color:#e0e7ff;background:rgba(129,140,248,.18);}\n  .sr-refine:disabled{opacity:.35;cursor:default;}\n  .sr-refresh{flex:none;border:1px solid var(--sr-border);background:transparent;color:inherit;opacity:.55;border-radius:7px;font-size:10px;padding:2px 7px;cursor:pointer;}",
  ".sr-refresh:hover{opacity:1;border-color:rgba(34,211,238,.55);color:#67e8f9;}",
  ".sr-refresh:disabled{opacity:.3;cursor:default;}",
  ".sr-tabs{display:flex;gap:2px;border:1px solid var(--sr-border);border-radius:8px;padding:2px;}",
  ".sr-tab{flex:1;border:0;background:transparent;color:inherit;font-size:11px;padding:3px 0;border-radius:6px;cursor:pointer;opacity:.55;transition:all .15s;}",
  ".sr-tab:hover{opacity:.9;}",
  ".sr-tab.is-on{background:rgba(129,140,248,.16);opacity:1;color:#a5b4fc;font-weight:600;}",
  ".sr-search input,.sr-task input{width:100%;box-sizing:border-box;padding:7px 10px;border-radius:9px;border:1px solid var(--sr-border);background:rgba(148,163,184,.07);color:inherit;font-size:12px;outline:none;transition:border-color .15s;}",
  ".sr-search input::placeholder,.sr-task input::placeholder{opacity:.4;}",
  ".sr-search input:focus,.sr-task input:focus{border-color:rgba(34,211,238,.6);}",
  ".sr-search{position:relative;min-width:0;}",
  ".sr-search input{padding-right:26px;}",
  ".sr-search .sr-clear{position:absolute;right:5px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:inherit;opacity:.5;font-size:13px;line-height:1;padding:2px 5px;cursor:pointer;border-radius:4px;}",
  ".sr-search .sr-clear:hover{opacity:1;background:rgba(148,163,184,.14);}",
  ".sr-task{display:flex;gap:6px;min-width:0;max-width:100%;}",
  ".sr-task input{flex:1;width:auto;min-width:0;}",
  ".sr-task button{flex:none;border:1px solid rgba(129,140,248,.55);background:rgba(129,140,248,.16);color:#c7d2fe;border-radius:9px;font-size:11px;padding:0 10px;min-height:30px;cursor:pointer;}",
  ".sr-task button:hover{background:rgba(129,140,248,.26);}",
  ".sr-task button:disabled{opacity:.4;cursor:default;}",
  ".sr-legend{display:flex;flex-wrap:wrap;gap:5px;}",
  ".sr-chip{cursor:pointer;user-select:none;border-radius:999px;padding:2px 8px;font-size:10.5px;line-height:1.5;border:1px solid var(--sr-border);background:transparent;color:inherit;opacity:.72;transition:all .15s;}",
  ".sr-chip:hover{opacity:1;}",
  ".sr-chip.is-on{opacity:1;border-color:var(--c,#818cf8);background:var(--cb,rgba(129,140,248,.14));color:var(--c,#818cf8);box-shadow:0 0 10px var(--cg,rgba(129,140,248,.18));}",
  ".sr-list{flex:1;min-width:0;max-width:100%;overflow-y:auto;overflow-x:hidden;padding-right:3px;margin-right:-3px;}",
  ".sr-list::-webkit-scrollbar{width:6px;}",
  ".sr-list::-webkit-scrollbar-thumb{background:rgba(148,163,184,.25);border-radius:3px;}",
  ".sr-group{margin-bottom:10px;}",
  ".sr-ghead{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;margin:4px 0 6px;opacity:.92;}",
  ".sr-gdot{width:8px;height:8px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--cg);flex:none;}",
  ".sr-gen{font-weight:400;opacity:.45;font-size:9.5px;}",
  ".sr-gcount{margin-left:auto;font-weight:400;opacity:.5;font-size:10px;}",
  ".sr-row{position:relative;border:1px solid var(--sr-border);border-left:3px solid var(--c);border-radius:9px;padding:6px 9px 6px 8px;margin-bottom:6px;cursor:pointer;outline:none;transition:border-color .15s,box-shadow .22s,background .15s;background:rgba(148,163,184,.035);}",
  ".sr-row:hover,.sr-row:focus-visible,.sr-row.is-open{border-color:var(--c);box-shadow:0 3px 14px var(--cg);background:var(--cb);}",
  ".sr-row.is-copied{box-shadow:0 0 0 1px #34d399,0 3px 14px var(--cg);}",
  ".sr-rhead{display:flex;align-items:center;gap:6px;min-width:0;}",
  ".sr-badge{flex:none;font-size:10px;font-weight:700;padding:1px 7px;border-radius:6px;color:var(--c);background:var(--cb);border:1px solid var(--c);white-space:nowrap;letter-spacing:.3px;}",
  ".sr-name{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;opacity:.58;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}",
  ".sr-src{margin-left:auto;display:flex;gap:3px;flex:none;}",
  ".sr-src span{font-size:8.5px;padding:0 4px;border-radius:4px;border:1px solid var(--sr-border);opacity:.55;line-height:1.5;}",
  ".sr-src span.is-dsh{color:#22d3ee;border-color:rgba(34,211,238,.5);opacity:.95;}",
  ".sr-refined{flex:none;font-size:8.5px;font-weight:700;padding:0 5px;border-radius:4px;border:1px solid rgba(34,211,238,.55);color:#67e8f9;line-height:1.6;white-space:nowrap;background:rgba(34,211,238,.08);}",
  ".sr-rowacts{display:flex;align-items:center;gap:3px;flex:none;}",
  ".sr-rowtoggle{border:0;background:transparent;color:inherit;font-size:11px;line-height:1;padding:2px 5px;border-radius:4px;cursor:pointer;opacity:.55;}",
  ".sr-rowtoggle:hover{opacity:1;background:rgba(148,163,184,.14);}",
  ".sr-copyflag{font-size:9px;color:#34d399;white-space:nowrap;}",
  ".sr-copyfail{font-size:9px;color:#fca5a5;white-space:nowrap;}",
  ".sr-arthint{font-size:9px;opacity:.45;white-space:nowrap;}",
  ".sr-artacts{display:flex;align-items:center;gap:5px;margin-top:5px;flex-wrap:wrap;}",
  ".sr-art{max-height:0;opacity:0;overflow:hidden;transition:max-height .28s ease,opacity .22s ease;}",
  ".sr-row:hover .sr-art,.sr-row:focus-visible .sr-art,.sr-row.is-open .sr-art{max-height:190px;opacity:1;}",
  ".sr-artinner{padding-top:7px;}",
  ".sr-arttitle{font-size:21px;font-weight:900;line-height:1.15;letter-spacing:1.2px;background:linear-gradient(96deg,var(--c) 0%,var(--c2) 55%,var(--c) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 9px var(--cg));white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
  ".sr-purpose{margin-top:5px;font-size:11.5px;line-height:1.55;opacity:.86;}",
  ".sr-audience{margin-top:4px;font-size:10px;line-height:1.4;opacity:.68;}",
  ".sr-audience b{color:var(--c);font-weight:600;margin-right:4px;opacity:.9;}",
  ".sr-path{margin-top:5px;font-family:ui-monospace,monospace;font-size:9px;opacity:.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
  ".sr-empty{padding:26px 8px;text-align:center;opacity:.5;font-size:12px;line-height:1.7;}",
  ".sr-err{margin:6px 0;padding:9px 10px;border-radius:8px;border:1px solid rgba(248,113,113,.5);color:#fca5a5;font-size:11px;line-height:1.5;word-break:break-all;}",
  ".sr-note{margin:4px 0 6px;padding:6px 8px;border:1px dashed var(--sr-border);border-radius:6px;font-size:10px;line-height:1.5;opacity:.78;display:flex;align-items:center;gap:6px;}",
  ".sr-note span{flex:1;min-width:0;}",
  ".sr-foot{font-size:9.5px;opacity:.35;text-align:center;flex:none;}",
  ".sr-tpl{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:10px;margin:2px 0 6px;}",
  ".sr-tpl>span{opacity:.62;}",
  ".sr-tpl .sr-tplacts{opacity:1;}",
  ".sr-tplacts{margin-left:auto;display:flex;align-items:center;gap:5px;flex:none;}",
  ".sr-action{border:1px solid var(--sr-border);background:rgba(148,163,184,.06);color:inherit;border-radius:6px;font-size:10px;padding:3px 8px;min-height:22px;cursor:pointer;opacity:.85;white-space:nowrap;}",
  ".sr-action:hover{opacity:1;border-color:rgba(34,211,238,.55);color:#67e8f9;background:rgba(34,211,238,.08);}",
  ".sr-action.is-primary{border-color:rgba(34,211,238,.55);color:#67e8f9;background:rgba(34,211,238,.1);}",
  ".sr-examples{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-top:10px;}",
  ".sr-ex{border:1px solid var(--sr-border);background:transparent;color:inherit;opacity:.68;border-radius:999px;padding:2px 9px;font-size:10px;cursor:pointer;}",
  ".sr-ex:hover{opacity:1;border-color:rgba(34,211,238,.55);color:#67e8f9;}",
  ".sr-stage{border:1px solid var(--sr-border);border-left:3px solid var(--c);border-radius:9px;padding:7px 9px;margin-bottom:7px;background:rgba(148,163,184,.035);}",
  ".sr-shead{display:flex;align-items:center;gap:6px;font-weight:700;font-size:11.5px;}",
  ".sr-step{width:17px;height:17px;border-radius:50%;background:var(--cb);color:var(--c);font-size:9px;display:inline-flex;align-items:center;justify-content:center;flex:none;font-weight:700;}",
  ".sr-shint{font-size:10px;opacity:.48;margin:2px 0 5px 23px;}",
  ".sr-skill{display:flex;align-items:center;gap:5px;padding:2px 3px;min-width:0;flex:1;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;border-radius:5px;}",
  ".sr-skill:hover{background:rgba(148,163,184,.1);}",
  ".sr-skill:hover .sr-spurpose{opacity:.85;}",
  ".sr-check{accent-color:var(--c);flex:none;margin:0;cursor:pointer;width:13px;height:13px;}",
  ".sr-role{flex:none;font-size:8px;line-height:1.5;padding:0 4px;border-radius:4px;border:1px solid var(--sr-border);opacity:.55;}",
  ".sr-role.is-main{color:var(--c);border-color:var(--c);background:var(--cb);opacity:.95;}",
  ".sr-spurpose{font-size:10px;opacity:.55;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}",
  ".sr-skill.is-done .sr-badge,.sr-skill.is-done .sr-spurpose{opacity:.35;text-decoration:line-through;}",
  ".sr-facts{display:grid;gap:2px;margin:5px 0 4px 23px;font-size:9.5px;line-height:1.45;}",
  ".sr-facts b{display:inline-block;width:28px;color:var(--c);font-weight:600;opacity:.8;}",
  ".sr-facts span{opacity:.64;}",
  ".sr-wake{margin:4px 0 3px 23px;padding:5px 7px;border-radius:6px;background:var(--cb);font-size:9.5px;line-height:1.45;color:var(--c);cursor:pointer;border:1px solid transparent;}",
  ".sr-wake:hover{border-color:var(--c);}",
  ".sr-wakehead{display:flex;align-items:center;gap:5px;margin-bottom:2px;font-weight:700;opacity:.9;}",
  ".sr-mini{margin-left:auto;border:0;background:transparent;color:inherit;font-size:9.5px;padding:2px 6px;cursor:pointer;opacity:.72;border-radius:5px;white-space:nowrap;}",
  ".sr-mini:hover{opacity:1;background:rgba(255,255,255,.08);}",
  ".sr-edit{margin:3px 0 0 23px;font-size:9px;opacity:.58;}",
  ".sr-edit summary{cursor:pointer;user-select:none;color:var(--c);}",
  ".sr-editgrid{display:grid;gap:4px;margin-top:5px;}",
  ".sr-editgrid label{display:grid;gap:2px;}",
  ".sr-editgrid textarea{width:100%;box-sizing:border-box;resize:vertical;min-height:34px;border:1px solid var(--sr-border);border-radius:6px;background:rgba(148,163,184,.06);color:inherit;padding:4px 6px;font:inherit;line-height:1.4;outline:none;}",
  ".sr-editgrid textarea:focus{border-color:var(--c);}",
  ".sr-reset{justify-self:start;border:1px solid var(--sr-border);background:transparent;color:inherit;border-radius:5px;font-size:9.5px;padding:2px 7px;cursor:pointer;opacity:.82;}",
  ".sr-reset:hover{opacity:1;border-color:var(--c);color:var(--c);}",
  ".sr-skillrow{display:flex;align-items:center;gap:4px;}",
  ".sr-skillrow .sr-skill{flex:1;min-width:0;}",
  ".sr-swap{flex:none;border:1px solid var(--sr-border);background:transparent;color:inherit;border-radius:5px;font-size:9.5px;padding:2px 6px;cursor:pointer;opacity:.62;white-space:nowrap;}",
  ".sr-swap:hover,.sr-swap.is-on{opacity:1;border-color:var(--c);color:var(--c);}",
  ".sr-picker{margin:4px 0 2px 23px;border:1px dashed var(--sr-border);border-radius:7px;padding:5px;}",
  ".sr-picker input{width:100%;box-sizing:border-box;padding:4px 7px;border-radius:6px;border:1px solid var(--sr-border);background:rgba(148,163,184,.06);color:inherit;font:inherit;font-size:10px;outline:none;}",
  ".sr-picker input:focus{border-color:var(--c);}",
  ".sr-picklist{max-height:170px;overflow:auto;margin:4px 0;display:grid;gap:2px;}",
  ".sr-pickopt{display:grid;grid-template-columns:auto 1fr auto;grid-template-areas:'badge name hint' 'purpose purpose purpose';gap:1px 5px;text-align:left;border:0;background:transparent;color:inherit;padding:3px 4px;border-radius:5px;cursor:pointer;font:inherit;width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow:hidden;}",
  ".sr-pickopt:hover{background:rgba(148,163,184,.12);}",
  ".sr-pickbadge{grid-area:badge;font-size:8.5px;font-weight:700;padding:0 5px;border:1px solid;border-radius:4px;white-space:nowrap;}",
  ".sr-pickname{grid-area:name;font-family:ui-monospace,Consolas,monospace;font-size:9px;opacity:.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
  ".sr-pickhint{grid-area:hint;font-size:8px;color:#34d399;white-space:nowrap;}",
  ".sr-pickpurpose{grid-area:purpose;font-size:9px;opacity:.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
  ".sr-pickempty{padding:8px 4px;text-align:center;font-size:9.5px;opacity:.45;}",
  ".sr-pickcount{padding:2px 4px;font-size:9px;opacity:.45;}",
  ".sr-progress{color:var(--c);}",
  ".sr-stage.is-done{border-color:var(--c);background:var(--cb);box-shadow:0 0 12px var(--cg);}"
].join("\n");

function Row(props: {
  skill: Skill;
  cat?: Category;
  open: boolean;
  toggle: () => void;
  copied: boolean;
  failed: boolean;
  nameCopied: boolean;
  pathCopied: boolean;
  onCopy: () => void;
  onCopyName: () => void;
  onCopyPath: () => void;
  onRevert?: () => void;
}) {
  const { skill, cat, open, toggle, copied, failed, nameCopied, pathCopied, onCopy, onCopyName, onCopyPath, onRevert } = props;
  const color = cat?.color ?? "#cbd5e1";
  const style = {
    "--c": color,
    "--cb": rgba(color, 0.13),
    "--cg": rgba(color, 0.3),
    "--c2": mixWhite(color, 0.35)
  } as React.CSSProperties;
  return (
    <div
      className={"sr-row" + (open ? " is-open" : "") + (copied ? " is-copied" : "")}
      style={style}
      title={skill.description}
      tabIndex={0}
      onClick={onCopy}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onCopy();
        } else if (event.key === " ") {
          event.preventDefault();
          toggle();
        }
      }}
    >
      <div className="sr-rhead">
        <span className="sr-badge">{skill.badge}</span>
        {skill.refined ? <span className="sr-refined" title="已应用用户级精修覆盖层">精修</span> : null}
        <span className="sr-name">{skill.name}</span>
        <span className="sr-src">
          {skill.sources.map((source) => (
            <span key={source} className={source === "dsh" ? "is-dsh" : undefined}>
              {SOURCE_LABEL[source] ?? source}
            </span>
          ))}
        </span>
        <span className="sr-rowacts">
          {copied ? <span className="sr-copyflag">已复制</span> : failed ? <span className="sr-copyfail">复制失败</span> : null}
          <button
            className="sr-rowtoggle"
            title={open ? "收起详情" : "固定展开详情"}
            onClick={(event) => {
              event.stopPropagation();
              toggle();
            }}
          >
            {open ? "▴" : "▾"}
          </button>
        </span>
      </div>
      <div className="sr-art">
        <div className="sr-artinner">
          <div className="sr-arttitle">{skill.badge}</div>
          <div className="sr-purpose">{skill.purposeZh || skill.description}</div>
          {skill.audience ? (
            <div className="sr-audience">
              <b>适用</b>
              {skill.audience}
            </div>
          ) : null}
          <div className="sr-path">{skill.path}</div>
          <div className="sr-artacts">
            <button
              className="sr-reset"
              onClick={(event) => {
                event.stopPropagation();
                onCopyName();
              }}
            >
              {nameCopied ? "技能名已复制 ✓" : "复制技能名"}
            </button>
            <button
              className="sr-reset"
              onClick={(event) => {
                event.stopPropagation();
                onCopyPath();
              }}
            >
              {pathCopied ? "路径已复制 ✓" : "复制路径"}
            </button>
            {skill.refined && onRevert ? (
              <button
                className="sr-reset"
                title="撤销该技能的精修覆盖，恢复本地规则标签"
                onClick={(event) => {
                  event.stopPropagation();
                  onRevert();
                }}
              >
                恢复本地标签
              </button>
            ) : null}
            <span className={copied ? "sr-copyflag" : "sr-arthint"}>{copied ? "已复制 ✓" : "点击卡片复制唤醒语"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkillRadarPanel() {
  const [skills, setSkills] = React.useState<Skill[] | null>(null);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [error, setError] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState("all");
  const [open, setOpen] = React.useState<Record<string, boolean>>({});
  const [mode, setMode] = React.useState<"library" | "chain">("library");
  const [task, setTask] = React.useState("");
  const [chain, setChain] = React.useState<ChainData | null>(null);
  const [chainLoading, setChainLoading] = React.useState(false);
  const [chainError, setChainError] = React.useState("");
  const [checked, setChecked] = React.useState<Record<string, boolean>>({});
  const [edits, setEdits] = React.useState<Record<string, StageEdit>>({});
  const [chainTask, setChainTask] = React.useState("");
  const [copiedKey, setCopiedKey] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [refining, setRefining] = React.useState(false);
  const [refineMsg, setRefineMsg] = React.useState("");
  const [refineError, setRefineError] = React.useState("");
  const [baseChain, setBaseChain] = React.useState<ChainData | null>(null);
  const [picker, setPicker] = React.useState<{ stageId: string; index: number } | null>(null);
  const [pickerQuery, setPickerQuery] = React.useState("");
  const copyTimer = React.useRef<number | null>(null);
  const chainListRef = React.useRef<HTMLDivElement | null>(null);

  const load = React.useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/skill-radar/skills", { headers: { accept: "application/json" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const json: any = await res.json();
      if (!json?.ok) throw new Error(json?.error || "接口返回失败");
      setSkills(json.data.skills as Skill[]);
      setCategories(json.data.categories as Category[]);
    } catch (err) {
      setError(String((err as Error)?.message ?? err));
      setSkills((prev) => prev ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshChainLabels = React.useCallback(async () => {
    const q = chainTask.trim();
    if (!q || !chain) return;
    try {
      const res = await fetch("/api/skill-radar/recommend?q=" + encodeURIComponent(q) + "&limit=12", {
        headers: { accept: "application/json" }
      });
      if (!res.ok) return;
      const json: any = await res.json();
      if (!json?.ok) return;
      const fresh = json.data as ChainData;
      if (!fresh?.chain?.length) return;
      const freshSkills = new Map<string, ChainSkill>();
      for (const stage of fresh.chain) {
        for (const skill of stage.skills) freshSkills.set(skill.name, skill);
      }
      setChain((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          template: fresh.template ?? prev.template,
          total: fresh.total ?? prev.total,
          chain: prev.chain.map((stage) => {
            const skills = stage.skills.map((skill) => {
              const updated = freshSkills.get(skill.name);
              if (!updated) return skill;
              return {
                ...skill,
                badge: updated.badge,
                purposeZh: updated.purposeZh,
                audience: updated.audience,
                category: updated.category,
                categoryZh: updated.categoryZh
              };
            });
            const head = skills[0];
            const edit = edits[stage.id];
            let wake = stage.wake;
            if (head && !edit?.wake) {
              wake =
                "现在进入「" + stage.title + "」阶段，请使用「" + head.badge + "」(" + head.name + ")。目标：" +
                stage.hint + "；产出：" + (edit?.output ?? stage.output) + "；验收：" + (edit?.acceptance ?? stage.acceptance) + "。";
            }
            return { ...stage, skills, wake };
          })
        };
      });
      setBaseChain(fresh);
      setRefineMsg((prev) => (prev ? prev + " · 节点地图标签已同步" : prev));
    } catch {
      // Best effort: the refine overlay itself already succeeded.
    }
  }, [chainTask, chain, edits]);
  const postRefine = React.useCallback(
    async (payload: Record<string, unknown>, success: (data: any) => string) => {
      setRefineError("");
      setRefineMsg("");
      try {
        const res = await fetch("/api/skill-radar/refine", {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify(payload)
        });
        const json: any = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) throw new Error(json?.error || "HTTP " + res.status);
        setRefineMsg(success(json.data ?? {}));
        await load();
        await refreshChainLabels();
      } catch (err) {
        setRefineError(String((err as Error)?.message ?? err));
      }
    },
    [load, refreshChainLabels]
  );

  const refineSkills = React.useCallback(async () => {
    if (typeof window !== "undefined") {
      const list = skills ?? [];
      const refinedNow = list.filter((skill) => skill.refined).length;
      const batches = Math.max(1, Math.ceil(list.length / 12));
      const ok = window.confirm(
        "将调用宿主模型精修全部 " + list.length + " 项技能（约 " + batches + " 批）。\n" +
          "只写入本地覆盖层（~/.skill-radar/refinements.json），不会修改原始 SKILL.md" +
          (refinedNow ? "；现有 " + refinedNow + " 条精修会被更新" : "") +
          "。\n\n继续？"
      );
      if (!ok) return;
    }
    setRefining(true);
    try {
      await postRefine({ action: "refine" }, (data) => {
        const skipped = Array.isArray(data.skipped) ? data.skipped.length : 0;
        return (
          "精修完成：更新 " + (data.applied ?? 0) + " 项" +
          (skipped ? "，跳过 " + skipped + " 项" : "") +
          (data.model ? " · " + data.model : "")
        );
      });
    } finally {
      setRefining(false);
    }
  }, [postRefine, skills]);

  const revertSkill = React.useCallback(
    async (name: string) => {
      setRefining(true);
      try {
        await postRefine({ action: "revert", name }, () => "已恢复「" + name + "」的本地规则标签");
      } finally {
        setRefining(false);
      }
    },
    [postRefine]
  );

  const clearRefinements = React.useCallback(async () => {
    if (typeof window !== "undefined" && !window.confirm("恢复全部技能的本地规则标签？已保存的精修覆盖层会被清空。")) return;
    setRefining(true);
    try {
      await postRefine({ action: "clear" }, (data) => "已恢复全部本地标签（清空 " + (data.cleared ?? 0) + " 条精修）");
    } finally {
      setRefining(false);
    }
  }, [postRefine]);

  React.useEffect(() => {
    void load();
  }, [load]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
      if (saved?.chain?.chain?.length) {
        setChain(saved.chain as ChainData);
        setChainTask(String(saved.task ?? ""));
        setTask(String(saved.task ?? ""));
        setChecked(saved.checked && typeof saved.checked === "object" ? saved.checked : {});
        setEdits(saved.edits && typeof saved.edits === "object" ? saved.edits : {});
        setBaseChain(saved.base?.chain?.length ? (saved.base as ChainData) : (saved.chain as ChainData));
        setMode("chain");
      }
    } catch {
      // Ignore malformed or unavailable local storage.
    }
  }, []);

  React.useEffect(() => {
    if (typeof window === "undefined" || !chain || !chainTask) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ task: chainTask, chain, base: baseChain, checked, edits })
      );
    } catch {
      // The panel still works when local storage is full or disabled.
    }
  }, [chain, chainTask, baseChain, checked, edits]);

  React.useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const runChain = React.useCallback(
    async (override?: string) => {
      const q = (override ?? task).trim();
      if (!q) return;
      const hasProgress = Object.keys(checked).some((key) => checked[key]);
      const hasEdits = Object.keys(edits).length > 0;
      if (chain && (hasProgress || hasEdits) && typeof window !== "undefined") {
        if (!window.confirm("重新生成会清空当前节点的勾选与编辑，继续？")) return;
      }
      setChainLoading(true);
      setChainError("");
      try {
        const res = await fetch("/api/skill-radar/recommend?q=" + encodeURIComponent(q) + "&limit=12", {
          headers: { accept: "application/json" }
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const json: any = await res.json();
        if (!json?.ok) throw new Error(json?.error || "接口返回失败");
        const data = json.data as ChainData;
        setChain(data);
        setBaseChain(data);
        setChainTask(q);
        setTask(q);
        setChecked({});
        setEdits({});
        setCopiedKey("");
        if (typeof window !== "undefined") {
          window.setTimeout(() => chainListRef.current?.scrollTo({ top: 0 }), 0);
        }
      } catch (err) {
        setChainError(String((err as Error)?.message ?? err));
      } finally {
        setChainLoading(false);
      }
    },
    [task, chain, checked, edits]
  );

  const copyText = React.useCallback(async (text: string, key = "") => {
    let ok = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      if (typeof document === "undefined") return;
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      } finally {
        area.remove();
      }
    }
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    setCopiedKey(ok ? key : "!" + key);
    copyTimer.current = window.setTimeout(() => setCopiedKey(""), 1600);
  }, []);

  const isCopied = React.useCallback((key: string) => copiedKey === key, [copiedKey]);
  const isCopyFailed = React.useCallback((key: string) => copiedKey === "!" + key, [copiedKey]);

  const stageValue = React.useCallback(
    (stage: ChainStage, field: "wake" | "output" | "acceptance") =>
      edits[stage.id]?.[field] ?? String(stage[field] ?? ""),
    [edits]
  );

  const replaceSkill = React.useCallback(
    (
      stageId: string,
      index: number,
      skill: { name: string; badge: string; category: string; sources: string[]; purposeZh: string }
    ) => {
      const currentStage = chain?.chain.find((item) => item.id === stageId);
      const prevHead = currentStage?.skills[0];
      const existingWake = edits[stageId]?.wake;
      let replacementWake: string | undefined;
      if (index === 0 && prevHead && existingWake) {
        replacementWake = existingWake;
        if (prevHead.badge) replacementWake = replacementWake.split(prevHead.badge).join(skill.badge);
        if (prevHead.name) replacementWake = replacementWake.split(prevHead.name).join(skill.name);
      }
      setChain((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          chain: prev.chain.map((stage) => {
            if (stage.id !== stageId) return stage;
            const skills = stage.skills.map((item, i) =>
              i === index
                ? {
                    name: skill.name,
                    badge: skill.badge,
                    category: skill.category,
                    categoryZh: categories.find((cat) => cat.id === skill.category)?.zh ?? skill.category,
                    purposeZh: skill.purposeZh,
                    sources: skill.sources,
                    score: 0,
                    role: item.role ?? (i === 0 ? "primary" : "backup")
                  }
                : item
            );
            const edit = edits[stageId];
            const head = skills[0];
            const wake = replacementWake !== undefined
              ? replacementWake
              : "现在进入「" + stage.title + "」阶段，请使用「" + head.badge + "」(" + head.name + ")。目标：" +
                stage.hint + "；产出：" + (edit?.output ?? stage.output) + "；验收：" + (edit?.acceptance ?? stage.acceptance) + "。";
            return { ...stage, skills, wake };
          })
        };
      });
      if (replacementWake !== undefined) {
        setEdits((prev) => {
          const existing = prev[stageId];
          if (!existing) return prev;
          return { ...prev, [stageId]: { ...existing, wake: replacementWake } };
        });
      }
      setPicker(null);
      setPickerQuery("");
    },
    [categories, edits, chain]
  );

  const resetStage = React.useCallback(
    (stageId: string) => {
      setEdits((prev) => {
        const next = { ...prev };
        delete next[stageId];
        return next;
      });
      setChain((prev) => {
        const original = baseChain?.chain.find((stage) => stage.id === stageId);
        if (!prev || !original) return prev;
        return { ...prev, chain: prev.chain.map((stage) => (stage.id === stageId ? original : stage)) };
      });
    },
    [baseChain]
  );

  const stageText = React.useCallback(
    (stage: ChainStage, index: number) => {
      const items = stage.skills.map((skill) => {
        const key = stage.id + ":" + skill.name;
        const role = skill.role === "primary" || (!skill.role && skill === stage.skills[0]) ? "主选" : "备选";
        return "- [" + (checked[key] ? "x" : " ") + "] " + role + " " + skill.badge + " (" + skill.name + ")";
      });
      return (
        index + 1 + ". " + stage.title + "\n" +
        "   目标：" + stage.hint + "\n" +
        items.join("\n") + "\n" +
        "   唤醒：" + stageValue(stage, "wake") + "\n" +
        "   产出：" + stageValue(stage, "output") + "\n" +
        "   验收：" + stageValue(stage, "acceptance")
      );
    },
    [checked, stageValue]
  );

  const copyChain = React.useCallback(() => {
    if (!chain) return;
    const text = chain.chain.map((stage, index) => stageText(stage, index)).join("\n\n");
    const goal = chainTask.trim() ? "项目目标：" + chainTask.trim() + "\n\n" : "";
    void copyText("技能雷达 · 项目节点技能清单\n\n" + goal + text, "map");
  }, [chain, chainTask, copyText, stageText]);

  const flowPrompt = React.useMemo(() => {
    const templateName = chain ? (TEMPLATE_LABEL[chain.template] ?? chain.template) : "通用";
    const goal = chainTask.trim() || task.trim() || "（填写项目目标）";
    const header =
      "请按下面的技能流程推进这个项目。\n\n" +
      "执行规则：\n" +
      "1. 每进入一个阶段，先用一行说明「当前阶段 + 使用的 skill + 目的」，再调用对应 skill。\n" +
      "2. 主选技能不适用时改用备选技能；替换技能时说明原因。\n" +
      "3. 每阶段结束按「验收」自检并汇报产出，再进入下一阶段。\n" +
      "4. 全部阶段结束后汇总：已完成产出、未完成项、风险。\n\n" +
      "项目目标：" + goal + "\n" +
      "流程模板：" + templateName + "\n";
    if (!chain) {
      return (
        header +
        "\n流程框架（按需填写）：\n\n" +
        "阶段 1｜需求澄清\n- 目标：\n- 使用 skill：主选「徽章」(name)；备选「徽章」(name)\n- 唤醒语：\n- 产出：\n- 验收：\n\n" +
        "阶段 2｜方案设计\n- 目标：\n- 使用 skill：主选「徽章」(name)；备选「徽章」(name)\n- 唤醒语：\n- 产出：\n- 验收：\n\n" +
        "阶段 3｜执行交付\n- 目标：\n- 使用 skill：主选「徽章」(name)；备选「徽章」(name)\n- 唤醒语：\n- 产出：\n- 验收：\n"
      );
    }
    const stages = chain.chain.map((stage, index) => {
      const lines = stage.skills.map((skill) => {
        const role = skill.role === "primary" || (!skill.role && skill === stage.skills[0]) ? "主选" : "备选";
        return "- " + role + "：" + skill.badge + " (" + skill.name + ")" + (skill.purposeZh ? " — " + skill.purposeZh : "");
      });
      return (
        "阶段 " + (index + 1) + "｜" + stage.title + "\n" +
        "- 目标：" + stage.hint + "\n" +
        lines.join("\n") + "\n" +
        "- 唤醒语：" + stageValue(stage, "wake") + "\n" +
        "- 产出：" + stageValue(stage, "output") + "\n" +
        "- 验收：" + stageValue(stage, "acceptance")
      );
    });
    return header + "\n流程阶段：\n\n" + stages.join("\n\n");
  }, [chain, chainTask, task, stageValue]);

  const copyFlowPrompt = React.useCallback(() => {
    void copyText(flowPrompt, "prompt");
  }, [copyText, flowPrompt]);

  const counts = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const skill of skills ?? []) map[skill.category] = (map[skill.category] ?? 0) + 1;
    return map;
  }, [skills]);

  const catMap = React.useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const pickerPool = React.useMemo(() => {
    const stage = picker && chain ? chain.chain.find((item) => item.id === picker.stageId) : undefined;
    if (!stage) return [];
    const skip = new Set(stage.skills.map((item) => item.name.toLowerCase()));
    const q = pickerQuery.trim().toLowerCase();
    const seen = new Set<string>();
    const list: Array<{
      name: string;
      badge: string;
      purposeZh: string;
      audience?: string;
      category: string;
      sources: string[];
      color: string;
      candidate: boolean;
    }> = [];
    const push = (
      item: { name: string; badge: string; purposeZh: string; audience?: string; category: string; sources: string[] },
      description: string,
      candidate: boolean
    ) => {
      const key = item.name.toLowerCase();
      if (seen.has(key) || skip.has(key)) return;
      const hit =
        !q ||
        key.includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.purposeZh.toLowerCase().includes(q) ||
        (item.audience ?? "").toLowerCase().includes(q) ||
        description.toLowerCase().includes(q);
      if (!hit) return;
      seen.add(key);
      list.push({ ...item, color: catMap.get(item.category)?.color ?? "#818cf8", candidate });
    };
    for (const item of chain?.candidates ?? []) push(item, "", true);
    for (const item of skills ?? []) push(item, item.description, false);
    return list;
  }, [picker, chain, skills, pickerQuery, catMap]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return (skills ?? []).filter((skill) => {
      if (active !== "all" && skill.category !== active) return false;
      if (!q) return true;
      return (
        skill.name.toLowerCase().includes(q) ||
        skill.badge.toLowerCase().includes(q) ||
        skill.purposeZh.toLowerCase().includes(q) ||
        (skill.audience ?? "").toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q)
      );
    });
  }, [skills, query, active]);

  const groups = React.useMemo(() => {
    const order = new Map(categories.map((c, i) => [c.id, i]));
    const byCat = new Map<string, Skill[]>();
    for (const skill of filtered) {
      const list = byCat.get(skill.category) ?? [];
      list.push(skill);
      byCat.set(skill.category, list);
    }
    return [...byCat.entries()].sort((a, b) => (order.get(a[0]) ?? 99) - (order.get(b[0]) ?? 99));
  }, [filtered, categories]);

  const total = skills?.length ?? 0;
  const refinedCount = React.useMemo(
    () => (skills ?? []).filter((skill) => skill.refined).length,
    [skills]
  );

  const libraryView = (
    <>
      <div className="sr-search">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setQuery("");
          }}
          placeholder="搜索技能名 / 中文标签 / 用途 / 适用对象"
          spellCheck={false}
        />
        {query ? (
          <button className="sr-clear" title="清空搜索 (Esc)" onClick={() => setQuery("")}>
            ×
          </button>
        ) : null}
      </div>

      <div className="sr-legend">
        <span
          className={"sr-chip" + (active === "all" ? " is-on" : "")}
          style={{ "--c": "#818cf8", "--cb": "rgba(129,140,248,.14)", "--cg": "rgba(129,140,248,.2)" } as React.CSSProperties}
          onClick={() => setActive("all")}
        >
          全部 {total}
        </span>
        {categories
          .filter((cat) => counts[cat.id])
          .map((cat) => (
            <span
              key={cat.id}
              className={"sr-chip" + (active === cat.id ? " is-on" : "")}
              style={{ "--c": cat.color, "--cb": rgba(cat.color, 0.14), "--cg": rgba(cat.color, 0.22) } as React.CSSProperties}
              onClick={() => setActive(active === cat.id ? "all" : cat.id)}
            >
              {cat.icon} {cat.zh} {counts[cat.id]}
            </span>
          ))}
      </div>

      {error ? (
        <div className="sr-err">
          读取技能失败：{error}
          <div style={{ marginTop: 6 }}>
            <button className="sr-refresh" onClick={() => void load()}>
              重试
            </button>
          </div>
        </div>
      ) : null}

      <div className="sr-list">
        {skills === null && !error ? <div className="sr-empty">正在扫描本地技能库…</div> : null}
        {skills !== null && (skills?.length ?? 0) === 0 && !error ? (
          <div className="sr-empty">
            还没有发现技能
            <br />
            在 DSH 安装技能后点右上角刷新；也会自动读取 DSH 原生技能目录。
          </div>
        ) : null}
        {skills !== null && (skills?.length ?? 0) > 0 && filtered.length === 0 && !error ? (
          <div className="sr-empty">
            没有匹配的技能
            {query || active !== "all" ? (
              <div style={{ marginTop: 8 }}>
                <button
                  className="sr-reset"
                  onClick={() => {
                    setQuery("");
                    setActive("all");
                  }}
                >
                  清空搜索与筛选
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
        {groups.map(([catId, list]) => {
          const cat = catMap.get(catId);
          const style = {
            "--c": cat?.color ?? "#cbd5e1",
            "--cg": rgba(cat?.color ?? "#cbd5e1", 0.35)
          } as React.CSSProperties;
          return (
            <div className="sr-group" key={catId} style={style}>
              <div className="sr-ghead">
                <span className="sr-gdot" />
                <span>
                  {cat?.icon} {cat?.zh ?? catId}
                </span>
                <span className="sr-gen">{cat?.en}</span>
                <span className="sr-gcount">{list.length}</span>
              </div>
              {list.map((skill) => (
                <Row
                  key={skill.name + "|" + skill.path}
                  skill={skill}
                  cat={cat}
                  open={Boolean(open[skill.name + "|" + skill.path])}
                  toggle={() =>
                    setOpen((prev) => {
                      const key = skill.name + "|" + skill.path;
                      return { ...prev, [key]: !prev[key] };
                    })
                  }
                  copied={isCopied("skill:" + skill.name)}
                  failed={isCopyFailed("skill:" + skill.name)}
                  nameCopied={isCopied("skillname:" + skill.name)}
                  pathCopied={isCopied("path:" + skill.name)}
                  onCopy={() => void copyText(skillInvocation(skill), "skill:" + skill.name)}
                  onCopyName={() => void copyText(skill.name, "skillname:" + skill.name)}
                  onCopyPath={() => void copyText(skill.path, "path:" + skill.name)}
                  onRevert={skill.refined ? () => void revertSkill(skill.name) : undefined}
                />
              ))}
            </div>
          );
        })}
      </div>
    </>
  );

  const progress = React.useMemo(() => {
    if (!chain) return { done: 0, total: 0 };
    let done = 0;
    let total = 0;
    for (const stage of chain.chain) {
      for (const skill of stage.skills) {
        total += 1;
        if (checked[stage.id + ":" + skill.name]) done += 1;
      }
    }
    return { done, total };
  }, [chain, checked]);

  const chainView = (
    <>
      <div className="sr-task">
        <input
          value={task}
          onChange={(event) => setTask(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void runChain();
          }}
          placeholder="描述项目或任务，如：做国自然答辩PPT"
          spellCheck={false}
        />
        <button onClick={() => void runChain()} disabled={chainLoading || !task.trim()}>
          {chainLoading ? "生成中…" : "生成"}
        </button>
      </div>

      {chainError ? <div className="sr-err">生成失败：{chainError}</div> : null}

      <div className="sr-list" ref={chainListRef}>
        {!chain && !chainLoading ? (
          <div className="sr-empty">
            输入项目目标，按阶段生成项目节点技能地图。
            <div className="sr-examples">
              {["写一篇 Nature 论文", "做国自然答辩 PPT", "开发并调试 DSH 插件"].map((example) => (
                <button
                  key={example}
                  className="sr-ex"
                  onClick={() => {
                    setTask(example);
                    void runChain(example);
                  }}
                >
                  {example}
                </button>
              ))}
            </div>
            <div style={{ marginTop: 12 }}>
              <button className="sr-reset" onClick={copyFlowPrompt}>
                {isCopied("prompt") ? "已复制空白流程框架 ✓" : "复制空白流程框架"}
              </button>
            </div>
          </div>
        ) : null}
        {chain ? (
          <>
            <div className="sr-tpl">
              <span>模板：{TEMPLATE_LABEL[chain.template] ?? chain.template}</span>
              <span>·</span>
              <span>可选技能库 {chain.total}</span>
              <span className="sr-progress">· 节点进度 {progress.done}/{progress.total}</span>
              <span className="sr-tplacts">
                <button className="sr-action is-primary" onClick={copyFlowPrompt}>
                  {isCopied("prompt") ? "已复制 ✓" : isCopyFailed("prompt") ? "复制失败" : "复制流程提示词"}
                </button>
                <button className="sr-action" onClick={copyChain}>
                  {isCopied("map") ? "已复制 ✓" : isCopyFailed("map") ? "复制失败" : "复制清单"}
                </button>
              </span>
            </div>
            {chain.total === 0 ? (
              <div className="sr-note">
                当前没有发现本地技能，已按通用阶段生成流程框架；可先复制提示词给 agent，安装技能后重新生成。
              </div>
            ) : null}
            {chain.chain.map((stage, index) => {
              const color = catMap.get(stage.skills[0]?.category ?? "")?.color ?? "#818cf8";
              const style = {
                "--c": color,
                "--cb": rgba(color, 0.14),
                "--cg": rgba(color, 0.25)
              } as React.CSSProperties;
              const wake = stageValue(stage, "wake");
              const output = stageValue(stage, "output");
              const acceptance = stageValue(stage, "acceptance");
              const stageDone =
                stage.skills.length > 0 &&
                stage.skills.every((skill) => checked[stage.id + ":" + skill.name]);
              const updateEdit = (field: keyof StageEdit, value: string) => {
                setEdits((prev) => ({
                  ...prev,
                  [stage.id]: { ...prev[stage.id], [field]: value }
                }));
              };
              return (
                <div className={"sr-stage" + (stageDone ? " is-done" : "")} key={stage.id} style={style}>
                  <div className="sr-shead">
                    <span className="sr-step">{stageDone ? "✓" : index + 1}</span>
                    <span>{stage.title}</span>
                    <button
                      className="sr-mini"
                      style={{ marginLeft: "auto" }}
                      onClick={() => void copyText(stageText(stage, index), "stage:" + stage.id)}
                      title="复制这个节点的完整说明"
                    >
                      {isCopied("stage:" + stage.id) ? "已复制 ✓" : "复制节点"}
                    </button>
                  </div>
                  <div className="sr-shint">{stage.hint}</div>
                  {stage.skills.map((skill, skillIndex) => {
                    const key = stage.id + ":" + skill.name;
                    const done = Boolean(checked[key]);
                    const role = skill.role ?? (skillIndex === 0 ? "primary" : "backup");
                    const pickerOpen = picker?.stageId === stage.id && picker.index === skillIndex;
                    return (
                      <div className="sr-skillrow" key={key}>
                        <input
                          type="checkbox"
                          className="sr-check"
                          checked={done}
                          title="标记该技能已完成"
                          onChange={() =>
                            setChecked((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                        />
                        <button
                          className={"sr-skill" + (done ? " is-done" : "")}
                          title={"点击复制唤醒语：" + skill.name + (skill.purposeZh ? "｜" + skill.purposeZh : "") + (skill.audience ? "｜适用：" + skill.audience : "")}
                          onClick={() => void copyText(skillInvocation(skill), "chainskill:" + key)}
                        >
                          <span className={"sr-role" + (role === "primary" ? " is-main" : "")}>
                            {role === "primary" ? "主选" : "备选"}
                          </span>
                          <span className="sr-badge">{skill.badge}</span>
                          <span className="sr-spurpose" title={skill.purposeZh}>
                            {skill.purposeZh}
                          </span>
                        </button>
                        {isCopied("chainskill:" + key) ? <span className="sr-copyflag">已复制</span> : null}
                        <button
                          className={"sr-swap" + (pickerOpen ? " is-on" : "")}
                          title="从候选池替换这个技能"
                          onClick={() => {
                            if (pickerOpen) {
                              setPicker(null);
                            } else {
                              setPicker({ stageId: stage.id, index: skillIndex });
                              setPickerQuery("");
                            }
                          }}
                        >
                          替换
                        </button>
                      </div>
                    );
                  })}
                  {picker?.stageId === stage.id ? (
                    <div className="sr-picker">
                      <input
                        value={pickerQuery}
                        onChange={(event) => setPickerQuery(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            setPicker(null);
                            setPickerQuery("");
                          }
                        }}
                        placeholder="搜索技能名 / 徽章 / 用途"
                        spellCheck={false}
                      />
                      <div className="sr-pickcount">共 {pickerPool.length} 个可选 · 点击即替换</div>
                      <div className="sr-picklist">
                        {pickerPool.map((option) => (
                          <button
                            key={option.name}
                            className="sr-pickopt"
                            onClick={() => replaceSkill(stage.id, picker.index, option)}
                          >
                            <span className="sr-pickbadge" style={{ color: option.color, borderColor: option.color }}>
                              {option.badge}
                            </span>
                            <span className="sr-pickname">{option.name}</span>
                            <span className="sr-pickhint">{option.candidate ? "推荐候选" : ""}</span>
                            <span className="sr-pickpurpose">{option.purposeZh}</span>
                          </button>
                        ))}
                        {pickerPool.length === 0 ? <div className="sr-pickempty">没有匹配的技能</div> : null}
                      </div>
                      <button className="sr-reset" onClick={() => setPicker(null)}>
                        取消
                      </button>
                    </div>
                  ) : null}
                  <div className="sr-facts">
                    <div><b>产出</b><span>{output}</span></div>
                    <div><b>验收</b><span>{acceptance}</span></div>
                  </div>
                  <div
                    className="sr-wake"
                    title="点击复制唤醒语"
                    onClick={() => void copyText(wake, "wake:" + stage.id)}
                  >
                    <div className="sr-wakehead">
                      <span>唤醒语</span>
                      <button
                        className="sr-mini"
                        onClick={(event) => {
                          event.stopPropagation();
                          void copyText(wake, "wake:" + stage.id);
                        }}
                      >
                        {isCopied("wake:" + stage.id) ? "已复制 ✓" : "点击复制"}
                      </button>
                    </div>
                    {wake}
                  </div>
                  <details className="sr-edit">
                    <summary>编辑节点</summary>
                    <div className="sr-editgrid">
                      <label>
                        唤醒语
                        <textarea rows={2} value={wake} onChange={(event) => updateEdit("wake", event.target.value)} />
                      </label>
                      <label>
                        产出物
                        <textarea rows={2} value={output} onChange={(event) => updateEdit("output", event.target.value)} />
                      </label>
                      <label>
                        验收标准
                        <textarea rows={2} value={acceptance} onChange={(event) => updateEdit("acceptance", event.target.value)} />
                      </label>
                      <button
                        className="sr-reset"
                        title="恢复该节点的推荐技能与文案，清除本地编辑"
                        onClick={() => resetStage(stage.id)}
                      >
                        恢复本节点推荐
                      </button>
                    </div>
                  </details>
                </div>
              );
            })}
          </>
        ) : null}
      </div>
    </>
  );
  return (
    <div className="sr-root">
      <style>{CSS}</style>
      <div className="sr-head">
        <span className="sr-title">技能雷达</span>
        <span className="sr-count">
          {total ? total + " 项技能" + (refinedCount ? " · 精修 " + refinedCount : "") : loading ? "扫描中…" : "0 项技能"}
        </span>
        <div className="sr-headacts">
          {refinedCount > 0 ? (
            <button
              className="sr-refresh"
              onClick={() => void clearRefinements()}
              disabled={refining || loading}
              title="清空精修覆盖层，恢复全部本地规则标签"
            >
              恢复
            </button>
          ) : null}
          <button
            className="sr-refine"
            onClick={() => void refineSkills()}
            disabled={refining || loading}
            title="显式调用宿主模型精修技能徽章、用途和适用对象（只写本地覆盖层，不改原始 SKILL.md）"
          >
            {refining ? "精修中…" : refinedCount > 0 ? "重精修" : "精修用途"}
          </button>
          <button
            className="sr-refresh"
            onClick={() => void load()}
            disabled={loading || refining}
            title="重新扫描技能库"
          >
            {loading ? "扫描中…" : "刷新"}
          </button>
        </div>
      </div>

      <div className="sr-tabs">
        <button className={"sr-tab" + (mode === "library" ? " is-on" : "")} onClick={() => setMode("library")}>
          技能库
        </button>
        <button className={"sr-tab" + (mode === "chain" ? " is-on" : "")} onClick={() => setMode("chain")}>
          节点地图
        </button>
      </div>

      {refineError ? <div className="sr-err">精修失败：{refineError}</div> : null}
      {refineMsg ? (
        <div className="sr-note">
          <span>{refineMsg}</span>
          <button className="sr-mini" onClick={() => setRefineMsg("")}>
            关闭
          </button>
        </div>
      ) : null}

      {mode === "library" ? libraryView : chainView}

      <div className="sr-foot">
        {mode === "library"
          ? "悬停查看大字用途 · 点击卡片复制唤醒语 · 点 ▾ 固定展开"
          : "点击技能与唤醒语即可复制 · 自动保存在本机"}
      </div>
    </div>
  );
}

export const name = "dsh-skill-radar-client";
export const inject = ["slots"];

export function SkillRadarIcon({ size = 16, active = false }: { size?: number; active?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ opacity: active ? 1 : 0.78 }}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.4" opacity=".5" />
      <path d="M12 12 18.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16.2" cy="7.8" r="1.7" fill="currentColor" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" />
    </svg>
  );
}

export function apply(ctx: any) {
  const registerMain = () =>
    ctx.slots.inject("main", () =>
      ctx.slots.register({ name: "main", key: "skill-radar" }, SkillRadarPanel)
    );
  const registerEntry = () =>
    ctx.slots.inject("sidebar.panellist", () =>
      ctx.slots.register(
        {
          name: "sidebar.panellist",
          id: "skill-radar",
          order: 900,
          label: () => "技能雷达"
        },
        SkillRadarIcon
      )
    );

  const register = () => {
    const disposeMain = registerMain();
    const disposeEntry = registerEntry();
    return () => {
      disposeEntry?.();
      disposeMain?.();
    };
  };

  if (typeof ctx.effect === "function") {
    ctx.effect(register, "skill-radar main panel and sidebar entry");
  } else {
    register();
  }
}
