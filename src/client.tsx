import * as React from "react";

type Skill = {
  name: string;
  description: string;
  badge: string;
  category: string;
  sources: string[];
  path: string;
  purposeZh: string;
};

type Category = { id: string; zh: string; en: string; color: string; icon: string };

type ChainSkill = {
  name: string;
  badge: string;
  category: string;
  categoryZh: string;
  purposeZh: string;
  sources: string[];
  score: number;
};

type ChainStage = { id: string; title: string; hint: string; skills: ChainSkill[] };

type ChainData = { template: string; total: number; chain: ChainStage[]; candidates: ChainSkill[] };

const SOURCE_LABEL: Record<string, string> = {
  dsh: "DSH",
  codex: "Codex",
  agents: "Agents",
  ccswitch: "cc-switch"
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

const CSS = [
  ".sr-root{display:flex;flex-direction:column;gap:8px;height:100%;box-sizing:border-box;padding:13px 11px 9px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;font-size:12px;color:inherit;--sr-border:rgba(148,163,184,.22);}",
  ".sr-head{display:flex;align-items:center;gap:7px;}",
  ".sr-title{font-size:17px;font-weight:800;letter-spacing:.6px;background:linear-gradient(92deg,#22d3ee,#818cf8 45%,#f472b6);-webkit-background-clip:text;background-clip:text;color:transparent;}",
  ".sr-count{font-size:10px;padding:1px 8px;border-radius:999px;border:1px solid rgba(129,140,248,.5);color:#a5b4fc;white-space:nowrap;}",
  ".sr-refresh{margin-left:auto;border:1px solid var(--sr-border);background:transparent;color:inherit;opacity:.55;border-radius:7px;font-size:10px;padding:2px 7px;cursor:pointer;}",
  ".sr-refresh:hover{opacity:1;border-color:rgba(34,211,238,.55);color:#67e8f9;}",
  ".sr-tabs{display:flex;gap:2px;border:1px solid var(--sr-border);border-radius:8px;padding:2px;}",
  ".sr-tab{flex:1;border:0;background:transparent;color:inherit;font-size:11px;padding:3px 0;border-radius:6px;cursor:pointer;opacity:.55;transition:all .15s;}",
  ".sr-tab:hover{opacity:.9;}",
  ".sr-tab.is-on{background:rgba(129,140,248,.16);opacity:1;color:#a5b4fc;font-weight:600;}",
  ".sr-search input,.sr-task input{width:100%;box-sizing:border-box;padding:7px 10px;border-radius:9px;border:1px solid var(--sr-border);background:rgba(148,163,184,.07);color:inherit;font-size:12px;outline:none;transition:border-color .15s;}",
  ".sr-search input::placeholder,.sr-task input::placeholder{opacity:.4;}",
  ".sr-search input:focus,.sr-task input:focus{border-color:rgba(34,211,238,.6);}",
  ".sr-task{display:flex;gap:6px;}",
  ".sr-task button{flex:none;border:1px solid rgba(129,140,248,.55);background:rgba(129,140,248,.16);color:#c7d2fe;border-radius:9px;font-size:11px;padding:0 10px;cursor:pointer;}",
  ".sr-task button:hover{background:rgba(129,140,248,.26);}",
  ".sr-task button:disabled{opacity:.4;cursor:default;}",
  ".sr-legend{display:flex;flex-wrap:wrap;gap:5px;}",
  ".sr-chip{cursor:pointer;user-select:none;border-radius:999px;padding:2px 8px;font-size:10.5px;line-height:1.5;border:1px solid var(--sr-border);background:transparent;color:inherit;opacity:.72;transition:all .15s;}",
  ".sr-chip:hover{opacity:1;}",
  ".sr-chip.is-on{opacity:1;border-color:var(--c,#818cf8);background:var(--cb,rgba(129,140,248,.14));color:var(--c,#818cf8);box-shadow:0 0 10px var(--cg,rgba(129,140,248,.18));}",
  ".sr-list{flex:1;overflow-y:auto;overflow-x:hidden;padding-right:3px;margin-right:-3px;}",
  ".sr-list::-webkit-scrollbar{width:6px;}",
  ".sr-list::-webkit-scrollbar-thumb{background:rgba(148,163,184,.25);border-radius:3px;}",
  ".sr-group{margin-bottom:10px;}",
  ".sr-ghead{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;margin:4px 0 6px;opacity:.92;}",
  ".sr-gdot{width:8px;height:8px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--cg);flex:none;}",
  ".sr-gen{font-weight:400;opacity:.45;font-size:9.5px;}",
  ".sr-gcount{margin-left:auto;font-weight:400;opacity:.5;font-size:10px;}",
  ".sr-row{position:relative;border:1px solid var(--sr-border);border-left:3px solid var(--c);border-radius:9px;padding:6px 9px 6px 8px;margin-bottom:6px;cursor:pointer;outline:none;transition:border-color .15s,box-shadow .22s,background .15s;background:rgba(148,163,184,.035);}",
  ".sr-row:hover,.sr-row:focus-visible,.sr-row.is-open{border-color:var(--c);box-shadow:0 3px 14px var(--cg);background:var(--cb);}",
  ".sr-rhead{display:flex;align-items:center;gap:6px;min-width:0;}",
  ".sr-badge{flex:none;font-size:10px;font-weight:700;padding:1px 7px;border-radius:6px;color:var(--c);background:var(--cb);border:1px solid var(--c);white-space:nowrap;letter-spacing:.3px;}",
  ".sr-name{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;opacity:.58;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}",
  ".sr-src{margin-left:auto;display:flex;gap:3px;flex:none;}",
  ".sr-src span{font-size:8.5px;padding:0 4px;border-radius:4px;border:1px solid var(--sr-border);opacity:.55;line-height:1.5;}",
  ".sr-src span.is-dsh{color:#22d3ee;border-color:rgba(34,211,238,.5);opacity:.95;}",
  ".sr-art{max-height:0;opacity:0;overflow:hidden;transition:max-height .28s ease,opacity .22s ease;}",
  ".sr-row:hover .sr-art,.sr-row:focus-visible .sr-art,.sr-row.is-open .sr-art{max-height:160px;opacity:1;}",
  ".sr-artinner{padding-top:7px;}",
  ".sr-arttitle{font-size:21px;font-weight:900;line-height:1.15;letter-spacing:1.2px;background:linear-gradient(96deg,var(--c) 0%,var(--c2) 55%,var(--c) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 9px var(--cg));white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
  ".sr-purpose{margin-top:5px;font-size:11.5px;line-height:1.55;opacity:.86;}",
  ".sr-path{margin-top:5px;font-family:ui-monospace,monospace;font-size:9px;opacity:.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
  ".sr-empty{padding:26px 8px;text-align:center;opacity:.5;font-size:12px;line-height:1.7;}",
  ".sr-err{margin:6px 0;padding:9px 10px;border-radius:8px;border:1px solid rgba(248,113,113,.5);color:#fca5a5;font-size:11px;line-height:1.5;word-break:break-all;}",
  ".sr-foot{font-size:9.5px;opacity:.35;text-align:center;flex:none;}",
  ".sr-tpl{font-size:9.5px;opacity:.5;margin:2px 0 4px;}",
  ".sr-stage{border:1px solid var(--sr-border);border-left:3px solid var(--c);border-radius:9px;padding:7px 9px;margin-bottom:7px;background:rgba(148,163,184,.035);}",
  ".sr-shead{display:flex;align-items:center;gap:6px;font-weight:700;font-size:11.5px;}",
  ".sr-step{width:17px;height:17px;border-radius:50%;background:var(--cb);color:var(--c);font-size:9px;display:inline-flex;align-items:center;justify-content:center;flex:none;font-weight:700;}",
  ".sr-shint{font-size:10px;opacity:.48;margin:2px 0 5px 23px;}",
  ".sr-skill{display:flex;align-items:center;gap:6px;padding:2px 0;min-width:0;}",
  ".sr-skill input{accent-color:var(--c);flex:none;margin:0;cursor:pointer;}",
  ".sr-spurpose{font-size:10px;opacity:.55;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;}",
  ".sr-skill.is-done .sr-badge,.sr-skill.is-done .sr-spurpose{opacity:.35;text-decoration:line-through;}"
].join("\n");

function Row(props: { skill: Skill; cat?: Category; open: boolean; toggle: () => void }) {
  const { skill, cat, open, toggle } = props;
  const color = cat?.color ?? "#cbd5e1";
  const style = {
    "--c": color,
    "--cb": rgba(color, 0.13),
    "--cg": rgba(color, 0.3),
    "--c2": mixWhite(color, 0.35)
  } as React.CSSProperties;
  return (
    <div
      className={"sr-row" + (open ? " is-open" : "")}
      style={style}
      role="button"
      tabIndex={0}
      title={skill.description}
      onClick={toggle}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      }}
    >
      <div className="sr-rhead">
        <span className="sr-badge">{skill.badge}</span>
        <span className="sr-name">{skill.name}</span>
        <span className="sr-src">
          {skill.sources.map((source) => (
            <span key={source} className={source === "dsh" ? "is-dsh" : undefined}>
              {SOURCE_LABEL[source] ?? source}
            </span>
          ))}
        </span>
      </div>
      <div className="sr-art">
        <div className="sr-artinner">
          <div className="sr-arttitle">{skill.badge}</div>
          <div className="sr-purpose">{skill.purposeZh || skill.description}</div>
          <div className="sr-path">{skill.path}</div>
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

  const load = React.useCallback(async () => {
    setError("");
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
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const runChain = React.useCallback(async () => {
    const q = task.trim();
    if (!q) return;
    setChainLoading(true);
    setChainError("");
    try {
      const res = await fetch("/api/skill-radar/recommend?q=" + encodeURIComponent(q) + "&limit=12", {
        headers: { accept: "application/json" }
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const json: any = await res.json();
      if (!json?.ok) throw new Error(json?.error || "接口返回失败");
      setChain(json.data as ChainData);
    } catch (err) {
      setChainError(String((err as Error)?.message ?? err));
    } finally {
      setChainLoading(false);
    }
  }, [task]);

  const copyChain = React.useCallback(() => {
    if (!chain || typeof navigator === "undefined" || !navigator.clipboard) return;
    const text = chain.chain
      .map((stage, index) => {
        const items = stage.skills.map((skill) => "- " + skill.badge + " (" + skill.name + ")").join("\n");
        return index + 1 + ". " + stage.title + "（" + stage.hint + "）\n" + items;
      })
      .join("\n\n");
    void navigator.clipboard.writeText("技能雷达 · 任务链路\n\n" + text);
  }, [chain]);

  const counts = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const skill of skills ?? []) map[skill.category] = (map[skill.category] ?? 0) + 1;
    return map;
  }, [skills]);

  const catMap = React.useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return (skills ?? []).filter((skill) => {
      if (active !== "all" && skill.category !== active) return false;
      if (!q) return true;
      return (
        skill.name.toLowerCase().includes(q) ||
        skill.badge.toLowerCase().includes(q) ||
        skill.purposeZh.toLowerCase().includes(q) ||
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

  const libraryView = (
    <>
      <div className="sr-search">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索技能名 / 中文标签 / 用途"
          spellCheck={false}
        />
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
        {skills !== null && filtered.length === 0 && !error ? <div className="sr-empty">没有匹配的技能</div> : null}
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
                />
              ))}
            </div>
          );
        })}
      </div>
    </>
  );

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
          {chainLoading ? "…" : "生成"}
        </button>
      </div>

      {chainError ? <div className="sr-err">生成失败：{chainError}</div> : null}

      <div className="sr-list">
        {!chain && !chainLoading ? (
          <div className="sr-empty">
            输入项目目标，按阶段生成技能链。
            <br />
            例如：写一篇 Nature 论文 / 做答辩 PPT / 开发并调试插件
          </div>
        ) : null}
        {chain ? (
          <>
            <div className="sr-tpl">
              模板：{TEMPLATE_LABEL[chain.template] ?? chain.template} · 共 {chain.total} 个技能可选
              <button className="sr-refresh" style={{ marginLeft: 8 }} onClick={copyChain}>
                复制清单
              </button>
            </div>
            {chain.chain.map((stage, index) => {
              const color = catMap.get(stage.skills[0]?.category ?? "")?.color ?? "#818cf8";
              const style = {
                "--c": color,
                "--cb": rgba(color, 0.14),
                "--cg": rgba(color, 0.25)
              } as React.CSSProperties;
              return (
                <div className="sr-stage" key={stage.id} style={style}>
                  <div className="sr-shead">
                    <span className="sr-step">{index + 1}</span>
                    <span>{stage.title}</span>
                  </div>
                  <div className="sr-shint">{stage.hint}</div>
                  {stage.skills.map((skill) => {
                    const key = stage.id + ":" + skill.name;
                    const done = Boolean(checked[key]);
                    return (
                      <label key={key} className={"sr-skill" + (done ? " is-done" : "")}>
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() =>
                            setChecked((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                        />
                        <span className="sr-badge">{skill.badge}</span>
                        <span className="sr-spurpose" title={skill.purposeZh}>
                          {skill.purposeZh}
                        </span>
                      </label>
                    );
                  })}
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
        <span className="sr-count">{total ? total + " 项技能" : "扫描中"}</span>
        <button className="sr-refresh" onClick={() => void load()} title="重新扫描技能库">
          刷新
        </button>
      </div>

      <div className="sr-tabs">
        <button className={"sr-tab" + (mode === "library" ? " is-on" : "")} onClick={() => setMode("library")}>
          技能库
        </button>
        <button className={"sr-tab" + (mode === "chain" ? " is-on" : "")} onClick={() => setMode("chain")}>
          任务链路
        </button>
      </div>

      {mode === "library" ? libraryView : chainView}

      <div className="sr-foot">
        {mode === "library" ? "悬停查看大字用途 · 点击固定展开" : "勾选即本地清单 · 可复制给 agent"}
      </div>
    </div>
  );
}

export const name = "dsh-skill-radar-client";
export const inject = ["slots"];

export function apply(ctx: any) {
  const register = () =>
    ctx.slots.register(
      {
        name: "sidebar.panellist",
        id: "skill-radar",
        order: 900,
        label: () => "技能雷达"
      },
      SkillRadarPanel
    );
  if (typeof ctx.effect === "function") {
    ctx.effect(register, "skill-radar sidebar panel");
  } else {
    register();
  }
}
