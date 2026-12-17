window.__ModuleLoader__.load({
  id: 'dsh-skill-radar',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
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
  SkillRadarIcon: () => SkillRadarIcon,
  SkillRadarPanel: () => SkillRadarPanel,
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);
var React = __toESM(require("react"), 1);
var STORAGE_KEY = "dsh-skill-radar:project-map:v1";
var SOURCE_LABEL = {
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
function skillInvocation(skill) {
  return "\u8BF7\u4F7F\u7528\u300C" + skill.badge + "\u300D(" + skill.name + ")" + (skill.purposeZh ? "\uFF1A" + skill.purposeZh : "");
}
var CSS = [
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
function Row(props) {
  const { skill, cat, open, toggle, copied, failed, nameCopied, pathCopied, onCopy, onCopyName, onCopyPath, onRevert } = props;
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
      className: "sr-row" + (open ? " is-open" : "") + (copied ? " is-copied" : ""),
      style,
      title: skill.description,
      tabIndex: 0,
      onClick: onCopy,
      onKeyDown: (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onCopy();
        } else if (event.key === " ") {
          event.preventDefault();
          toggle();
        }
      }
    },
    /* @__PURE__ */ React.createElement("div", { className: "sr-rhead" }, /* @__PURE__ */ React.createElement("span", { className: "sr-badge" }, skill.badge), skill.refined ? /* @__PURE__ */ React.createElement("span", { className: "sr-refined", title: "\u5DF2\u5E94\u7528\u7528\u6237\u7EA7\u7CBE\u4FEE\u8986\u76D6\u5C42" }, "\u7CBE\u4FEE") : null, /* @__PURE__ */ React.createElement("span", { className: "sr-name" }, skill.name), /* @__PURE__ */ React.createElement("span", { className: "sr-src" }, skill.sources.map((source) => /* @__PURE__ */ React.createElement("span", { key: source, className: source === "dsh" ? "is-dsh" : void 0 }, SOURCE_LABEL[source] ?? source))), /* @__PURE__ */ React.createElement("span", { className: "sr-rowacts" }, copied ? /* @__PURE__ */ React.createElement("span", { className: "sr-copyflag" }, "\u5DF2\u590D\u5236") : failed ? /* @__PURE__ */ React.createElement("span", { className: "sr-copyfail" }, "\u590D\u5236\u5931\u8D25") : null, /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "sr-rowtoggle",
        title: open ? "\u6536\u8D77\u8BE6\u60C5" : "\u56FA\u5B9A\u5C55\u5F00\u8BE6\u60C5",
        onClick: (event) => {
          event.stopPropagation();
          toggle();
        }
      },
      open ? "\u25B4" : "\u25BE"
    ))),
    /* @__PURE__ */ React.createElement("div", { className: "sr-art" }, /* @__PURE__ */ React.createElement("div", { className: "sr-artinner" }, /* @__PURE__ */ React.createElement("div", { className: "sr-arttitle" }, skill.badge), /* @__PURE__ */ React.createElement("div", { className: "sr-purpose" }, skill.purposeZh || skill.description), skill.audience ? /* @__PURE__ */ React.createElement("div", { className: "sr-audience" }, /* @__PURE__ */ React.createElement("b", null, "\u9002\u7528"), skill.audience) : null, /* @__PURE__ */ React.createElement("div", { className: "sr-path" }, skill.path), /* @__PURE__ */ React.createElement("div", { className: "sr-artacts" }, /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "sr-reset",
        onClick: (event) => {
          event.stopPropagation();
          onCopyName();
        }
      },
      nameCopied ? "\u6280\u80FD\u540D\u5DF2\u590D\u5236 \u2713" : "\u590D\u5236\u6280\u80FD\u540D"
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "sr-reset",
        onClick: (event) => {
          event.stopPropagation();
          onCopyPath();
        }
      },
      pathCopied ? "\u8DEF\u5F84\u5DF2\u590D\u5236 \u2713" : "\u590D\u5236\u8DEF\u5F84"
    ), skill.refined && onRevert ? /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "sr-reset",
        title: "\u64A4\u9500\u8BE5\u6280\u80FD\u7684\u7CBE\u4FEE\u8986\u76D6\uFF0C\u6062\u590D\u672C\u5730\u89C4\u5219\u6807\u7B7E",
        onClick: (event) => {
          event.stopPropagation();
          onRevert();
        }
      },
      "\u6062\u590D\u672C\u5730\u6807\u7B7E"
    ) : null, /* @__PURE__ */ React.createElement("span", { className: copied ? "sr-copyflag" : "sr-arthint" }, copied ? "\u5DF2\u590D\u5236 \u2713" : "\u70B9\u51FB\u5361\u7247\u590D\u5236\u5524\u9192\u8BED"))))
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
  const [edits, setEdits] = React.useState({});
  const [chainTask, setChainTask] = React.useState("");
  const [copiedKey, setCopiedKey] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [refining, setRefining] = React.useState(false);
  const [refineMsg, setRefineMsg] = React.useState("");
  const [refineError, setRefineError] = React.useState("");
  const [baseChain, setBaseChain] = React.useState(null);
  const [picker, setPicker] = React.useState(null);
  const [pickerQuery, setPickerQuery] = React.useState("");
  const copyTimer = React.useRef(null);
  const chainListRef = React.useRef(null);
  const load = React.useCallback(async () => {
    setError("");
    setLoading(true);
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
      const json = await res.json();
      if (!json?.ok) return;
      const fresh = json.data;
      if (!fresh?.chain?.length) return;
      const freshSkills = /* @__PURE__ */ new Map();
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
            const skills2 = stage.skills.map((skill) => {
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
            const head = skills2[0];
            const edit = edits[stage.id];
            let wake = stage.wake;
            if (head && !edit?.wake) {
              wake = "\u73B0\u5728\u8FDB\u5165\u300C" + stage.title + "\u300D\u9636\u6BB5\uFF0C\u8BF7\u4F7F\u7528\u300C" + head.badge + "\u300D(" + head.name + ")\u3002\u76EE\u6807\uFF1A" + stage.hint + "\uFF1B\u4EA7\u51FA\uFF1A" + (edit?.output ?? stage.output) + "\uFF1B\u9A8C\u6536\uFF1A" + (edit?.acceptance ?? stage.acceptance) + "\u3002";
            }
            return { ...stage, skills: skills2, wake };
          })
        };
      });
      setBaseChain(fresh);
      setRefineMsg((prev) => prev ? prev + " \xB7 \u8282\u70B9\u5730\u56FE\u6807\u7B7E\u5DF2\u540C\u6B65" : prev);
    } catch {
    }
  }, [chainTask, chain, edits]);
  const postRefine = React.useCallback(
    async (payload, success) => {
      setRefineError("");
      setRefineMsg("");
      try {
        const res = await fetch("/api/skill-radar/refine", {
          method: "POST",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify(payload)
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) throw new Error(json?.error || "HTTP " + res.status);
        setRefineMsg(success(json.data ?? {}));
        await load();
        await refreshChainLabels();
      } catch (err) {
        setRefineError(String(err?.message ?? err));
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
        "\u5C06\u8C03\u7528\u5BBF\u4E3B\u6A21\u578B\u7CBE\u4FEE\u5168\u90E8 " + list.length + " \u9879\u6280\u80FD\uFF08\u7EA6 " + batches + " \u6279\uFF09\u3002\n\u53EA\u5199\u5165\u672C\u5730\u8986\u76D6\u5C42\uFF08~/.skill-radar/refinements.json\uFF09\uFF0C\u4E0D\u4F1A\u4FEE\u6539\u539F\u59CB SKILL.md" + (refinedNow ? "\uFF1B\u73B0\u6709 " + refinedNow + " \u6761\u7CBE\u4FEE\u4F1A\u88AB\u66F4\u65B0" : "") + "\u3002\n\n\u7EE7\u7EED\uFF1F"
      );
      if (!ok) return;
    }
    setRefining(true);
    try {
      await postRefine({ action: "refine" }, (data) => {
        const skipped = Array.isArray(data.skipped) ? data.skipped.length : 0;
        return "\u7CBE\u4FEE\u5B8C\u6210\uFF1A\u66F4\u65B0 " + (data.applied ?? 0) + " \u9879" + (skipped ? "\uFF0C\u8DF3\u8FC7 " + skipped + " \u9879" : "") + (data.model ? " \xB7 " + data.model : "");
      });
    } finally {
      setRefining(false);
    }
  }, [postRefine, skills]);
  const revertSkill = React.useCallback(
    async (name2) => {
      setRefining(true);
      try {
        await postRefine({ action: "revert", name: name2 }, () => "\u5DF2\u6062\u590D\u300C" + name2 + "\u300D\u7684\u672C\u5730\u89C4\u5219\u6807\u7B7E");
      } finally {
        setRefining(false);
      }
    },
    [postRefine]
  );
  const clearRefinements = React.useCallback(async () => {
    if (typeof window !== "undefined" && !window.confirm("\u6062\u590D\u5168\u90E8\u6280\u80FD\u7684\u672C\u5730\u89C4\u5219\u6807\u7B7E\uFF1F\u5DF2\u4FDD\u5B58\u7684\u7CBE\u4FEE\u8986\u76D6\u5C42\u4F1A\u88AB\u6E05\u7A7A\u3002")) return;
    setRefining(true);
    try {
      await postRefine({ action: "clear" }, (data) => "\u5DF2\u6062\u590D\u5168\u90E8\u672C\u5730\u6807\u7B7E\uFF08\u6E05\u7A7A " + (data.cleared ?? 0) + " \u6761\u7CBE\u4FEE\uFF09");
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
        setChain(saved.chain);
        setChainTask(String(saved.task ?? ""));
        setTask(String(saved.task ?? ""));
        setChecked(saved.checked && typeof saved.checked === "object" ? saved.checked : {});
        setEdits(saved.edits && typeof saved.edits === "object" ? saved.edits : {});
        setBaseChain(saved.base?.chain?.length ? saved.base : saved.chain);
        setMode("chain");
      }
    } catch {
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
    }
  }, [chain, chainTask, baseChain, checked, edits]);
  React.useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);
  const runChain = React.useCallback(
    async (override) => {
      const q = (override ?? task).trim();
      if (!q) return;
      const hasProgress = Object.keys(checked).some((key) => checked[key]);
      const hasEdits = Object.keys(edits).length > 0;
      if (chain && (hasProgress || hasEdits) && typeof window !== "undefined") {
        if (!window.confirm("\u91CD\u65B0\u751F\u6210\u4F1A\u6E05\u7A7A\u5F53\u524D\u8282\u70B9\u7684\u52FE\u9009\u4E0E\u7F16\u8F91\uFF0C\u7EE7\u7EED\uFF1F")) return;
      }
      setChainLoading(true);
      setChainError("");
      try {
        const res = await fetch("/api/skill-radar/recommend?q=" + encodeURIComponent(q) + "&limit=12", {
          headers: { accept: "application/json" }
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const json = await res.json();
        if (!json?.ok) throw new Error(json?.error || "\u63A5\u53E3\u8FD4\u56DE\u5931\u8D25");
        const data = json.data;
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
        setChainError(String(err?.message ?? err));
      } finally {
        setChainLoading(false);
      }
    },
    [task, chain, checked, edits]
  );
  const copyText = React.useCallback(async (text, key = "") => {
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
  const isCopied = React.useCallback((key) => copiedKey === key, [copiedKey]);
  const isCopyFailed = React.useCallback((key) => copiedKey === "!" + key, [copiedKey]);
  const stageValue = React.useCallback(
    (stage, field) => edits[stage.id]?.[field] ?? String(stage[field] ?? ""),
    [edits]
  );
  const replaceSkill = React.useCallback(
    (stageId, index, skill) => {
      const currentStage = chain?.chain.find((item) => item.id === stageId);
      const prevHead = currentStage?.skills[0];
      const existingWake = edits[stageId]?.wake;
      let replacementWake;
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
            const skills2 = stage.skills.map(
              (item, i) => i === index ? {
                name: skill.name,
                badge: skill.badge,
                category: skill.category,
                categoryZh: categories.find((cat) => cat.id === skill.category)?.zh ?? skill.category,
                purposeZh: skill.purposeZh,
                sources: skill.sources,
                score: 0,
                role: item.role ?? (i === 0 ? "primary" : "backup")
              } : item
            );
            const edit = edits[stageId];
            const head = skills2[0];
            const wake = replacementWake !== void 0 ? replacementWake : "\u73B0\u5728\u8FDB\u5165\u300C" + stage.title + "\u300D\u9636\u6BB5\uFF0C\u8BF7\u4F7F\u7528\u300C" + head.badge + "\u300D(" + head.name + ")\u3002\u76EE\u6807\uFF1A" + stage.hint + "\uFF1B\u4EA7\u51FA\uFF1A" + (edit?.output ?? stage.output) + "\uFF1B\u9A8C\u6536\uFF1A" + (edit?.acceptance ?? stage.acceptance) + "\u3002";
            return { ...stage, skills: skills2, wake };
          })
        };
      });
      if (replacementWake !== void 0) {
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
    (stageId) => {
      setEdits((prev) => {
        const next = { ...prev };
        delete next[stageId];
        return next;
      });
      setChain((prev) => {
        const original = baseChain?.chain.find((stage) => stage.id === stageId);
        if (!prev || !original) return prev;
        return { ...prev, chain: prev.chain.map((stage) => stage.id === stageId ? original : stage) };
      });
    },
    [baseChain]
  );
  const stageText = React.useCallback(
    (stage, index) => {
      const items = stage.skills.map((skill) => {
        const key = stage.id + ":" + skill.name;
        const role = skill.role === "primary" || !skill.role && skill === stage.skills[0] ? "\u4E3B\u9009" : "\u5907\u9009";
        return "- [" + (checked[key] ? "x" : " ") + "] " + role + " " + skill.badge + " (" + skill.name + ")";
      });
      return index + 1 + ". " + stage.title + "\n   \u76EE\u6807\uFF1A" + stage.hint + "\n" + items.join("\n") + "\n   \u5524\u9192\uFF1A" + stageValue(stage, "wake") + "\n   \u4EA7\u51FA\uFF1A" + stageValue(stage, "output") + "\n   \u9A8C\u6536\uFF1A" + stageValue(stage, "acceptance");
    },
    [checked, stageValue]
  );
  const copyChain = React.useCallback(() => {
    if (!chain) return;
    const text = chain.chain.map((stage, index) => stageText(stage, index)).join("\n\n");
    const goal = chainTask.trim() ? "\u9879\u76EE\u76EE\u6807\uFF1A" + chainTask.trim() + "\n\n" : "";
    void copyText("\u6280\u80FD\u96F7\u8FBE \xB7 \u9879\u76EE\u8282\u70B9\u6280\u80FD\u6E05\u5355\n\n" + goal + text, "map");
  }, [chain, chainTask, copyText, stageText]);
  const flowPrompt = React.useMemo(() => {
    const templateName = chain ? TEMPLATE_LABEL[chain.template] ?? chain.template : "\u901A\u7528";
    const goal = chainTask.trim() || task.trim() || "\uFF08\u586B\u5199\u9879\u76EE\u76EE\u6807\uFF09";
    const header = "\u8BF7\u6309\u4E0B\u9762\u7684\u6280\u80FD\u6D41\u7A0B\u63A8\u8FDB\u8FD9\u4E2A\u9879\u76EE\u3002\n\n\u6267\u884C\u89C4\u5219\uFF1A\n1. \u6BCF\u8FDB\u5165\u4E00\u4E2A\u9636\u6BB5\uFF0C\u5148\u7528\u4E00\u884C\u8BF4\u660E\u300C\u5F53\u524D\u9636\u6BB5 + \u4F7F\u7528\u7684 skill + \u76EE\u7684\u300D\uFF0C\u518D\u8C03\u7528\u5BF9\u5E94 skill\u3002\n2. \u4E3B\u9009\u6280\u80FD\u4E0D\u9002\u7528\u65F6\u6539\u7528\u5907\u9009\u6280\u80FD\uFF1B\u66FF\u6362\u6280\u80FD\u65F6\u8BF4\u660E\u539F\u56E0\u3002\n3. \u6BCF\u9636\u6BB5\u7ED3\u675F\u6309\u300C\u9A8C\u6536\u300D\u81EA\u68C0\u5E76\u6C47\u62A5\u4EA7\u51FA\uFF0C\u518D\u8FDB\u5165\u4E0B\u4E00\u9636\u6BB5\u3002\n4. \u5168\u90E8\u9636\u6BB5\u7ED3\u675F\u540E\u6C47\u603B\uFF1A\u5DF2\u5B8C\u6210\u4EA7\u51FA\u3001\u672A\u5B8C\u6210\u9879\u3001\u98CE\u9669\u3002\n\n\u9879\u76EE\u76EE\u6807\uFF1A" + goal + "\n\u6D41\u7A0B\u6A21\u677F\uFF1A" + templateName + "\n";
    if (!chain) {
      return header + "\n\u6D41\u7A0B\u6846\u67B6\uFF08\u6309\u9700\u586B\u5199\uFF09\uFF1A\n\n\u9636\u6BB5 1\uFF5C\u9700\u6C42\u6F84\u6E05\n- \u76EE\u6807\uFF1A\n- \u4F7F\u7528 skill\uFF1A\u4E3B\u9009\u300C\u5FBD\u7AE0\u300D(name)\uFF1B\u5907\u9009\u300C\u5FBD\u7AE0\u300D(name)\n- \u5524\u9192\u8BED\uFF1A\n- \u4EA7\u51FA\uFF1A\n- \u9A8C\u6536\uFF1A\n\n\u9636\u6BB5 2\uFF5C\u65B9\u6848\u8BBE\u8BA1\n- \u76EE\u6807\uFF1A\n- \u4F7F\u7528 skill\uFF1A\u4E3B\u9009\u300C\u5FBD\u7AE0\u300D(name)\uFF1B\u5907\u9009\u300C\u5FBD\u7AE0\u300D(name)\n- \u5524\u9192\u8BED\uFF1A\n- \u4EA7\u51FA\uFF1A\n- \u9A8C\u6536\uFF1A\n\n\u9636\u6BB5 3\uFF5C\u6267\u884C\u4EA4\u4ED8\n- \u76EE\u6807\uFF1A\n- \u4F7F\u7528 skill\uFF1A\u4E3B\u9009\u300C\u5FBD\u7AE0\u300D(name)\uFF1B\u5907\u9009\u300C\u5FBD\u7AE0\u300D(name)\n- \u5524\u9192\u8BED\uFF1A\n- \u4EA7\u51FA\uFF1A\n- \u9A8C\u6536\uFF1A\n";
    }
    const stages = chain.chain.map((stage, index) => {
      const lines = stage.skills.map((skill) => {
        const role = skill.role === "primary" || !skill.role && skill === stage.skills[0] ? "\u4E3B\u9009" : "\u5907\u9009";
        return "- " + role + "\uFF1A" + skill.badge + " (" + skill.name + ")" + (skill.purposeZh ? " \u2014 " + skill.purposeZh : "");
      });
      return "\u9636\u6BB5 " + (index + 1) + "\uFF5C" + stage.title + "\n- \u76EE\u6807\uFF1A" + stage.hint + "\n" + lines.join("\n") + "\n- \u5524\u9192\u8BED\uFF1A" + stageValue(stage, "wake") + "\n- \u4EA7\u51FA\uFF1A" + stageValue(stage, "output") + "\n- \u9A8C\u6536\uFF1A" + stageValue(stage, "acceptance");
    });
    return header + "\n\u6D41\u7A0B\u9636\u6BB5\uFF1A\n\n" + stages.join("\n\n");
  }, [chain, chainTask, task, stageValue]);
  const copyFlowPrompt = React.useCallback(() => {
    void copyText(flowPrompt, "prompt");
  }, [copyText, flowPrompt]);
  const counts = React.useMemo(() => {
    const map = {};
    for (const skill of skills ?? []) map[skill.category] = (map[skill.category] ?? 0) + 1;
    return map;
  }, [skills]);
  const catMap = React.useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const pickerPool = React.useMemo(() => {
    const stage = picker && chain ? chain.chain.find((item) => item.id === picker.stageId) : void 0;
    if (!stage) return [];
    const skip = new Set(stage.skills.map((item) => item.name.toLowerCase()));
    const q = pickerQuery.trim().toLowerCase();
    const seen = /* @__PURE__ */ new Set();
    const list = [];
    const push = (item, description, candidate) => {
      const key = item.name.toLowerCase();
      if (seen.has(key) || skip.has(key)) return;
      const hit = !q || key.includes(q) || item.badge.toLowerCase().includes(q) || item.purposeZh.toLowerCase().includes(q) || (item.audience ?? "").toLowerCase().includes(q) || description.toLowerCase().includes(q);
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
      return skill.name.toLowerCase().includes(q) || skill.badge.toLowerCase().includes(q) || skill.purposeZh.toLowerCase().includes(q) || (skill.audience ?? "").toLowerCase().includes(q) || skill.description.toLowerCase().includes(q);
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
  const refinedCount = React.useMemo(
    () => (skills ?? []).filter((skill) => skill.refined).length,
    [skills]
  );
  const libraryView = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "sr-search" }, /* @__PURE__ */ React.createElement(
    "input",
    {
      value: query,
      onChange: (event) => setQuery(event.target.value),
      onKeyDown: (event) => {
        if (event.key === "Escape") setQuery("");
      },
      placeholder: "\u641C\u7D22\u6280\u80FD\u540D / \u4E2D\u6587\u6807\u7B7E / \u7528\u9014 / \u9002\u7528\u5BF9\u8C61",
      spellCheck: false
    }
  ), query ? /* @__PURE__ */ React.createElement("button", { className: "sr-clear", title: "\u6E05\u7A7A\u641C\u7D22 (Esc)", onClick: () => setQuery("") }, "\xD7") : null), /* @__PURE__ */ React.createElement("div", { className: "sr-legend" }, /* @__PURE__ */ React.createElement(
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
  ))), error ? /* @__PURE__ */ React.createElement("div", { className: "sr-err" }, "\u8BFB\u53D6\u6280\u80FD\u5931\u8D25\uFF1A", error, /* @__PURE__ */ React.createElement("div", { style: { marginTop: 6 } }, /* @__PURE__ */ React.createElement("button", { className: "sr-refresh", onClick: () => void load() }, "\u91CD\u8BD5"))) : null, /* @__PURE__ */ React.createElement("div", { className: "sr-list" }, skills === null && !error ? /* @__PURE__ */ React.createElement("div", { className: "sr-empty" }, "\u6B63\u5728\u626B\u63CF\u672C\u5730\u6280\u80FD\u5E93\u2026") : null, skills !== null && (skills?.length ?? 0) === 0 && !error ? /* @__PURE__ */ React.createElement("div", { className: "sr-empty" }, "\u8FD8\u6CA1\u6709\u53D1\u73B0\u6280\u80FD", /* @__PURE__ */ React.createElement("br", null), "\u5728 DSH \u5B89\u88C5\u6280\u80FD\u540E\u70B9\u53F3\u4E0A\u89D2\u5237\u65B0\uFF1B\u4E5F\u4F1A\u81EA\u52A8\u8BFB\u53D6 DSH \u539F\u751F\u6280\u80FD\u76EE\u5F55\u3002") : null, skills !== null && (skills?.length ?? 0) > 0 && filtered.length === 0 && !error ? /* @__PURE__ */ React.createElement("div", { className: "sr-empty" }, "\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD", query || active !== "all" ? /* @__PURE__ */ React.createElement("div", { style: { marginTop: 8 } }, /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "sr-reset",
      onClick: () => {
        setQuery("");
        setActive("all");
      }
    },
    "\u6E05\u7A7A\u641C\u7D22\u4E0E\u7B5B\u9009"
  )) : null) : null, groups.map(([catId, list]) => {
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
        }),
        copied: isCopied("skill:" + skill.name),
        failed: isCopyFailed("skill:" + skill.name),
        nameCopied: isCopied("skillname:" + skill.name),
        pathCopied: isCopied("path:" + skill.name),
        onCopy: () => void copyText(skillInvocation(skill), "skill:" + skill.name),
        onCopyName: () => void copyText(skill.name, "skillname:" + skill.name),
        onCopyPath: () => void copyText(skill.path, "path:" + skill.name),
        onRevert: skill.refined ? () => void revertSkill(skill.name) : void 0
      }
    )));
  })));
  const progress = React.useMemo(() => {
    if (!chain) return { done: 0, total: 0 };
    let done = 0;
    let total2 = 0;
    for (const stage of chain.chain) {
      for (const skill of stage.skills) {
        total2 += 1;
        if (checked[stage.id + ":" + skill.name]) done += 1;
      }
    }
    return { done, total: total2 };
  }, [chain, checked]);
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
  ), /* @__PURE__ */ React.createElement("button", { onClick: () => void runChain(), disabled: chainLoading || !task.trim() }, chainLoading ? "\u751F\u6210\u4E2D\u2026" : "\u751F\u6210")), chainError ? /* @__PURE__ */ React.createElement("div", { className: "sr-err" }, "\u751F\u6210\u5931\u8D25\uFF1A", chainError) : null, /* @__PURE__ */ React.createElement("div", { className: "sr-list", ref: chainListRef }, !chain && !chainLoading ? /* @__PURE__ */ React.createElement("div", { className: "sr-empty" }, "\u8F93\u5165\u9879\u76EE\u76EE\u6807\uFF0C\u6309\u9636\u6BB5\u751F\u6210\u9879\u76EE\u8282\u70B9\u6280\u80FD\u5730\u56FE\u3002", /* @__PURE__ */ React.createElement("div", { className: "sr-examples" }, ["\u5199\u4E00\u7BC7 Nature \u8BBA\u6587", "\u505A\u56FD\u81EA\u7136\u7B54\u8FA9 PPT", "\u5F00\u53D1\u5E76\u8C03\u8BD5 DSH \u63D2\u4EF6"].map((example) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: example,
      className: "sr-ex",
      onClick: () => {
        setTask(example);
        void runChain(example);
      }
    },
    example
  ))), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 12 } }, /* @__PURE__ */ React.createElement("button", { className: "sr-reset", onClick: copyFlowPrompt }, isCopied("prompt") ? "\u5DF2\u590D\u5236\u7A7A\u767D\u6D41\u7A0B\u6846\u67B6 \u2713" : "\u590D\u5236\u7A7A\u767D\u6D41\u7A0B\u6846\u67B6"))) : null, chain ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "sr-tpl" }, /* @__PURE__ */ React.createElement("span", null, "\u6A21\u677F\uFF1A", TEMPLATE_LABEL[chain.template] ?? chain.template), /* @__PURE__ */ React.createElement("span", null, "\xB7"), /* @__PURE__ */ React.createElement("span", null, "\u53EF\u9009\u6280\u80FD\u5E93 ", chain.total), /* @__PURE__ */ React.createElement("span", { className: "sr-progress" }, "\xB7 \u8282\u70B9\u8FDB\u5EA6 ", progress.done, "/", progress.total), /* @__PURE__ */ React.createElement("span", { className: "sr-tplacts" }, /* @__PURE__ */ React.createElement("button", { className: "sr-action is-primary", onClick: copyFlowPrompt }, isCopied("prompt") ? "\u5DF2\u590D\u5236 \u2713" : isCopyFailed("prompt") ? "\u590D\u5236\u5931\u8D25" : "\u590D\u5236\u6D41\u7A0B\u63D0\u793A\u8BCD"), /* @__PURE__ */ React.createElement("button", { className: "sr-action", onClick: copyChain }, isCopied("map") ? "\u5DF2\u590D\u5236 \u2713" : isCopyFailed("map") ? "\u590D\u5236\u5931\u8D25" : "\u590D\u5236\u6E05\u5355"))), chain.total === 0 ? /* @__PURE__ */ React.createElement("div", { className: "sr-note" }, "\u5F53\u524D\u6CA1\u6709\u53D1\u73B0\u672C\u5730\u6280\u80FD\uFF0C\u5DF2\u6309\u901A\u7528\u9636\u6BB5\u751F\u6210\u6D41\u7A0B\u6846\u67B6\uFF1B\u53EF\u5148\u590D\u5236\u63D0\u793A\u8BCD\u7ED9 agent\uFF0C\u5B89\u88C5\u6280\u80FD\u540E\u91CD\u65B0\u751F\u6210\u3002") : null, chain.chain.map((stage, index) => {
    const color = catMap.get(stage.skills[0]?.category ?? "")?.color ?? "#818cf8";
    const style = {
      "--c": color,
      "--cb": rgba(color, 0.14),
      "--cg": rgba(color, 0.25)
    };
    const wake = stageValue(stage, "wake");
    const output = stageValue(stage, "output");
    const acceptance = stageValue(stage, "acceptance");
    const stageDone = stage.skills.length > 0 && stage.skills.every((skill) => checked[stage.id + ":" + skill.name]);
    const updateEdit = (field, value) => {
      setEdits((prev) => ({
        ...prev,
        [stage.id]: { ...prev[stage.id], [field]: value }
      }));
    };
    return /* @__PURE__ */ React.createElement("div", { className: "sr-stage" + (stageDone ? " is-done" : ""), key: stage.id, style }, /* @__PURE__ */ React.createElement("div", { className: "sr-shead" }, /* @__PURE__ */ React.createElement("span", { className: "sr-step" }, stageDone ? "\u2713" : index + 1), /* @__PURE__ */ React.createElement("span", null, stage.title), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "sr-mini",
        style: { marginLeft: "auto" },
        onClick: () => void copyText(stageText(stage, index), "stage:" + stage.id),
        title: "\u590D\u5236\u8FD9\u4E2A\u8282\u70B9\u7684\u5B8C\u6574\u8BF4\u660E"
      },
      isCopied("stage:" + stage.id) ? "\u5DF2\u590D\u5236 \u2713" : "\u590D\u5236\u8282\u70B9"
    )), /* @__PURE__ */ React.createElement("div", { className: "sr-shint" }, stage.hint), stage.skills.map((skill, skillIndex) => {
      const key = stage.id + ":" + skill.name;
      const done = Boolean(checked[key]);
      const role = skill.role ?? (skillIndex === 0 ? "primary" : "backup");
      const pickerOpen = picker?.stageId === stage.id && picker.index === skillIndex;
      return /* @__PURE__ */ React.createElement("div", { className: "sr-skillrow", key }, /* @__PURE__ */ React.createElement(
        "input",
        {
          type: "checkbox",
          className: "sr-check",
          checked: done,
          title: "\u6807\u8BB0\u8BE5\u6280\u80FD\u5DF2\u5B8C\u6210",
          onChange: () => setChecked((prev) => ({ ...prev, [key]: !prev[key] }))
        }
      ), /* @__PURE__ */ React.createElement(
        "button",
        {
          className: "sr-skill" + (done ? " is-done" : ""),
          title: "\u70B9\u51FB\u590D\u5236\u5524\u9192\u8BED\uFF1A" + skill.name + (skill.purposeZh ? "\uFF5C" + skill.purposeZh : "") + (skill.audience ? "\uFF5C\u9002\u7528\uFF1A" + skill.audience : ""),
          onClick: () => void copyText(skillInvocation(skill), "chainskill:" + key)
        },
        /* @__PURE__ */ React.createElement("span", { className: "sr-role" + (role === "primary" ? " is-main" : "") }, role === "primary" ? "\u4E3B\u9009" : "\u5907\u9009"),
        /* @__PURE__ */ React.createElement("span", { className: "sr-badge" }, skill.badge),
        /* @__PURE__ */ React.createElement("span", { className: "sr-spurpose", title: skill.purposeZh }, skill.purposeZh)
      ), isCopied("chainskill:" + key) ? /* @__PURE__ */ React.createElement("span", { className: "sr-copyflag" }, "\u5DF2\u590D\u5236") : null, /* @__PURE__ */ React.createElement(
        "button",
        {
          className: "sr-swap" + (pickerOpen ? " is-on" : ""),
          title: "\u4ECE\u5019\u9009\u6C60\u66FF\u6362\u8FD9\u4E2A\u6280\u80FD",
          onClick: () => {
            if (pickerOpen) {
              setPicker(null);
            } else {
              setPicker({ stageId: stage.id, index: skillIndex });
              setPickerQuery("");
            }
          }
        },
        "\u66FF\u6362"
      ));
    }), picker?.stageId === stage.id ? /* @__PURE__ */ React.createElement("div", { className: "sr-picker" }, /* @__PURE__ */ React.createElement(
      "input",
      {
        value: pickerQuery,
        onChange: (event) => setPickerQuery(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Escape") {
            setPicker(null);
            setPickerQuery("");
          }
        },
        placeholder: "\u641C\u7D22\u6280\u80FD\u540D / \u5FBD\u7AE0 / \u7528\u9014",
        spellCheck: false
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "sr-pickcount" }, "\u5171 ", pickerPool.length, " \u4E2A\u53EF\u9009 \xB7 \u70B9\u51FB\u5373\u66FF\u6362"), /* @__PURE__ */ React.createElement("div", { className: "sr-picklist" }, pickerPool.map((option) => /* @__PURE__ */ React.createElement(
      "button",
      {
        key: option.name,
        className: "sr-pickopt",
        onClick: () => replaceSkill(stage.id, picker.index, option)
      },
      /* @__PURE__ */ React.createElement("span", { className: "sr-pickbadge", style: { color: option.color, borderColor: option.color } }, option.badge),
      /* @__PURE__ */ React.createElement("span", { className: "sr-pickname" }, option.name),
      /* @__PURE__ */ React.createElement("span", { className: "sr-pickhint" }, option.candidate ? "\u63A8\u8350\u5019\u9009" : ""),
      /* @__PURE__ */ React.createElement("span", { className: "sr-pickpurpose" }, option.purposeZh)
    )), pickerPool.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "sr-pickempty" }, "\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD") : null), /* @__PURE__ */ React.createElement("button", { className: "sr-reset", onClick: () => setPicker(null) }, "\u53D6\u6D88")) : null, /* @__PURE__ */ React.createElement("div", { className: "sr-facts" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, "\u4EA7\u51FA"), /* @__PURE__ */ React.createElement("span", null, output)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("b", null, "\u9A8C\u6536"), /* @__PURE__ */ React.createElement("span", null, acceptance))), /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "sr-wake",
        title: "\u70B9\u51FB\u590D\u5236\u5524\u9192\u8BED",
        onClick: () => void copyText(wake, "wake:" + stage.id)
      },
      /* @__PURE__ */ React.createElement("div", { className: "sr-wakehead" }, /* @__PURE__ */ React.createElement("span", null, "\u5524\u9192\u8BED"), /* @__PURE__ */ React.createElement(
        "button",
        {
          className: "sr-mini",
          onClick: (event) => {
            event.stopPropagation();
            void copyText(wake, "wake:" + stage.id);
          }
        },
        isCopied("wake:" + stage.id) ? "\u5DF2\u590D\u5236 \u2713" : "\u70B9\u51FB\u590D\u5236"
      )),
      wake
    ), /* @__PURE__ */ React.createElement("details", { className: "sr-edit" }, /* @__PURE__ */ React.createElement("summary", null, "\u7F16\u8F91\u8282\u70B9"), /* @__PURE__ */ React.createElement("div", { className: "sr-editgrid" }, /* @__PURE__ */ React.createElement("label", null, "\u5524\u9192\u8BED", /* @__PURE__ */ React.createElement("textarea", { rows: 2, value: wake, onChange: (event) => updateEdit("wake", event.target.value) })), /* @__PURE__ */ React.createElement("label", null, "\u4EA7\u51FA\u7269", /* @__PURE__ */ React.createElement("textarea", { rows: 2, value: output, onChange: (event) => updateEdit("output", event.target.value) })), /* @__PURE__ */ React.createElement("label", null, "\u9A8C\u6536\u6807\u51C6", /* @__PURE__ */ React.createElement("textarea", { rows: 2, value: acceptance, onChange: (event) => updateEdit("acceptance", event.target.value) })), /* @__PURE__ */ React.createElement(
      "button",
      {
        className: "sr-reset",
        title: "\u6062\u590D\u8BE5\u8282\u70B9\u7684\u63A8\u8350\u6280\u80FD\u4E0E\u6587\u6848\uFF0C\u6E05\u9664\u672C\u5730\u7F16\u8F91",
        onClick: () => resetStage(stage.id)
      },
      "\u6062\u590D\u672C\u8282\u70B9\u63A8\u8350"
    ))));
  })) : null));
  return /* @__PURE__ */ React.createElement("div", { className: "sr-root" }, /* @__PURE__ */ React.createElement("style", null, CSS), /* @__PURE__ */ React.createElement("div", { className: "sr-head" }, /* @__PURE__ */ React.createElement("span", { className: "sr-title" }, "\u6280\u80FD\u96F7\u8FBE"), /* @__PURE__ */ React.createElement("span", { className: "sr-count" }, total ? total + " \u9879\u6280\u80FD" + (refinedCount ? " \xB7 \u7CBE\u4FEE " + refinedCount : "") : loading ? "\u626B\u63CF\u4E2D\u2026" : "0 \u9879\u6280\u80FD"), /* @__PURE__ */ React.createElement("div", { className: "sr-headacts" }, refinedCount > 0 ? /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "sr-refresh",
      onClick: () => void clearRefinements(),
      disabled: refining || loading,
      title: "\u6E05\u7A7A\u7CBE\u4FEE\u8986\u76D6\u5C42\uFF0C\u6062\u590D\u5168\u90E8\u672C\u5730\u89C4\u5219\u6807\u7B7E"
    },
    "\u6062\u590D"
  ) : null, /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "sr-refine",
      onClick: () => void refineSkills(),
      disabled: refining || loading,
      title: "\u663E\u5F0F\u8C03\u7528\u5BBF\u4E3B\u6A21\u578B\u7CBE\u4FEE\u6280\u80FD\u5FBD\u7AE0\u3001\u7528\u9014\u548C\u9002\u7528\u5BF9\u8C61\uFF08\u53EA\u5199\u672C\u5730\u8986\u76D6\u5C42\uFF0C\u4E0D\u6539\u539F\u59CB SKILL.md\uFF09"
    },
    refining ? "\u7CBE\u4FEE\u4E2D\u2026" : refinedCount > 0 ? "\u91CD\u7CBE\u4FEE" : "\u7CBE\u4FEE\u7528\u9014"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      className: "sr-refresh",
      onClick: () => void load(),
      disabled: loading || refining,
      title: "\u91CD\u65B0\u626B\u63CF\u6280\u80FD\u5E93"
    },
    loading ? "\u626B\u63CF\u4E2D\u2026" : "\u5237\u65B0"
  ))), /* @__PURE__ */ React.createElement("div", { className: "sr-tabs" }, /* @__PURE__ */ React.createElement("button", { className: "sr-tab" + (mode === "library" ? " is-on" : ""), onClick: () => setMode("library") }, "\u6280\u80FD\u5E93"), /* @__PURE__ */ React.createElement("button", { className: "sr-tab" + (mode === "chain" ? " is-on" : ""), onClick: () => setMode("chain") }, "\u8282\u70B9\u5730\u56FE")), refineError ? /* @__PURE__ */ React.createElement("div", { className: "sr-err" }, "\u7CBE\u4FEE\u5931\u8D25\uFF1A", refineError) : null, refineMsg ? /* @__PURE__ */ React.createElement("div", { className: "sr-note" }, /* @__PURE__ */ React.createElement("span", null, refineMsg), /* @__PURE__ */ React.createElement("button", { className: "sr-mini", onClick: () => setRefineMsg("") }, "\u5173\u95ED")) : null, mode === "library" ? libraryView : chainView, /* @__PURE__ */ React.createElement("div", { className: "sr-foot" }, mode === "library" ? "\u60AC\u505C\u67E5\u770B\u5927\u5B57\u7528\u9014 \xB7 \u70B9\u51FB\u5361\u7247\u590D\u5236\u5524\u9192\u8BED \xB7 \u70B9 \u25BE \u56FA\u5B9A\u5C55\u5F00" : "\u70B9\u51FB\u6280\u80FD\u4E0E\u5524\u9192\u8BED\u5373\u53EF\u590D\u5236 \xB7 \u81EA\u52A8\u4FDD\u5B58\u5728\u672C\u673A"));
}
var name = "dsh-skill-radar-client";
var inject = ["slots"];
function SkillRadarIcon({ size = 16, active = false }) {
  return /* @__PURE__ */ React.createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      "aria-hidden": "true",
      style: { opacity: active ? 1 : 0.78 }
    },
    /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "9", stroke: "currentColor", strokeWidth: "1.7" }),
    /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "4.5", stroke: "currentColor", strokeWidth: "1.4", opacity: ".5" }),
    /* @__PURE__ */ React.createElement("path", { d: "M12 12 18.5 5.5", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round" }),
    /* @__PURE__ */ React.createElement("circle", { cx: "16.2", cy: "7.8", r: "1.7", fill: "currentColor" }),
    /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "1.3", fill: "currentColor" })
  );
}
function apply(ctx) {
  const registerMain = () => ctx.slots.inject(
    "main",
    () => ctx.slots.register({ name: "main", key: "skill-radar" }, SkillRadarPanel)
  );
  const registerEntry = () => ctx.slots.inject(
    "sidebar.panellist",
    () => ctx.slots.register(
      {
        name: "sidebar.panellist",
        id: "skill-radar",
        order: 900,
        label: () => "\u6280\u80FD\u96F7\u8FBE"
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
    return module.exports;
  }
});
