"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client.tsx
var client_exports = {};
__export(client_exports, {
  SkillRadarPanel: () => SkillRadarPanel,
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);
var React = __toESM(require("react"), 1);
var SOURCE_LABEL = {
  dsh: "DSH",
  codex: "Codex",
  agents: "Agents",
  ccswitch: "cc-switch"
};
var TEMPLATE_LABEL = {
  paper: "\u8BBA\u6587",
  ppt: "\u6F14\u793A",
  coding: "\u5F00\u53D1",
  knowledge: "\u77E5\u8BC6\u5E93",
  docs: "\u6587\u6863",
  general: "\u901A\u7528"
};
function rgba(hex, alpha) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
}
function mixWhite(hex, ratio) {
  const h = hex.replace("#", "");
  const ch = (i) => parseInt(h.slice(i, i + 2), 16);
  const mix = (v) => Math.round(v + (255 - v) * ratio);
  const to = (v) => v.toString(16).padStart(2, "0");
  return "#" + to(mix(ch(0))) + to(mix(ch(2))) + to(mix(ch(4)));
}
var CSS = [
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
function Row(props) {
  const { skill, cat, open, toggle } = props;
  const color = cat?.color ?? "#cbd5e1";
  const style = {
    "--c": color,
    "--cb": rgba(color, 0.13),
    "--cg": rgba(color, 0.3),
    "--c2": mixWhite(color, 0.35)
  };
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "sr-row" + (open ? " is-open" : ""),
      style,
      role: "button",
      tabIndex: 0,
      title: skill.description,
      onClick: toggle,
      onKeyDown: (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      }
    },
    /* @__PURE__ */ React.createElement("div", { className: "sr-rhead" }, /* @__PURE__ */ React.createElement("span", { className: "sr-badge" }, skill.badge), /* @__PURE__ */ React.createElement("span", { className: "sr-name" }, skill.name), /* @__PURE__ */ React.createElement("span", { className: "sr-src" }, skill.sources.map((source) => /* @__PURE__ */ React.createElement("span", { key: source, className: source === "dsh" ? "is-dsh" : void 0 }, SOURCE_LABEL[source] ?? source)))),
    /* @__PURE__ */ React.createElement("div", { className: "sr-art" }, /* @__PURE__ */ React.createElement("div", { className: "sr-artinner" }, /* @__PURE__ */ React.createElement("div", { className: "sr-arttitle" }, skill.badge), /* @__PURE__ */ React.createElement("div", { className: "sr-purpose" }, skill.purposeZh || skill.description), /* @__PURE__ */ React.createElement("div", { className: "sr-path" }, skill.path)))
  );
}
function SkillRadarPanel() {
  const [skills, setSkills] = React.useState(null);
  const [categories, setCategories] = React.useState([]);
  const [error, setError] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState("all");
  const [open, setOpen] = React.useState({});
  const [mode, setMode] = React.useState("library");
  const [task, setTask] = React.useState("");
  const [chain, setChain] = React.useState(null);
  const [chainLoading, setChainLoading] = React.useState(false);
  const [chainError, setChainError] = React.useState("");
  const [checked, setChecked] = React.useState({});
  const load = React.useCallback(async () => {
    setError("");
    try {
      const res = await fetch("/api/skill-radar/skills", { headers: { accept: "application/json" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const json = await res.json();
      if (!json?.ok) throw new Error(json?.error || "\u63A5\u53E3\u8FD4\u56DE\u5931\u8D25");
      setSkills(json.data.skills);
      setCategories(json.data.categories);
    } catch (err) {
      setError(String(err?.message ?? err));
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
      const json = await res.json();
      if (!json?.ok) throw new Error(json?.error || "\u63A5\u53E3\u8FD4\u56DE\u5931\u8D25");
      setChain(json.data);
    } catch (err) {
      setChainError(String(err?.message ?? err));
    } finally {
      setChainLoading(false);
    }
  }, [task]);
  const copyChain = React.useCallback(() => {
    if (!chain || typeof navigator === "undefined" || !navigator.clipboard) return;
    const text = chain.chain.map((stage, index) => {
      const items = stage.skills.map((skill) => "- " + skill.badge + " (" + skill.name + ")").join("\n");
      return index + 1 + ". " + stage.title + "\uFF08" + stage.hint + "\uFF09\n" + items;
    }).join("\n\n");
    void navigator.clipboard.writeText("\u6280\u80FD\u96F7\u8FBE \xB7 \u4EFB\u52A1\u94FE\u8DEF\n\n" + text);
  }, [chain]);
  const counts = React.useMemo(() => {
    const map = {};
    for (const skill of skills ?? []) map[skill.category] = (map[skill.category] ?? 0) + 1;
    return map;
  }, [skills]);
  const catMap = React.useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return (skills ?? []).filter((skill) => {
      if (active !== "all" && skill.category !== active) return false;
      if (!q) return true;
      return skill.name.toLowerCase().includes(q) || skill.badge.toLowerCase().includes(q) || skill.purposeZh.toLowerCase().includes(q) || skill.description.toLowerCase().includes(q);
    });
  }, [skills, query, active]);
  const groups = React.useMemo(() => {
    const order = new Map(categories.map((c, i) => [c.id, i]));
    const byCat = /* @__PURE__ */ new Map();
    for (const skill of filtered) {
      const list = byCat.get(skill.category) ?? [];
      list.push(skill);
      byCat.set(skill.category, list);
    }
    return [...byCat.entries()].sort((a, b) => (order.get(a[0]) ?? 99) - (order.get(b[0]) ?? 99));
  }, [filtered, categories]);
  const total = skills?.length ?? 0;
  const libraryView = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "sr-search" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      value: query,
      onChange: (event) => setQuery(event.target.value),
      placeholder: "\u641C\u7D22\u6280\u80FD\u540D / \u4E2D\u6587\u6807\u7B7E / \u7528\u9014",
      spellCheck: false
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "sr-legend" }, /* @__PURE__ */ React.createElement(
    "span",
    {
      className: "sr-chip" + (active === "all" ? " is-on" : ""),
      style: { "--c": "#818cf8", "--cb": "rgba(129,140,248,.14)", "--cg": "rgba(129,140,248,.2)" },
      onClick: () => setActive("all")
    },
    "\u5168\u90E8 ",
    total
  ), categories.filter((cat) => counts[cat.id]).map((cat) => /* @__PURE__ */ React.createElement(
    "span",
    {
      key: cat.id,
      className: "sr-chip" + (active === cat.id ? " is-on" : ""),
      style: { "--c": cat.color, "--cb": rgba(cat.color, 0.14), "--cg": rgba(cat.color, 0.22) },
      onClick: () => setActive(active === cat.id ? "all" : cat.id)
    },
    cat.icon,
    " ",
    cat.zh,
    " ",
    counts[cat.id]
  ))), error ? /* @__PURE__ */ React.createElement("div", { className: "sr-err" }, "\u8BFB\u53D6\u6280\u80FD\u5931\u8D25\uFF1A", error, /* @__PURE__ */ React.createElement("div", { style: { marginTop: 6 } }, /* @__PURE__ */ React.createElement("button", { className: "sr-refresh", onClick: () => void load() }, "\u91CD\u8BD5"))) : null, /* @__PURE__ */ React.createElement("div", { className: "sr-list" }, skills === null && !error ? /* @__PURE__ */ React.createElement("div", { className: "sr-empty" }, "\u6B63\u5728\u626B\u63CF\u672C\u5730\u6280\u80FD\u5E93\u2026") : null, skills !== null && filtered.length === 0 && !error ? /* @__PURE__ */ React.createElement("div", { className: "sr-empty" }, "\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD") : null, groups.map(([catId, list]) => {
    const cat = catMap.get(catId);
    const style = {
      "--c": cat?.color ?? "#cbd5e1",
      "--cg": rgba(cat?.color ?? "#cbd5e1", 0.35)
    };
    return /* @__PURE__ */ React.createElement("div", { className: "sr-group", key: catId, style }, /* @__PURE__ */ React.createElement("div", { className: "sr-ghead" }, /* @__PURE__ */ React.createElement("span", { className: "sr-gdot" }), /* @__PURE__ */ React.createElement("span", null, cat?.icon, " ", cat?.zh ?? catId), /* @__PURE__ */ React.createElement("span", { className: "sr-gen" }, cat?.en), /* @__PURE__ */ React.createElement("span", { className: "sr-gcount" }, list.length)), list.map((skill) => /* @__PURE__ */ React.createElement(
      Row,
      {
        key: skill.name + "|" + skill.path,
        skill,
        cat,
        open: Boolean(open[skill.name + "|" + skill.path]),
        toggle: () => setOpen((prev) => {
          const key = skill.name + "|" + skill.path;
          return { ...prev, [key]: !prev[key] };
        })
      }
    )));
  })));
  const chainView = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "sr-task" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      value: task,
      onChange: (event) => setTask(event.target.value),
      onKeyDown: (event) => {
        if (event.key === "Enter") void runChain();
      },
      placeholder: "\u63CF\u8FF0\u9879\u76EE\u6216\u4EFB\u52A1\uFF0C\u5982\uFF1A\u505A\u56FD\u81EA\u7136\u7B54\u8FA9PPT",
      spellCheck: false
    }
  ), /* @__PURE__ */ React.createElement("button", { onClick: () => void runChain(), disabled: chainLoading || !task.trim() }, chainLoading ? "\u2026" : "\u751F\u6210")), chainError ? /* @__PURE__ */ React.createElement("div", { className: "sr-err" }, "\u751F\u6210\u5931\u8D25\uFF1A", chainError) : null, /* @__PURE__ */ React.createElement("div", { className: "sr-list" }, !chain && !chainLoading ? /* @__PURE__ */ React.createElement("div", { className: "sr-empty" }, "\u8F93\u5165\u9879\u76EE\u76EE\u6807\uFF0C\u6309\u9636\u6BB5\u751F\u6210\u6280\u80FD\u94FE\u3002", /* @__PURE__ */ React.createElement("br", null), "\u4F8B\u5982\uFF1A\u5199\u4E00\u7BC7 Nature \u8BBA\u6587 / \u505A\u7B54\u8FA9 PPT / \u5F00\u53D1\u5E76\u8C03\u8BD5\u63D2\u4EF6") : null, chain ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "sr-tpl" }, "\u6A21\u677F\uFF1A", TEMPLATE_LABEL[chain.template] ?? chain.template, " \xB7 \u5171 ", chain.total, " \u4E2A\u6280\u80FD\u53EF\u9009", /* @__PURE__ */ React.createElement("button", { className: "sr-refresh", style: { marginLeft: 8 }, onClick: copyChain }, "\u590D\u5236\u6E05\u5355")), chain.chain.map((stage, index) => {
    const color = catMap.get(stage.skills[0]?.category ?? "")?.color ?? "#818cf8";
    const style = {
      "--c": color,
      "--cb": rgba(color, 0.14),
      "--cg": rgba(color, 0.25)
    };
    return /* @__PURE__ */ React.createElement("div", { className: "sr-stage", key: stage.id, style }, /* @__PURE__ */ React.createElement("div", { className: "sr-shead" }, /* @__PURE__ */ React.createElement("span", { className: "sr-step" }, index + 1), /* @__PURE__ */ React.createElement("span", null, stage.title)), /* @__PURE__ */ React.createElement("div", { className: "sr-shint" }, stage.hint), stage.skills.map((skill) => {
      const key = stage.id + ":" + skill.name;
      const done = Boolean(checked[key]);
      return /* @__PURE__ */ React.createElement("label", { key, className: "sr-skill" + (done ? " is-done" : "") }, /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "checkbox",
          checked: done,
          onChange: () => setChecked((prev) => ({ ...prev, [key]: !prev[key] }))
        }
      ), /* @__PURE__ */ React.createElement("span", { className: "sr-badge" }, skill.badge), /* @__PURE__ */ React.createElement("span", { className: "sr-spurpose", title: skill.purposeZh }, skill.purposeZh));
    }));
  })) : null));
  return /* @__PURE__ */ React.createElement("div", { className: "sr-root" }, /* @__PURE__ */ React.createElement("style", null, CSS), /* @__PURE__ */ React.createElement("div", { className: "sr-head" }, /* @__PURE__ */ React.createElement("span", { className: "sr-title" }, "\u6280\u80FD\u96F7\u8FBE"), /* @__PURE__ */ React.createElement("span", { className: "sr-count" }, total ? total + " \u9879\u6280\u80FD" : "\u626B\u63CF\u4E2D"), /* @__PURE__ */ React.createElement("button", { className: "sr-refresh", onClick: () => void load(), title: "\u91CD\u65B0\u626B\u63CF\u6280\u80FD\u5E93" }, "\u5237\u65B0")), /* @__PURE__ */ React.createElement("div", { className: "sr-tabs" }, /* @__PURE__ */ React.createElement("button", { className: "sr-tab" + (mode === "library" ? " is-on" : ""), onClick: () => setMode("library") }, "\u6280\u80FD\u5E93"), /* @__PURE__ */ React.createElement("button", { className: "sr-tab" + (mode === "chain" ? " is-on" : ""), onClick: () => setMode("chain") }, "\u4EFB\u52A1\u94FE\u8DEF")), mode === "library" ? libraryView : chainView, /* @__PURE__ */ React.createElement("div", { className: "sr-foot" }, mode === "library" ? "\u60AC\u505C\u67E5\u770B\u5927\u5B57\u7528\u9014 \xB7 \u70B9\u51FB\u56FA\u5B9A\u5C55\u5F00" : "\u52FE\u9009\u5373\u672C\u5730\u6E05\u5355 \xB7 \u53EF\u590D\u5236\u7ED9 agent"));
}
var name = "dsh-skill-radar-client";
var inject = ["slots"];
function apply(ctx) {
  const register = () => ctx.slots.register(
    {
      name: "sidebar.panellist",
      id: "skill-radar",
      order: 900,
      label: () => "\u6280\u80FD\u96F7\u8FBE"
    },
    SkillRadarPanel
  );
  if (typeof ctx.effect === "function") {
    ctx.effect(register, "skill-radar sidebar panel");
  } else {
    register();
  }
}
