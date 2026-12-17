// src/core.ts
import { homedir } from "node:os";
import { mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { parse as parseYaml } from "yaml";
var CATEGORIES = [
  { id: "design", zh: "\u8BBE\u8BA1\u6F14\u793A", en: "Design", color: "#f472b6", icon: "\u{1F3A8}" },
  { id: "writing", zh: "\u79D1\u7814\u5199\u4F5C", en: "Writing", color: "#a78bfa", icon: "\u270D\uFE0F" },
  { id: "research", zh: "\u79D1\u7814\u5206\u6790", en: "Research", color: "#34d399", icon: "\u{1F52C}" },
  { id: "knowledge", zh: "\u77E5\u8BC6\u7BA1\u7406", en: "Knowledge", color: "#fbbf24", icon: "\u{1F4DA}" },
  { id: "docs", zh: "\u6587\u6863\u529E\u516C", en: "Docs", color: "#94a3b8", icon: "\u{1F4C4}" },
  { id: "coding", zh: "\u7F16\u7A0B\u5F00\u53D1", en: "Coding", color: "#22d3ee", icon: "\u26A1" },
  { id: "ops", zh: "\u7CFB\u7EDF\u8FD0\u7EF4", en: "Ops", color: "#60a5fa", icon: "\u{1F6E0}" },
  { id: "general", zh: "\u901A\u7528", en: "General", color: "#cbd5e1", icon: "\u2728" }
];
var SOURCE_LABELS = {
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
var TEMPLATE_LABELS = {
  paper: "\u8BBA\u6587",
  ppt: "\u6F14\u793A",
  coding: "\u5F00\u53D1",
  knowledge: "\u77E5\u8BC6\u5E93",
  docs: "\u6587\u6863",
  general: "\u901A\u7528"
};
function sourceLabel(key) {
  return SOURCE_LABELS[key] ?? key;
}
var CATEGORY_RULES = [
  { id: "design", words: ["ppt", "presentation", "slide", "image", "chart", "figure", "figures", "poster", "diagram", "drawing", "render", "pcb", "frontend", "ui", "ux", "print3d", "simulation", "\u8BBE\u8BA1", "\u56FE\u8868", "\u7ED8\u56FE", "\u914D\u8272", "\u6D77\u62A5"] },
  { id: "writing", words: ["paper", "manuscript", "nature", "polish", "writing", "write", "nsfc", "academic", "citation", "reference", "reviewer", "response", "patent", "abstract", "essay", "draft", "\u8BBA\u6587", "\u5199\u4F5C", "\u6DA6\u8272", "\u6295\u7A3F", "\u5BA1\u7A3F", "\u4E13\u5229", "\u6458\u8981"] },
  { id: "research", words: ["research", "experiment", "analysis", "statistic", "kaggle", "dataset", "data-acquisition", "scientific", "ideation", "fea", "survey", "\u8C03\u7814", "\u5B9E\u9A8C", "\u5206\u6790", "\u7EDF\u8BA1", "\u6570\u636E"] },
  { id: "knowledge", words: ["obsidian", "literature", "zotero", "knowledge", "note", "vault", "\u6587\u732E", "\u77E5\u8BC6\u5E93", "\u7B14\u8BB0", "\u9605\u8BFB"] },
  { id: "docs", words: ["document", "spreadsheet", "excel", "pdf", "docx", "archive", "office", "file", "\u6A21\u677F", "\u6587\u6863", "\u8868\u683C", "\u6587\u4EF6", "\u6574\u7406"] },
  { id: "coding", words: ["bug", "debug", "code", "coding", "git", "test", "review", "app", "web", "game", "typescript", "python", "api", "plugin", "hook", "command", "refactor", "verification", "\u4EE3\u7801", "\u8C03\u8BD5", "\u7F16\u7A0B", "\u5F00\u53D1", "\u6D4B\u8BD5", "\u63D2\u4EF6"] },
  { id: "ops", words: ["disk", "mcp", "cli", "orchestration", "computer", "agent", "skill", "workflow", "\u7CFB\u7EDF", "\u78C1\u76D8", "\u8FD0\u7EF4", "\u7F16\u6392", "\u6280\u80FD"] }
];
var BADGES = {
  "agent-output-spec": "\u4EA7\u51FA\u89C4\u8303",
  "ai-image-prompts-skill": "\u51FA\u56FE\u63D0\u793A",
  "diagnose-windows-sandbox-acl": "Windows ACL",
  "disk-hygiene": "\u78C1\u76D8\u4F53\u68C0",
  "dsh-badge": "DSH \u5FBD\u7AE0",
  "find-skills": "\u627E\u6280\u80FD",
  "find-skills-": "\u627E\u6280\u80FD",
  "grill-me": "\u62F7\u95EE\u65B9\u6848",
  "grill-me-skill-main": "\u62F7\u95EE\u65B9\u6848",
  "gzr-nsfc-ppt": "\u56FD\u81EA\u7136PPT",
  "gzr-nsfc-ppt-skill": "\u56FD\u81EA\u7136PPT",
  "lieflat-less-ai-tone": "\u53BBAI\u5473",
  "openmotion": "\u505A\u6E38\u620F",
  "orca-cli": "\u547D\u4EE4\u884C\u64CD\u63A7",
  "orca-computer-use": "\u7535\u8111\u64CD\u4F5C",
  "orchestration": "\u7F16\u6392\u8C03\u5EA6",
  "ppt-master": "PPT \u5DE5\u574A",
  "nature-data": "\u8BBA\u6587\u6570\u636E",
  "nature-polishing": "\u8BBA\u6587\u6DA6\u8272",
  "nature-writing": "\u8BBA\u6587\u5199\u4F5C",
  "paper2patent": "\u8BBA\u6587\u8F6C\u4E13\u5229",
  "paper-self-review": "\u8BBA\u6587\u81EA\u5BA1",
  "publication-chart-skill": "\u51FA\u7248\u56FE\u8868",
  "research-ideation": "\u9009\u9898\u6784\u601D",
  "results-analysis": "\u7ED3\u679C\u5206\u6790",
  "results-report": "\u7ED3\u679C\u62A5\u544A",
  "zotero-obsidian-bridge": "\u6587\u732E\u6865",
  "obsidian-kb-artifacts": "\u77E5\u8BC6\u5E93\u4EA7\u7269",
  "obsidian-literature-workflow": "\u6587\u732E\u5DE5\u4F5C\u6D41",
  "obsidian-project-kb-core": "\u9879\u76EE\u77E5\u8BC6\u5E93",
  "obsidian-source-ingestion": "\u8D44\u6599\u5165\u5E93",
  "office": "Office \u5957\u4EF6",
  "office-docx": "Word \u6587\u6863",
  "office-pptx": "PPT \u6F14\u793A",
  "office-xlsx": "Excel \u8868\u683C",
  "official-plugins": "\u5B98\u65B9\u63D2\u4EF6",
  "personalized-pages": "\u4E2A\u6027\u5316\u9875\u9762",
  "mcp-integration": "MCP \u63A5\u5165",
  "bug-detective": "\u8C03\u8BD5\u4FA6\u63A2",
  "code-review-excellence": "\u4EE3\u7801\u5BA1\u67E5",
  "daily-coding": "\u65E5\u5E38\u7F16\u7801",
  "git-workflow": "Git \u6D41\u7A0B",
  "uv-package-manager": "\u4F9D\u8D56\u7BA1\u7406",
  "webapp-testing": "Web \u6D4B\u8BD5",
  "writing-anti-ai": "\u53BBAI\u5473",
  "doc-coauthoring": "\u6587\u6863\u5171\u5199",
  "latex-conference-template-organizer": "\u4F1A\u8BAE\u6A21\u677F",
  "kaggle-learner": "Kaggle \u5B66\u4E60",
  "expression-skill": "\u8868\u8FBE\u4F18\u5316",
  "sci-skills": "\u79D1\u7814\u5957\u4EF6",
  "sci-skills-academic-polishing": "\u5B66\u672F\u6DA6\u8272",
  "sci-skills-aigc-authorial-rewriting": "AIGC\u6539\u5199",
  "sci-skills-data-availability": "\u6570\u636E\u58F0\u660E",
  "sci-skills-journal-recommendation": "\u9009\u520A\u63A8\u8350",
  "sci-skills-literature-search": "\u6587\u732E\u68C0\u7D22",
  "sci-skills-manuscript-writing": "\u7A3F\u4EF6\u5199\u4F5C",
  "sci-skills-paper-deep-reading": "\u8BBA\u6587\u7CBE\u8BFB",
  "sci-skills-paper-presentation": "\u8BBA\u6587\u6C47\u62A5",
  "sci-skills-presubmission-review": "\u6295\u7A3F\u524D\u5BA1",
  "sci-skills-reviewer-response": "\u56DE\u590D\u5BA1\u7A3F",
  "sci-skills-scientific-figures": "\u79D1\u7814\u7ED8\u56FE",
  "sci-skills-statistical-reporting": "\u7EDF\u8BA1\u62A5\u544A",
  "sci-skills-web-data-acquisition": "\u7F51\u9875\u91C7\u6570"
};
var PURPOSE_ZH = {
  "agent-output-spec": "\u7EDF\u4E00\u667A\u80FD\u4F53\u4EA7\u51FA\u76EE\u5F55\u3001\u547D\u540D\u4E0E\u6E05\u5355\uFF0C\u8BA9\u4EA4\u4ED8\u7269\u53EF\u8FFD\u6EAF",
  "ai-image-prompts-skill": "\u4E3A\u4EFB\u610F\u7ED8\u56FE\u6A21\u578B\u6311\u9009\u9AD8\u8D28\u91CF\u51FA\u56FE\u63D0\u793A\u8BCD",
  "disk-hygiene": "\u78C1\u76D8\u7A7A\u95F4\u4F53\u68C0\uFF0C\u6309\u6E05\u5355\u5B89\u5168\u56DE\u6536\u6E05\u7406",
  "find-skills": "\u4ECE\u6280\u80FD\u5E02\u573A\u68C0\u7D22\u3001\u8BC4\u4F30\u5E76\u5B89\u88C5\u6240\u9700\u6280\u80FD",
  "grill-me": "\u7528\u8FDE\u73AF\u8FFD\u95EE\u628A\u6A21\u7CCA\u9700\u6C42\u548C\u65B9\u6848\u95EE\u6E05\u695A",
  "grill-me-skill-main": "\u7528\u8FDE\u73AF\u8FFD\u95EE\u628A\u6A21\u7CCA\u9700\u6C42\u548C\u65B9\u6848\u95EE\u6E05\u695A",
  "gzr-nsfc-ppt": "\u5236\u4F5C\u56FD\u81EA\u7136\u7533\u62A5\u4E0E\u7B54\u8FA9\u98CE\u683C PPT",
  "gzr-nsfc-ppt-skill": "\u5236\u4F5C\u56FD\u81EA\u7136\u7533\u62A5\u4E0E\u7B54\u8FA9\u98CE\u683C PPT",
  "lieflat-less-ai-tone": "\u53BB\u6389\u6587\u5B57\u91CC\u7684 AI \u8154\uFF0C\u5199\u5F97\u66F4\u50CF\u771F\u4EBA",
  openmotion: "\u7528\u4EE3\u7801\u5FEB\u901F\u505A\u51FA\u53EF\u73A9\u7684\u5C0F\u6E38\u620F\u6216\u52A8\u753B",
  "orca-cli": "\u7528\u547D\u4EE4\u884C\u8FDC\u7A0B\u64CD\u63A7 Orca \u73AF\u5883",
  "orca-computer-use": "\u50CF\u4EBA\u4E00\u6837\u64CD\u4F5C\u7535\u8111\u754C\u9762\u5B8C\u6210\u4EFB\u52A1",
  orchestration: "\u628A\u590D\u6742\u4EFB\u52A1\u62C6\u6210\u591A\u667A\u80FD\u4F53\u534F\u540C\u6D41\u7A0B",
  "ppt-master": "\u4ECE\u5927\u7EB2\u5230\u6210\u54C1 PPT \u7684\u4E00\u7AD9\u5F0F\u5236\u4F5C",
  "nature-data": "\u6309 Nature \u89C4\u8303\u6574\u7406\u4E0E\u5448\u73B0\u8BBA\u6587\u6570\u636E",
  "nature-polishing": "\u6309 Nature \u98CE\u683C\u6DA6\u8272\u82F1\u6587\u8BBA\u6587",
  "nature-writing": "\u64B0\u5199\u6216\u91CD\u6784 Nature \u98CE\u683C\u8BBA\u6587\u5404\u7AE0\u8282",
  "nature-response": "\u64B0\u5199 Nature \u6295\u7A3F\u7684\u5BA1\u7A3F\u56DE\u590D",
  paper2patent: "\u628A\u8BBA\u6587\u6280\u672F\u70B9\u6539\u5199\u6210\u4E13\u5229\u4EA4\u5E95\u4E66\u4E0E\u6743\u5229\u8981\u6C42",
  "paper-self-review": "\u6295\u7A3F\u524D\u6309\u5BA1\u7A3F\u4EBA\u89C6\u89D2\u81EA\u67E5\u8BBA\u6587",
  "publication-chart-skill": "\u751F\u6210\u7B26\u5408\u671F\u520A\u8981\u6C42\u7684\u51FA\u7248\u7EA7\u56FE\u8868",
  "research-ideation": "\u4ECE\u7814\u7A76\u65B9\u5411\u5230\u53EF\u6267\u884C\u8BFE\u9898\u7684\u9009\u9898\u6784\u601D",
  "results-analysis": "\u5206\u6790\u5B9E\u9A8C\u7ED3\u679C\u5E76\u63D0\u70BC\u53EF\u9760\u7ED3\u8BBA",
  "results-report": "\u628A\u7814\u7A76\u7ED3\u679C\u6574\u7406\u6210\u7ED3\u6784\u5316\u62A5\u544A",
  "zotero-obsidian-bridge": "\u6253\u901A Zotero \u6587\u732E\u4E0E Obsidian \u7B14\u8BB0",
  "obsidian-kb-artifacts": "\u751F\u6210\u77E5\u8BC6\u5E93\u6240\u9700\u7684\u7ED3\u6784\u5316\u4EA7\u7269",
  "obsidian-literature-workflow": "\u6587\u732E\u9605\u8BFB\u5230\u7B14\u8BB0\u518D\u5230\u7EFC\u8FF0\u7684\u5DE5\u4F5C\u6D41",
  "obsidian-project-kb-core": "\u642D\u5EFA\u9879\u76EE\u77E5\u8BC6\u5E93\u9AA8\u67B6\u4E0E\u7D22\u5F15",
  "obsidian-source-ingestion": "\u628A\u8D44\u6599\u6E05\u6D17\u540E\u5165\u5E93\u5230 Obsidian",
  "mcp-integration": "\u4E3A\u63D2\u4EF6\u6216\u5E94\u7528\u63A5\u5165 MCP \u5916\u90E8\u670D\u52A1",
  "bug-detective": "\u5B9A\u4F4D\u5E76\u590D\u73B0\u7591\u96BE bug \u7684\u6839\u56E0",
  "code-review-excellence": "\u6309\u9AD8\u6807\u51C6\u5BA1\u67E5\u4EE3\u7801\u4E0E Pull Request",
  "daily-coding": "\u65E5\u5E38\u7F16\u7801\u4EFB\u52A1\u7684\u8F7B\u91CF\u5DE5\u4F5C\u6D41",
  "git-workflow": "\u89C4\u8303\u7684\u5206\u652F\u3001\u63D0\u4EA4\u4E0E PR \u6D41\u7A0B",
  "uv-package-manager": "\u7528 uv \u7BA1\u7406 Python \u4F9D\u8D56\u4E0E\u865A\u62DF\u73AF\u5883",
  "webapp-testing": "\u5BF9 Web \u5E94\u7528\u505A\u7AEF\u5230\u7AEF\u6D4B\u8BD5",
  "writing-anti-ai": "\u53BB\u9664 AI \u5199\u4F5C\u75D5\u8FF9\uFF0C\u8BA9\u8868\u8FBE\u66F4\u81EA\u7136",
  "doc-coauthoring": "\u4E0E\u7528\u6237\u534F\u4F5C\u64B0\u5199\u548C\u6253\u78E8\u957F\u6587\u6863",
  "latex-conference-template-organizer": "\u6574\u7406\u4F1A\u8BAE LaTeX \u6A21\u677F\u4E0E\u6295\u7A3F\u7ED3\u6784",
  "kaggle-learner": "\u624B\u628A\u624B\u5B66\u4E60 Kaggle \u7ADE\u8D5B\u6D41\u7A0B",
  "expression-skill": "\u4F18\u5316\u8868\u8FBE\uFF0C\u8BA9\u6587\u5B57\u66F4\u6E05\u6670\u6709\u529B",
  defuddle: "\u4ECE\u7F51\u9875\u63D0\u53D6\u5E72\u51C0\u7684\u6B63\u6587\u5185\u5BB9",
  "skill-development": "\u5F00\u53D1\u4E0E\u8C03\u8BD5\u65B0\u7684 agent \u6280\u80FD",
  "skill-improver": "\u8BCA\u65AD\u5E76\u6539\u8FDB\u5DF2\u6709\u6280\u80FD\u7684\u8D28\u91CF",
  "skill-quality-reviewer": "\u6309\u6807\u51C6\u8BC4\u5BA1\u6280\u80FD\u5199\u5F97\u662F\u5426\u5408\u683C",
  "planning-with-files": "\u7528\u6587\u4EF6\u7BA1\u7406\u591A\u6B65\u4EFB\u52A1\u7684\u8BA1\u5212\u4E0E\u8FDB\u5EA6",
  "verification-loop": "\u6539\u5B8C\u4EE3\u7801\u540E\u81EA\u52A8\u9A8C\u8BC1\u76F4\u5230\u901A\u8FC7",
  "hook-development": "\u4E3A agent \u5F00\u53D1\u4E8B\u4EF6\u94A9\u5B50",
  "command-development": "\u4E3A agent \u5F00\u53D1\u81EA\u5B9A\u4E49\u547D\u4EE4",
  "plugin-structure": "\u7406\u89E3\u5E76\u642D\u5EFA\u63D2\u4EF6\u76EE\u5F55\u7ED3\u6784",
  "web-design-reviewer": "\u5BA1\u67E5\u7F51\u9875\u8BBE\u8BA1\u7684\u53EF\u7528\u6027\u4E0E\u7F8E\u611F",
  "ui-ux-pro-max": "\u8BBE\u8BA1\u4E0E\u8BC4\u5BA1 UI/UX \u754C\u9762",
  "architecture-design": "\u505A\u7CFB\u7EDF\u6216\u5EFA\u7B51\u65B9\u6848\u8BBE\u8BA1",
  "engineering-drawing": "\u7ED8\u5236\u5DE5\u7A0B\u56FE\u7EB8",
  "lceda-layout-skill": "\u5728\u7ACB\u521B EDA \u4E2D\u505A PCB \u5E03\u5C40\u5E03\u7EBF",
  pcb: "PCB \u7535\u8DEF\u677F\u8BBE\u8BA1",
  print3d: "3D \u6253\u5370\u6A21\u578B\u68C0\u67E5\u4E0E\u5207\u7247\u51C6\u5907",
  render: "\u751F\u6210\u6E32\u67D3\u56FE\u6216\u53EF\u89C6\u5316\u6548\u679C",
  "robot-simulation": "\u642D\u5EFA\u4E0E\u8FD0\u884C\u673A\u5668\u4EBA\u4EFF\u771F",
  sendcutsend: "\u4E3A SendCutSend \u51C6\u5907\u6FC0\u5149\u5207\u5272\u6587\u4EF6",
  "post-acceptance": "\u8BBA\u6587\u5F55\u7528\u540E\u7684\u6536\u5C3E\u4E0E\u6750\u6599\u6574\u7406",
  cad: "CAD \u5EFA\u6A21\u4E0E\u56FE\u7EB8\u5904\u7406",
  fea: "\u6709\u9650\u5143\u5206\u6790\u4EFF\u771F",
  "agent-identifier": "\u8BC6\u522B\u548C\u63CF\u8FF0\u5F53\u524D agent \u7684\u8EAB\u4EFD\u80FD\u529B",
  "sci-skills": "\u79D1\u7814\u8BBA\u6587\u5168\u6D41\u7A0B\u6280\u80FD\u5408\u96C6\u5165\u53E3",
  "sci-skills-academic-polishing": "\u5B66\u672F\u82F1\u8BED\u6DA6\u8272\uFF0C\u63D0\u5347\u8868\u8FBE\u51C6\u786E\u5EA6",
  "sci-skills-aigc-authorial-rewriting": "\u628A AI \u751F\u6210\u7A3F\u6539\u5199\u6210\u4EBA\u5473\u5B66\u672F\u8868\u8FBE",
  "sci-skills-data-availability": "\u64B0\u5199\u8BBA\u6587\u6570\u636E\u53EF\u7528\u6027\u58F0\u660E",
  "sci-skills-journal-recommendation": "\u6839\u636E\u8BBA\u6587\u5185\u5BB9\u5339\u914D\u5408\u9002\u671F\u520A",
  "sci-skills-literature-search": "\u7CFB\u7EDF\u68C0\u7D22\u5E76\u6574\u7406\u6587\u732E",
  "sci-skills-manuscript-writing": "\u6309\u671F\u520A\u7ED3\u6784\u64B0\u5199\u8BBA\u6587\u7A3F\u4EF6",
  "sci-skills-paper-deep-reading": "\u6DF1\u8BFB\u8BBA\u6587\u5E76\u63D0\u70BC\u65B9\u6CD5\u4E0E\u8981\u70B9",
  "sci-skills-paper-presentation": "\u628A\u8BBA\u6587\u505A\u6210\u7EC4\u4F1A\u6216\u7B54\u8FA9 PPT",
  "sci-skills-presubmission-review": "\u6295\u7A3F\u524D\u6A21\u62DF\u540C\u884C\u8BC4\u5BA1\u81EA\u67E5",
  "sci-skills-reviewer-response": "\u64B0\u5199\u5BA1\u7A3F\u610F\u89C1\u56DE\u590D\u4FE1",
  "sci-skills-scientific-figures": "\u79D1\u7814\u7ED8\u56FE\u4E0E\u56FE\u6CE8\u89C4\u8303",
  "sci-skills-statistical-reporting": "\u89C4\u8303\u62A5\u544A\u7EDF\u8BA1\u7ED3\u679C",
  "sci-skills-web-data-acquisition": "\u4ECE\u7F51\u9875\u91C7\u96C6\u7814\u7A76\u6570\u636E",
  "office": "\u8BFB\u5199\u3001\u8F6C\u6362\u548C\u8BA1\u7B97 Office \u6587\u4EF6\u4E0E PDF",
  "office-docx": "\u521B\u5EFA\u3001\u8BFB\u53D6\u3001\u7F16\u8F91\u5E76\u6821\u9A8C Word \u6587\u6863",
  "office-pptx": "\u521B\u5EFA\u3001\u8BFB\u53D6\u3001\u7F16\u8F91\u5E76\u6821\u9A8C PowerPoint \u6F14\u793A\u6587\u7A3F",
  "office-xlsx": "\u8BFB\u53D6\u3001\u521B\u5EFA\u3001\u7F16\u8F91\u5E76\u6821\u9A8C Excel \u5DE5\u4F5C\u7C3F",
  "diagnose-windows-sandbox-acl": "\u8BCA\u65AD\u5E76\u4FEE\u590D Windows \u6C99\u7BB1\u8DEF\u5F84\u8BBF\u95EE\u6743\u9650\u95EE\u9898",
  "dsh-badge": "\u5728\u6587\u6863\u3001PR \u6216\u5408\u5E76\u8BF7\u6C42\u4E2D\u6DFB\u52A0 dsh \u5FBD\u7AE0",
  "official-plugins": "\u67E5\u8BE2 DSH \u5B98\u65B9\u53EF\u9009\u63D2\u4EF6\u4E0E\u80FD\u529B",
  "personalized-pages": "\u89C4\u5212\u5F53\u524D\u5E94\u7528\u5185\u7684\u9875\u9762\u3001\u6807\u7B7E\u6216\u5C0F\u5DE5\u5177"
};
var GLOBAL_SOURCES = [
  { key: "dsh", dir: () => join(process.env.DSH_HOME || join(homedir(), ".dsh"), "skills") },
  { key: "codex", dir: () => join(homedir(), ".codex", "skills") },
  { key: "agents", dir: () => join(homedir(), ".agents", "skills") },
  { key: "ccswitch", dir: () => join(homedir(), ".cc-switch", "skills") },
  { key: "claude", dir: () => join(homedir(), ".claude", "skills") },
  { key: "cursor", dir: () => join(homedir(), ".cursor", "skills") },
  { key: "windsurf", dir: () => join(homedir(), ".windsurf", "skills") },
  { key: "opencode", dir: () => join(homedir(), ".config", "opencode", "skills") },
  { key: "roo", dir: () => join(homedir(), ".roo", "skills") },
  { key: "cline", dir: () => join(homedir(), ".cline", "skills") }
];
var PROJECT_SKILL_DIRS = [
  { key: "claude", segments: [".claude", "skills"] },
  { key: "codex", segments: [".codex", "skills"] },
  { key: "agents", segments: [".agents", "skills"] },
  { key: "cursor", segments: [".cursor", "skills"] },
  { key: "windsurf", segments: [".windsurf", "skills"] },
  { key: "opencode", segments: [".opencode", "skills"] },
  { key: "roo", segments: [".roo", "skills"] },
  { key: "cline", segments: [".cline", "skills"] }
];
function defaultSkillSources(options = {}) {
  const projectSources = options.projectDir ? PROJECT_SKILL_DIRS.map(({ key, segments }) => ({
    key,
    dir: join(options.projectDir, ...segments)
  })) : [];
  return [...projectSources, ...GLOBAL_SOURCES];
}
function isInsideDir(file, dir) {
  const rel = relative(resolve(dir), resolve(file));
  return Boolean(rel) && !rel.startsWith("..") && !isAbsolute(rel);
}
function sourceKeyForPath(filePath, sources, fallback = "dsh") {
  if (!filePath) return fallback;
  for (const source of sources) {
    const dir = typeof source.dir === "function" ? source.dir() : source.dir;
    try {
      if (isInsideDir(filePath, dir)) return source.key;
    } catch {
    }
  }
  return fallback;
}
async function readFrontmatter(file) {
  try {
    const text = await readFile(file, "utf8");
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) return {};
    const data = parseYaml(match[1]);
    return data && typeof data === "object" ? data : {};
  } catch {
    return null;
  }
}
function wordHits(haystack, word) {
  if (/^[a-z0-9]+$/.test(word) && word.length <= 3) {
    return new RegExp("(?:^|[^a-z0-9])" + word + "(?:$|[^a-z0-9])").test(haystack);
  }
  return haystack.includes(word);
}
function classify(name2, description) {
  const nameL = name2.toLowerCase();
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
var CATEGORY_OVERRIDES = {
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
  "personalized-pages": "coding"
};
function badgeFor(name2, category, rawName) {
  if (BADGES[name2]) return BADGES[name2];
  if (rawName && BADGES[rawName]) return BADGES[rawName];
  const cat = CATEGORIES.find((item) => item.id === category);
  const head = name2.split("-")[0] || name2;
  return cat ? cat.zh + "\xB7" + head : head;
}
function purposeFor(dir, rawName, description, category) {
  const hit = PURPOSE_ZH[dir] ?? PURPOSE_ZH[rawName];
  if (hit) return hit;
  const first = description.split(/(?<=[.!?。！？])\s/)[0] ?? "";
  const clipped = first.length > 90 ? first.slice(0, 90) + "\u2026" : first;
  if (clipped) return clipped;
  const cat = CATEGORIES.find((item) => item.id === category);
  return "\u7528\u4E8E" + (cat?.zh ?? "\u901A\u7528") + "\u76F8\u5173\u4EFB\u52A1\u7684\u6280\u80FD";
}
async function collectSkills(options = {}) {
  const sources = options.sources ?? defaultSkillSources({ projectDir: options.projectDir });
  const native = options.native ?? null;
  const nativeSourceKey = options.nativeSourceKey ?? "dsh";
  const byName = /* @__PURE__ */ new Map();
  for (const source of sources) {
    const sourceDir = typeof source.dir === "function" ? source.dir() : source.dir;
    let entries = [];
    try {
      entries = (await readdir(sourceDir, { withFileTypes: true })).filter((entry) => (entry.isDirectory() || entry.isSymbolicLink()) && !entry.name.startsWith(".")).map((entry) => entry.name);
    } catch {
      continue;
    }
    for (const dir of entries) {
      const dirPath = join(sourceDir, dir);
      const fm = await readFrontmatter(join(dirPath, "SKILL.md"));
      if (!fm) continue;
      const rawName = typeof fm.name === "string" && fm.name.trim() ? fm.name.trim() : dir;
      const key = rawName.toLowerCase();
      const description = typeof fm.description === "string" ? fm.description.trim().replace(/\s+/g, " ") : "";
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
        purposeZh: purposeFor(dir, rawName, description, category)
      });
    }
  }
  if (native) {
    let nativeSummaries = [];
    try {
      const list = await native();
      if (Array.isArray(list)) nativeSummaries = list;
    } catch {
      nativeSummaries = [];
    }
    for (const summary of nativeSummaries) {
      const name2 = typeof summary.name === "string" ? summary.name.trim() : "";
      if (!name2) continue;
      const key = name2.toLowerCase();
      const description = String(summary.description ?? summary.whenToUse ?? "").trim().replace(/\s+/g, " ");
      const filePath = typeof summary.path === "string" ? summary.path : "";
      const dir = filePath ? basename(filePath) === "SKILL.md" ? basename(dirname(filePath)) : basename(filePath) : name2;
      const sourceKey = sourceKeyForPath(filePath, sources, nativeSourceKey);
      const existing = byName.get(key);
      if (existing) {
        if (!existing.sources.includes(sourceKey)) existing.sources.push(sourceKey);
        if (!existing.description && description) existing.description = description;
        continue;
      }
      const category = classify(dir, description);
      byName.set(key, {
        name: name2,
        description,
        badge: badgeFor(dir, category, name2),
        category,
        sources: [sourceKey],
        path: filePath || nativeSourceKey + ":" + name2,
        purposeZh: purposeFor(dir, name2, description, category)
      });
    }
  }
  const refinements = options.refinements ?? (options.refineFile ? loadRefinements(options.refineFile) : void 0);
  if (refinements) {
    const normalized = normalizeRefinementMap(refinements);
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
var CATEGORY_TRIGGERS = {
  design: ["ppt", "\u6F14\u793A", "\u5E7B\u706F\u7247", "\u56FE\u8868", "\u7ED8\u56FE", "\u914D\u8272", "\u6D77\u62A5", "\u8BBE\u8BA1"],
  writing: ["\u8BBA\u6587", "\u5199\u4F5C", "\u6DA6\u8272", "\u6295\u7A3F", "\u5BA1\u7A3F", "\u4E13\u5229", "\u6458\u8981", "\u6587\u7A3F"],
  research: ["\u8C03\u7814", "\u5B9E\u9A8C", "\u5206\u6790", "\u7EDF\u8BA1", "\u6570\u636E", "\u9009\u9898", "\u6587\u732E\u7EFC\u8FF0"],
  knowledge: ["\u6587\u732E", "\u77E5\u8BC6\u5E93", "\u7B14\u8BB0", "obsidian", "zotero", "\u9605\u8BFB"],
  docs: ["\u6587\u6863", "\u8868\u683C", "excel", "pdf", "\u5F52\u6863", "\u6574\u7406"],
  coding: ["\u4EE3\u7801", "\u8C03\u8BD5", "bug", "\u5F00\u53D1", "\u6D4B\u8BD5", "\u91CD\u6784", "\u5BA1\u67E5", "git", "\u63D2\u4EF6"],
  ops: ["\u78C1\u76D8", "\u6E05\u7406", "mcp", "\u7F16\u6392", "\u8FD0\u7EF4", "\u6280\u80FD"]
};
function scoreSkill(skill, query) {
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
var STAGE_TEMPLATES = {
  paper: [
    { id: "topic", title: "\u9009\u9898\u4E0E\u68C0\u7D22", hint: "\u786E\u5B9A\u95EE\u9898\uFF0C\u68C0\u7D22\u5E76\u6574\u7406\u6587\u732E", categories: ["research", "knowledge"], keywords: ["\u9009\u9898", "\u6587\u732E", "\u68C0\u7D22", "ideation", "literature", "research", "survey"], output: "\u9009\u9898\u8BF4\u660E\u3001\u68C0\u7D22\u5F0F\u4E0E\u6587\u732E\u6E05\u5355", acceptance: "\u7814\u7A76\u95EE\u9898\u3001\u53D7\u4F17\u4E0E\u521B\u65B0\u70B9\u660E\u786E\uFF1B\u5173\u952E\u6587\u732E\u53EF\u8FFD\u6EAF" },
    { id: "data", title: "\u6570\u636E\u4E0E\u5206\u6790", hint: "\u5B9E\u9A8C\u3001\u6570\u636E\u5904\u7406\u4E0E\u7EDF\u8BA1", categories: ["research"], keywords: ["\u5B9E\u9A8C", "\u6570\u636E", "\u5206\u6790", "\u7EDF\u8BA1", "data", "analysis", "statistic", "kaggle"], output: "\u6570\u636E\u5904\u7406\u8BB0\u5F55\u3001\u56FE\u8868\u4E0E\u7EDF\u8BA1\u7ED3\u8BBA", acceptance: "\u7EDF\u8BA1\u53E3\u5F84\u4E00\u81F4\u3001\u7ED3\u679C\u53EF\u590D\u73B0\u3001\u7ED3\u8BBA\u6709\u8BC1\u636E" },
    { id: "write", title: "\u64B0\u5199\u4E0E\u6DA6\u8272", hint: "\u6210\u7A3F\u3001\u6539\u5199\u4E0E\u8BED\u8A00\u6DA6\u8272", categories: ["writing"], keywords: ["\u5199\u4F5C", "\u6DA6\u8272", "\u8BBA\u6587", "manuscript", "writing", "polish", "draft"], output: "\u7AE0\u8282\u521D\u7A3F\u4E0E\u4FEE\u6539\u8BB0\u5F55", acceptance: "\u7ED3\u6784\u5B8C\u6574\u3001\u8BBA\u8BC1\u8FDE\u8D2F\u3001\u5F15\u7528\u4E0E\u672F\u8BED\u4E00\u81F4" },
    { id: "figure", title: "\u56FE\u8868\u4E0E\u5448\u73B0", hint: "\u51FA\u7248\u7EA7\u56FE\u8868\u4E0E\u6C47\u62A5\u6750\u6599", categories: ["design"], keywords: ["\u56FE\u8868", "\u7ED8\u56FE", "figure", "chart", "presentation", "ppt"], output: "\u51FA\u7248\u7EA7\u56FE\u8868\u4E0E\u56FE\u6CE8", acceptance: "\u5206\u8FA8\u7387\u3001\u5B57\u4F53\u548C\u914D\u8272\u7B26\u5408\u76EE\u6807\u671F\u520A\uFF1B\u56FE\u6CE8\u81EA\u6D3D" },
    { id: "submit", title: "\u6295\u7A3F\u4E0E\u590D\u5BA1", hint: "\u81EA\u67E5\u3001\u6295\u7A3F\u4E0E\u56DE\u590D\u5BA1\u7A3F", categories: ["writing"], keywords: ["\u6295\u7A3F", "\u5BA1\u7A3F", "review", "response", "patent", "nsfc"], output: "\u6295\u7A3F\u5305\u4E0E\u5BA1\u7A3F\u56DE\u590D\u8349\u7A3F", acceptance: "\u683C\u5F0F\u3001\u58F0\u660E\u548C\u9644\u4EF6\u9F50\u5168\uFF1B\u5BA1\u7A3F\u610F\u89C1\u9010\u6761\u56DE\u5E94" }
  ],
  ppt: [
    { id: "outline", title: "\u5185\u5BB9\u68B3\u7406", hint: "\u642D\u5927\u7EB2\u3001\u5B9A\u4E3B\u7EBF\u4E0E\u53D9\u4E8B", categories: ["writing", "design", "docs"], keywords: ["\u5927\u7EB2", "\u5185\u5BB9", "outline", "story", "\u7ED3\u6784", "\u6587\u6863", "\u5171\u5199", "draft"], preferred: ["doc-coauthoring", "planning-with-files"], avoid: ["sci-skills-journal-recommendation", "writing-anti-ai", "paper2patent", "sci-skills-manuscript-writing", "nature-writing", "latex-conference-template-organizer"], output: "\u6545\u4E8B\u7EBF\u3001\u76EE\u5F55\u4E0E\u9010\u9875\u63D0\u7EB2", acceptance: "\u4E3B\u7EBF\u6E05\u695A\u3001\u53D7\u4F17\u4E0E\u65F6\u957F\u5339\u914D\uFF1B\u6BCF\u9875\u53EA\u8868\u8FBE\u4E00\u4E2A\u91CD\u70B9" },
    { id: "design", title: "\u89C6\u89C9\u8BBE\u8BA1", hint: "\u914D\u8272\u3001\u7248\u5F0F\u4E0E\u6A21\u677F", categories: ["design"], keywords: ["\u8BBE\u8BA1", "\u914D\u8272", "\u6A21\u677F", "design", "theme", "layout", "ppt", "slide"], avoid: ["pcb", "cad", "engineering-drawing", "fea", "lceda-layout-skill", "robot-simulation", "print3d", "sendcutsend", "render", "architecture-design", "frontend-design", "ui-ux-pro-max"], output: "\u89C6\u89C9\u89C4\u8303\u4E0E\u6A21\u677F", acceptance: "\u7248\u5F0F\u7EDF\u4E00\u3001\u5C42\u7EA7\u6E05\u6670\u3001\u5173\u952E\u6570\u636E\u53EF\u8BFB" },
    { id: "build", title: "\u751F\u6210\u4E0E\u6253\u78E8", hint: "\u4EA7\u51FA\u5E7B\u706F\u7247\u5E76\u9010\u9875\u4F18\u5316", categories: ["design", "docs"], keywords: ["ppt", "slide", "presentation", "deck"], preferred: ["ppt-master", "ai-image-prompts-skill", "gzr-nsfc-ppt"], output: "\u5B8C\u6574\u5E7B\u706F\u7247\u4E0E\u7D20\u6750\u5305", acceptance: "\u5168\u9875\u5B8C\u6210\u3001\u65E0\u6EA2\u51FA\u9519\u4F4D\uFF1B\u56FE\u8868\u4E0E\u6587\u5B57\u4E00\u81F4" },
    { id: "script", title: "\u8BB2\u7A3F\u4E0E\u4EA4\u4ED8", hint: "\u8BB2\u7A3F\u3001\u5907\u6CE8\u4E0E\u6700\u7EC8\u4EA4\u4ED8", categories: ["writing", "docs"], keywords: ["\u8BB2\u7A3F", "\u5907\u6CE8", "script", "speaker", "\u6C47\u62A5", "\u4EA4\u4ED8", "output"], preferred: ["expression-skill", "agent-output-spec", "doc-coauthoring"], avoid: ["citation-verification", "sci-skills-manuscript-writing", "nature-writing", "ml-paper-writing", "paper-self-review", "review-response", "sci-skills-reviewer-response"], output: "\u8BB2\u7A3F\u3001\u5907\u6CE8\u4E0E\u4EA4\u4ED8\u5305", acceptance: "\u80FD\u5728\u76EE\u6807\u65F6\u957F\u8BB2\u5B8C\u3001\u8FC7\u6E21\u81EA\u7136\uFF1B\u6587\u4EF6\u547D\u540D\u548C\u683C\u5F0F\u5408\u89C4" }
  ],
  coding: [
    { id: "clarify", title: "\u9700\u6C42\u6F84\u6E05", hint: "\u628A\u76EE\u6807\u3001\u8FB9\u754C\u548C\u9A8C\u6536\u95EE\u6E05\u695A", categories: ["general", "coding", "docs"], keywords: ["\u9700\u6C42", "\u6F84\u6E05", "grill", "spec", "plan"], preferred: ["grill-me", "planning-with-files"], avoid: ["bug-detective", "plugin-structure"], output: "\u9700\u6C42\u8BF4\u660E\u3001\u8FB9\u754C\u4E0E\u9A8C\u6536\u6E05\u5355", acceptance: "\u76EE\u6807\u3001\u975E\u76EE\u6807\u3001\u7EA6\u675F\u548C\u9A8C\u6536\u6807\u51C6\u90FD\u53EF\u6267\u884C" },
    { id: "design", title: "\u65B9\u6848\u8BBE\u8BA1", hint: "\u67B6\u6784\u3001\u63A5\u53E3\u4E0E\u63D2\u4EF6\u7ED3\u6784", categories: ["coding", "design"], keywords: ["\u67B6\u6784", "\u8BBE\u8BA1", "plugin", "architecture", "api"], preferred: ["plugin-structure", "architecture-design", "orchestration"], output: "\u6280\u672F\u65B9\u6848\u3001\u63A5\u53E3\u4E0E\u4EFB\u52A1\u62C6\u5206", acceptance: "\u5173\u952E\u6A21\u5757\u3001\u6570\u636E\u6D41\u3001\u5931\u8D25\u8DEF\u5F84\u548C\u4F9D\u8D56\u660E\u786E" },
    { id: "build", title: "\u7F16\u7801\u5B9E\u73B0", hint: "\u5199\u4EE3\u7801\u3001\u63A5\u4F9D\u8D56\u3001\u8DD1\u901A\u4E3B\u6D41\u7A0B", categories: ["coding"], keywords: ["\u5F00\u53D1", "\u7F16\u7801", "coding", "implement", "build"], preferred: ["daily-coding", "frontend-design", "plugin-structure"], output: "\u53EF\u8FD0\u884C\u5B9E\u73B0\u4E0E\u53D8\u66F4\u8BF4\u660E", acceptance: "\u4E3B\u6D41\u7A0B\u8DD1\u901A\u3001\u5173\u952E\u8DEF\u5F84\u6709\u9519\u8BEF\u5904\u7406\u3001\u65E0\u65E0\u5173\u6539\u52A8" },
    { id: "test", title: "\u6D4B\u8BD5\u9A8C\u8BC1", hint: "\u590D\u73B0\u95EE\u9898\u3001\u6D4B\u8BD5\u4E0E\u56DE\u5F52", categories: ["coding"], keywords: ["\u6D4B\u8BD5", "\u8C03\u8BD5", "bug", "test", "verification", "debug"], output: "\u6D4B\u8BD5\u8BB0\u5F55\u4E0E\u7F3A\u9677\u6E05\u5355", acceptance: "\u6838\u5FC3\u573A\u666F\u901A\u8FC7\u3001\u5931\u8D25\u53EF\u590D\u73B0\u3001\u56DE\u5F52\u8303\u56F4\u660E\u786E" },
    { id: "ship", title: "\u5BA1\u67E5\u4E0E\u4EA4\u4ED8", hint: "\u4EE3\u7801\u5BA1\u67E5\u3001\u63D0\u4EA4\u4E0E\u4EA7\u51FA\u89C4\u8303", categories: ["coding", "ops"], keywords: ["\u5BA1\u67E5", "review", "git", "output", "\u4EA4\u4ED8"], preferred: ["git-workflow", "agent-output-spec", "code-review-excellence"], output: "\u5BA1\u67E5\u7ED3\u8BBA\u3001\u63D0\u4EA4\u4E0E\u4EA4\u4ED8\u8BF4\u660E", acceptance: "\u5DEE\u5F02\u53EF\u5BA1\u67E5\u3001\u6784\u5EFA\u901A\u8FC7\u3001\u6587\u6863\u4E0E\u7248\u672C\u4FE1\u606F\u5B8C\u6574" }
  ],
  knowledge: [
    { id: "ingest", title: "\u91C7\u96C6\u5165\u5E93", hint: "\u6293\u53D6\u8D44\u6599\u5E76\u6E05\u6D17\u5165\u5E93", categories: ["knowledge"], keywords: ["\u91C7\u96C6", "\u5165\u5E93", "source", "ingest", "web"], output: "\u539F\u59CB\u8D44\u6599\u3001\u5143\u6570\u636E\u4E0E\u5165\u5E93\u8BB0\u5F55", acceptance: "\u6765\u6E90\u53EF\u8FFD\u6EAF\u3001\u53BB\u91CD\u5B8C\u6210\u3001\u547D\u540D\u548C\u76EE\u5F55\u89C4\u8303" },
    { id: "connect", title: "\u6574\u7406\u8FDE\u63A5", hint: "\u505A\u7B14\u8BB0\u3001\u5EFA\u7D22\u5F15\u3001\u8FDE\u77E5\u8BC6", categories: ["knowledge"], keywords: ["\u6574\u7406", "\u7B14\u8BB0", "note", "link", "obsidian", "zotero"], output: "\u77E5\u8BC6\u5E93\u7D22\u5F15\u3001\u7B14\u8BB0\u4E0E\u53CC\u5411\u94FE\u63A5", acceptance: "\u4E3B\u9898\u7ED3\u6784\u6E05\u695A\u3001\u5173\u952E\u6982\u5FF5\u6709\u94FE\u63A5\u3001\u65E0\u5B64\u7ACB\u6761\u76EE" },
    { id: "produce", title: "\u4EA7\u51FA\u590D\u7528", hint: "\u7EFC\u8FF0\u3001\u62A5\u544A\u4E0E\u53EF\u590D\u7528\u4EA7\u7269", categories: ["knowledge", "writing"], keywords: ["\u4EA7\u51FA", "\u7EFC\u8FF0", "artifact", "summary", "report"], preferred: ["results-report", "obsidian-kb-artifacts"], output: "\u7EFC\u8FF0\u6216\u62A5\u544A\u4E0E\u53EF\u590D\u7528\u4EA7\u7269", acceptance: "\u7ED3\u8BBA\u6709\u51FA\u5904\u3001\u7ED3\u6784\u53EF\u590D\u7528\u3001\u5BFC\u51FA\u683C\u5F0F\u53EF\u7528" }
  ],
  docs: [
    { id: "plan", title: "\u7ED3\u6784\u89C4\u5212", hint: "\u5B9A\u7ED3\u6784\u3001\u5927\u7EB2\u4E0E\u4EA4\u4ED8\u683C\u5F0F", categories: ["docs", "writing", "general"], keywords: ["\u7ED3\u6784", "\u5927\u7EB2", "outline", "spec", "\u6587\u6863", "\u62A5\u544A", "\u6392\u7248"], preferred: ["planning-with-files", "doc-coauthoring", "agent-output-spec"], avoid: ["latex-conference-template-organizer", "paper2patent", "writing-anti-ai", "sci-skills-manuscript-writing", "nature-writing", "paper-self-review"], output: "\u6587\u6863\u5927\u7EB2\u3001\u53D7\u4F17\u4E0E\u683C\u5F0F\u89C4\u8303", acceptance: "\u7ED3\u6784\u5B8C\u6574\u3001\u8303\u56F4\u660E\u786E\u3001\u4EA4\u4ED8\u683C\u5F0F\u786E\u5B9A" },
    { id: "build", title: "\u751F\u6210\u6574\u7406", hint: "\u6587\u6863\u3001\u8868\u683C\u4E0E\u5F52\u6863\u6574\u7406", categories: ["docs"], keywords: ["\u6587\u6863", "\u8868\u683C", "excel", "pdf", "document", "spreadsheet", "\u6574\u7406", "\u62A5\u544A", "\u5F52\u6863"], preferred: ["doc-coauthoring", "agent-output-spec", "spreadsheets", "documents", "pdf"], avoid: ["latex-conference-template-organizer", "paper2patent", "writing-anti-ai", "sci-skills-manuscript-writing", "nature-writing", "paper-self-review", "review-response"], output: "\u6587\u6863\u6216\u8868\u683C\u6210\u54C1", acceptance: "\u5185\u5BB9\u9F50\u5168\u3001\u6837\u5F0F\u7EDF\u4E00\u3001\u6570\u636E\u548C\u5F15\u7528\u51C6\u786E" },
    { id: "check", title: "\u6821\u5BF9\u4EA4\u4ED8", hint: "\u6821\u5BF9\u3001\u89C4\u8303\u4E0E\u6700\u7EC8\u9A8C\u6536", categories: ["docs", "writing"], keywords: ["\u6821\u5BF9", "\u89C4\u8303", "output", "review", "\u9A8C\u6536", "\u4EA4\u4ED8"], preferred: ["expression-skill", "agent-output-spec", "doc-coauthoring"], avoid: ["writing-anti-ai", "latex-conference-template-organizer", "paper2patent", "sci-skills-manuscript-writing", "nature-writing", "sci-skills-academic-polishing", "paper-self-review", "review-response", "ml-paper-writing"], output: "\u6821\u5BF9\u8BB0\u5F55\u4E0E\u6700\u7EC8\u4EA4\u4ED8\u5305", acceptance: "\u9519\u6F0F\u6E05\u96F6\u3001\u547D\u540D\u89C4\u8303\u3001\u53EF\u6253\u5F00\u4E14\u7248\u672C\u660E\u786E" }
  ],
  general: [
    { id: "clarify", title: "\u6F84\u6E05\u9700\u6C42", hint: "\u5148\u660E\u786E\u76EE\u6807\u548C\u7EA6\u675F", categories: ["general", "ops"], keywords: ["\u9700\u6C42", "clarity", "plan", "grill"], preferred: ["grill-me", "planning-with-files"], avoid: ["paper2patent", "latex-conference-template-organizer", "writing-anti-ai"], output: "\u76EE\u6807\u3001\u7EA6\u675F\u4E0E\u9A8C\u6536\u6E05\u5355", acceptance: "\u8303\u56F4\u660E\u786E\u3001\u5173\u952E\u51B3\u7B56\u6709\u4F9D\u636E" },
    { id: "execute", title: "\u6267\u884C\u4EFB\u52A1", hint: "\u9009\u62E9\u5408\u9002\u6280\u80FD\u63A8\u8FDB\u4E3B\u7EBF", categories: [], keywords: ["\u8BA1\u5212", "\u89C4\u5212", "\u5B89\u6392", "\u6267\u884C", "\u63A8\u8FDB", "plan", "schedule"], preferred: ["orchestration", "planning-with-files"], avoid: ["paper2patent", "latex-conference-template-organizer", "writing-anti-ai", "sci-skills-manuscript-writing", "nature-writing", "paper-self-review", "ml-paper-writing", "review-response"], output: "\u4EFB\u52A1\u4EA7\u7269\u4E0E\u8FC7\u7A0B\u8BB0\u5F55", acceptance: "\u4EA7\u7269\u6EE1\u8DB3\u76EE\u6807\u3001\u5173\u952E\u6B65\u9AA4\u53EF\u590D\u73B0" },
    { id: "verify", title: "\u9A8C\u8BC1\u4EA4\u4ED8", hint: "\u68C0\u67E5\u7ED3\u679C\u5E76\u89C4\u8303\u4EA7\u51FA", categories: ["ops", "docs"], keywords: ["\u9A8C\u8BC1", "test", "output", "review", "\u4EA4\u4ED8"], preferred: ["agent-output-spec", "verification-loop", "orchestration"], avoid: ["paper2patent", "latex-conference-template-organizer", "writing-anti-ai", "sci-skills-manuscript-writing", "nature-writing"], output: "\u9A8C\u6536\u8BB0\u5F55\u4E0E\u6700\u7EC8\u4EA4\u4ED8", acceptance: "\u7ED3\u679C\u53EF\u9A8C\u8BC1\u3001\u98CE\u9669\u5DF2\u8BF4\u660E\u3001\u6587\u4EF6\u5B8C\u6574" }
  ]
};
function pickTemplate(query) {
  const q = query.toLowerCase();
  if (/插件|代码|开发|调试|bug|plugin|api|git|测试|编程|重构|coding|web|page|site|frontend|backend|landing|deploy/.test(q)) return "coding";
  if (/ppt|演示|幻灯片|汇报|答辩|slide|presentation|deck/.test(q)) return "ppt";
  if (/知识库|笔记|obsidian|zotero|文献管理|knowledge|vault|wiki|notes?/.test(q)) return "knowledge";
  if (/论文|paper|manuscript|投稿|期刊|文献|research|审稿|patent|nsfc|nsf\b|grant|proposal|thesis|dissertation|journal|academic/.test(q)) return "paper";
  if (/文档|表格|excel|pdf|报告|归档|整理|document|spreadsheet|doc\b|report|sheet/.test(q)) return "docs";
  return "general";
}
function tokenize(text) {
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
function skillDoc(skill) {
  return [skill.name, skill.name, skill.name, skill.badge, skill.badge, skill.purposeZh, skill.purposeZh, skill.description].join(" ");
}
function bm25Scores(skills, query) {
  const docs = skills.map((skill) => tokenize(skillDoc(skill)));
  const avg = docs.reduce((sum, doc) => sum + doc.length, 0) / Math.max(docs.length, 1);
  const df = /* @__PURE__ */ new Map();
  for (const doc of docs) for (const term of new Set(doc)) df.set(term, (df.get(term) ?? 0) + 1);
  const terms = [...new Set(tokenize(query))];
  const n = skills.length;
  return docs.map((doc) => {
    const tf = /* @__PURE__ */ new Map();
    for (const term of doc) tf.set(term, (tf.get(term) ?? 0) + 1);
    let score = 0;
    for (const term of terms) {
      const f = tf.get(term) ?? 0;
      if (!f) continue;
      const docFreq = df.get(term) ?? 0;
      const idf = Math.log(1 + (n - docFreq + 0.5) / (docFreq + 0.5));
      const norm = 1 - 0.75 + 0.75 * (doc.length / Math.max(avg, 1));
      score += f * 2.2 / (f + 1.2 * norm) * idf;
    }
    return score;
  });
}
function keywordHits(text, words) {
  const lower = text.toLowerCase();
  let hits = 0;
  for (const word of words) if (lower.includes(word.toLowerCase())) hits += 1;
  return hits;
}
async function recommendSkills(query, limit = 8, options = {}) {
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
  const candidates = ranked.filter((item) => item.score > 0).slice(0, lim).map((item) => ({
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
  const used = /* @__PURE__ */ new Set();
  const chain = (STAGE_TEMPLATES[templateKey] ?? STAGE_TEMPLATES.general).map((stage) => {
    const scored = weighted.map((item) => {
      const text = item.skill.name + " " + item.skill.purposeZh;
      let score = item.score * 0.6;
      if (stage.categories.includes(item.skill.category)) score += 2;
      score += keywordHits(text, stage.keywords) * 5;
      if (stage.avoid?.some((name2) => item.skill.name.toLowerCase() === name2.toLowerCase())) score -= 40;
      return { ...item, score };
    });
    const preferredOrder = (stage.preferred ?? []).map((name2) => name2.toLowerCase());
    const preferredPool = preferredOrder.length ? scored.filter((item) => preferredOrder.includes(item.skill.name.toLowerCase())) : [];
    let pool;
    if (preferredPool.length) {
      const rank = (item) => preferredOrder.indexOf(item.skill.name.toLowerCase());
      pool = [...preferredPool].sort((a, b) => rank(a) - rank(b));
    } else {
      const inCategory = stage.categories.length ? scored.filter((item) => stage.categories.includes(item.skill.category)) : scored;
      const base = inCategory.length ? inCategory : stage.categories.length ? scored.filter((item) => item.score >= 1) : scored;
      const fresh = base.filter((item) => !used.has(item.skill.name));
      pool = [...fresh.length ? fresh : base].sort(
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
      wake: primary ? `\u73B0\u5728\u8FDB\u5165\u300C${stage.title}\u300D\u9636\u6BB5\uFF0C\u8BF7\u4F7F\u7528\u300C${primary.badge}\u300D(${primary.name})\u3002\u76EE\u6807\uFF1A${stage.hint}\uFF1B\u4EA7\u51FA\uFF1A${stage.output}\uFF1B\u9A8C\u6536\uFF1A${stage.acceptance}\u3002` : `\u73B0\u5728\u8FDB\u5165\u300C${stage.title}\u300D\u9636\u6BB5\u3002\u76EE\u6807\uFF1A${stage.hint}\uFF1B\u4EA7\u51FA\uFF1A${stage.output}\uFF1B\u9A8C\u6536\uFF1A${stage.acceptance}\u3002`,
      skills: chosen.map((item, skillIndex) => ({
        name: item.skill.name,
        badge: item.skill.badge,
        category: item.skill.category,
        categoryZh: categoryZh.get(item.skill.category) ?? item.skill.category,
        purposeZh: item.skill.purposeZh,
        audience: item.skill.audience,
        sources: item.skill.sources,
        score: Math.round(item.score * 100) / 100,
        role: skillIndex === 0 ? "primary" : "backup"
      }))
    };
  });
  return { stage: "m3", template: templateKey, total: skills.length, chain, candidates };
}
function skillInvocation(skill) {
  return "\u8BF7\u4F7F\u7528\u300C" + skill.badge + "\u300D(" + skill.name + ")" + (skill.purposeZh ? "\uFF1A" + skill.purposeZh : "");
}
function findSkill(skills, query) {
  const q = query.trim().toLowerCase();
  if (!q) return void 0;
  const exact = skills.find((skill) => skill.name.toLowerCase() === q);
  if (exact) return exact;
  const nameHit = skills.find((skill) => skill.name.toLowerCase().includes(q));
  if (nameHit) return nameHit;
  return skills.find(
    (skill) => skill.badge.toLowerCase().includes(q) || skill.purposeZh.toLowerCase().includes(q) || skill.description.toLowerCase().includes(q)
  );
}
function searchSkills(skills, query, limit = 8) {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const bm = bm25Scores(skills, trimmed);
  const lim = Math.min(Math.max(Number(limit) || 8, 1), 50);
  return skills.map((skill, index) => ({
    skill,
    score: Math.round((bm[index] * 2 + scoreSkill(skill, trimmed)) * 100) / 100
  })).filter((item) => item.score > 0).sort((a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name)).slice(0, lim);
}
function stageChecklist(stage, index, checked) {
  const items = stage.skills.map((skill) => {
    const role = skill.role === "primary" ? "\u4E3B\u9009" : "\u5907\u9009";
    const mark = checked?.(stage.id, skill.name) ? "x" : " ";
    return "- [" + mark + "] " + role + " " + skill.badge + " (" + skill.name + ")";
  });
  return [
    index + 1 + ". " + stage.title,
    "   \u76EE\u6807\uFF1A" + stage.hint,
    ...items,
    "   \u5524\u9192\uFF1A" + stage.wake,
    "   \u4EA7\u51FA\uFF1A" + stage.output,
    "   \u9A8C\u6536\uFF1A" + stage.acceptance
  ].join("\n");
}
function buildChainChecklist(recommendation, goal = "", checked) {
  const head = ["\u6280\u80FD\u96F7\u8FBE \xB7 \u9879\u76EE\u8282\u70B9\u6280\u80FD\u6E05\u5355", goal.trim() ? "\u9879\u76EE\u76EE\u6807\uFF1A" + goal.trim() : ""].filter(Boolean).join("\n\n");
  const body = recommendation.chain.map((stage, index) => stageChecklist(stage, index, checked)).join("\n\n");
  return body ? head + "\n\n" + body : head;
}
function buildFlowPrompt(recommendation, goal) {
  const templateName = TEMPLATE_LABELS[recommendation.template] ?? recommendation.template;
  const target = goal.trim() || "\uFF08\u586B\u5199\u9879\u76EE\u76EE\u6807\uFF09";
  const header = "\u8BF7\u6309\u4E0B\u9762\u7684\u6280\u80FD\u6D41\u7A0B\u63A8\u8FDB\u8FD9\u4E2A\u9879\u76EE\u3002\n\n\u6267\u884C\u89C4\u5219\uFF1A\n1. \u6BCF\u8FDB\u5165\u4E00\u4E2A\u9636\u6BB5\uFF0C\u5148\u7528\u4E00\u884C\u8BF4\u660E\u300C\u5F53\u524D\u9636\u6BB5 + \u4F7F\u7528\u7684 skill + \u76EE\u7684\u300D\uFF0C\u518D\u8C03\u7528\u5BF9\u5E94 skill\u3002\n2. \u4E3B\u9009\u6280\u80FD\u4E0D\u9002\u7528\u65F6\u6539\u7528\u5907\u9009\u6280\u80FD\uFF1B\u66FF\u6362\u6280\u80FD\u65F6\u8BF4\u660E\u539F\u56E0\u3002\n3. \u6BCF\u9636\u6BB5\u7ED3\u675F\u6309\u300C\u9A8C\u6536\u300D\u81EA\u68C0\u5E76\u6C47\u62A5\u4EA7\u51FA\uFF0C\u518D\u8FDB\u5165\u4E0B\u4E00\u9636\u6BB5\u3002\n4. \u5168\u90E8\u9636\u6BB5\u7ED3\u675F\u540E\u6C47\u603B\uFF1A\u5DF2\u5B8C\u6210\u4EA7\u51FA\u3001\u672A\u5B8C\u6210\u9879\u3001\u98CE\u9669\u3002\n\n\u9879\u76EE\u76EE\u6807\uFF1A" + target + "\n\u6D41\u7A0B\u6A21\u677F\uFF1A" + templateName + "\n";
  const stages = recommendation.chain.map((stage, index) => {
    const lines = stage.skills.map((skill) => {
      const role = skill.role === "primary" ? "\u4E3B\u9009" : "\u5907\u9009";
      return "- " + role + "\uFF1A" + skill.badge + " (" + skill.name + ")" + (skill.purposeZh ? "\uFF1A" + skill.purposeZh : "");
    });
    return "\u9636\u6BB5 " + (index + 1) + "\uFF5C" + stage.title + "\n- \u76EE\u6807\uFF1A" + stage.hint + "\n" + (lines.length ? lines.join("\n") + "\n" : "") + "- \u5524\u9192\u8BED\uFF1A" + stage.wake + "\n- \u4EA7\u51FA\uFF1A" + stage.output + "\n- \u9A8C\u6536\uFF1A" + stage.acceptance;
  });
  return header + "\n\u6D41\u7A0B\u9636\u6BB5\uFF1A\n\n" + stages.join("\n\n");
}
var REFINE_BATCH_SIZE = 25;
function cleanRefineText(value, max) {
  if (typeof value !== "string") return void 0;
  const text = value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").replace(/^[\s"'\`“”‘’]+|[\s"'\`“”‘’]+$/g, "").trim();
  if (!text) return void 0;
  return text.length > max ? text.slice(0, max).trim() : text;
}
function normalizeRefineCategory(value) {
  if (typeof value !== "string") return void 0;
  const query = value.trim().toLowerCase();
  if (!query) return void 0;
  const hit = CATEGORIES.find(
    (category) => category.id === query || category.zh.toLowerCase() === query || category.en.toLowerCase() === query
  );
  if (hit) return hit.id;
  const partial = CATEGORIES.filter(
    (category) => category.zh.toLowerCase().includes(query) || category.en.toLowerCase().includes(query)
  );
  return partial.length === 1 ? partial[0].id : void 0;
}
function normalizeRefinement(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value;
  const out = {};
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
function normalizeRefinementMap(source) {
  const out = {};
  for (const [key, value] of Object.entries(source ?? {})) {
    const name2 = String(key).trim().toLowerCase();
    if (!name2) continue;
    const entry = normalizeRefinement(value);
    if (entry) out[name2] = entry;
  }
  return out;
}
function defaultRefinementFile() {
  const env = process.env.SKILL_RADAR_REFINE_FILE;
  if (env && env.trim()) return env.trim();
  return join(homedir(), ".skill-radar", "refinements.json");
}
function loadRefinements(file = defaultRefinementFile()) {
  try {
    const raw = JSON.parse(readFileSync(file, "utf8"));
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const source = raw.refinements && typeof raw.refinements === "object" && !Array.isArray(raw.refinements) ? raw.refinements : raw;
    return normalizeRefinementMap(source);
  } catch {
    return {};
  }
}
function saveRefinements(map, file = defaultRefinementFile()) {
  mkdirSync(dirname(file), { recursive: true });
  const payload = {
    version: 1,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    refinements: normalizeRefinementMap(map)
  };
  const temp = file + ".part";
  writeFileSync(temp, JSON.stringify(payload, null, 2) + "\n", "utf8");
  try {
    renameSync(temp, file);
  } catch {
    try {
      unlinkSync(file);
    } catch {
    }
    renameSync(temp, file);
  }
}
var REFINE_SYSTEM_PROMPT = [
  "\u4F60\u662F\u667A\u80FD\u4F53\u6280\u80FD\u5E93\u7684\u4E2D\u6587\u6807\u7B7E\u7F16\u8F91\u3002",
  "\u4EFB\u52A1\uFF1A\u4E3A\u6BCF\u4E2A\u5DF2\u5B89\u88C5 skill \u751F\u6210\u66F4\u6E05\u6670\u7684\u5C55\u793A\u6807\u7B7E\uFF0C\u8BA9\u7528\u6237\u4E00\u773C\u770B\u61C2\u5B83\u7684\u7528\u9014\u548C\u9002\u7528\u5BF9\u8C61\u3002",
  "\u53EA\u6839\u636E\u7ED9\u51FA\u7684 name / description / \u5F53\u524D\u6807\u7B7E\u63A8\u65AD\uFF1B\u4E0D\u8981\u7F16\u9020\u63CF\u8FF0\u91CC\u4E0D\u5B58\u5728\u7684\u80FD\u529B\u3002\u63CF\u8FF0\u4E3A\u7A7A\u6216\u8FC7\u77ED\u65F6\u4FDD\u5B88\u8868\u8FF0\u3002",
  "\u8F93\u51FA\u5FC5\u987B\u662F\u4E25\u683C JSON\uFF0C\u4E0D\u8981 Markdown \u4EE3\u7801\u5757\uFF0C\u4E0D\u8981\u989D\u5916\u89E3\u91CA\u3002\u683C\u5F0F\uFF1A",
  '{"items":[{"name":"\u6280\u80FD\u539F\u540D","badge":"\u5FBD\u7AE0","purposeZh":"\u4E00\u53E5\u8BDD\u4E2D\u6587\u7528\u9014","audience":"\u9002\u7528\u5BF9\u8C61","category":"\u5206\u7C7Bid"}]}',
  "\u8981\u6C42\uFF1A",
  "- badge\uFF1A2~8 \u4E2A\u4E2D\u6587\u5B57\u7B26\uFF08\u53EF\u542B\u7B80\u77ED\u82F1\u6587\uFF09\uFF0C\u7B80\u6D01\u597D\u8BB0\uFF0C\u4E0D\u8981\u548C name \u5B8C\u5168\u91CD\u590D\uFF0C\u4E0D\u4F7F\u7528\u6362\u884C\u6216\u5F15\u53F7\u3002",
  "- purposeZh\uFF1A\u4E00\u53E5\u4E2D\u6587\uFF0C\u7EA6 20~50 \u5B57\uFF0C\u8BF4\u6E05\u300C\u505A\u4EC0\u4E48 + \u8F93\u51FA\u4EC0\u4E48\u300D\uFF0C\u7ED3\u5C3E\u4E0D\u52A0\u53E5\u53F7\u3002",
  "- audience\uFF1A\u4E0D\u8D85\u8FC7 16 \u5B57\uFF0C\u5982\u300C\u79D1\u7814\u4F5C\u8005\u300D\u300C\u524D\u7AEF\u5F00\u53D1\u8005\u300D\u300C\u8BBA\u6587\u6295\u7A3F\u8005\u300D\u3002",
  "- category\uFF1A\u53EA\u80FD\u4ECE\u4EE5\u4E0B id \u4E2D\u9009\u62E9\uFF1A" + CATEGORIES.map((category) => category.id + "(" + category.zh + ")").join("\u3001"),
  "- \u6BCF\u4E2A\u8F93\u5165\u6280\u80FD\u5FC5\u987B\u8FD4\u56DE\u4E14\u53EA\u8FD4\u56DE\u4E00\u6B21\uFF1Bname \u5FC5\u987B\u4E0E\u8F93\u5165\u5B8C\u5168\u4E00\u81F4\u3002"
].join("\n");
function buildRefinePrompt(skills) {
  const items = skills.map((skill) => ({
    name: skill.name,
    description: skill.description.length > 400 ? skill.description.slice(0, 400) + "\u2026" : skill.description,
    badge: skill.badge,
    purposeZh: skill.purposeZh,
    category: skill.category
  }));
  const user = ["\u8BF7\u4E3A\u4E0B\u9762\u8FD9\u6279\u6280\u80FD\u751F\u6210\u4E2D\u6587\u5C55\u793A\u6807\u7B7E\uFF0C\u8FD4\u56DE JSON\uFF1A", JSON.stringify(items, null, 2)].join("\n");
  return { system: REFINE_SYSTEM_PROMPT, user, skills: items };
}
function extractJsonCandidates(text) {
  const out = [];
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
function parseRefineResponse(text, skills) {
  const byName = new Map(skills.map((skill) => [skill.name.toLowerCase(), skill]));
  let data;
  for (const candidate of extractJsonCandidates(text)) {
    try {
      data = JSON.parse(candidate);
      break;
    } catch {
    }
  }
  if (data === void 0) {
    return { applied: [], skipped: [{ name: "*", reason: "\u54CD\u5E94\u4E0D\u662F\u5408\u6CD5 JSON" }] };
  }
  let entries = [];
  if (Array.isArray(data)) {
    entries = data.map((item) => ({ name: String(item?.name ?? ""), value: item }));
  } else if (data && typeof data === "object") {
    const obj = data;
    if (Array.isArray(obj.items)) {
      entries = obj.items.map((item) => ({
        name: String(item?.name ?? ""),
        value: item
      }));
    } else if (obj.skills && typeof obj.skills === "object" && !Array.isArray(obj.skills)) {
      entries = Object.entries(obj.skills).map(([name2, value]) => ({ name: name2, value }));
    } else if (obj.refinements && typeof obj.refinements === "object" && !Array.isArray(obj.refinements)) {
      entries = Object.entries(obj.refinements).map(([name2, value]) => ({ name: name2, value }));
    } else if (typeof obj.name === "string" && ("badge" in obj || "purposeZh" in obj || "purpose" in obj || "audience" in obj || "target" in obj || "category" in obj)) {
      entries = [{ name: obj.name, value: obj }];
    } else {
      entries = Object.entries(obj).map(([name2, value]) => ({ name: name2, value }));
    }
  }
  const applied = [];
  const skipped = [];
  const seen = /* @__PURE__ */ new Set();
  for (const { name: name2, value } of entries) {
    const key = name2.trim().toLowerCase();
    const skill = byName.get(key);
    if (!skill) {
      skipped.push({ name: name2 || "(\u7A7A)", reason: "\u672A\u77E5\u6280\u80FD\u540D" });
      continue;
    }
    if (seen.has(key)) {
      skipped.push({ name: skill.name, reason: "\u91CD\u590D\u6761\u76EE" });
      continue;
    }
    seen.add(key);
    const refinement = normalizeRefinement(value);
    if (!refinement) {
      skipped.push({ name: skill.name, reason: "\u5B57\u6BB5\u65E0\u6548" });
      continue;
    }
    applied.push({ name: skill.name, refinement });
  }
  return { applied, skipped };
}
var REFINE_LLM_BATCH_SIZE = 12;
function chunkSkills(items, size = REFINE_BATCH_SIZE) {
  const step = Math.max(1, Math.floor(size) || REFINE_BATCH_SIZE);
  const out = [];
  for (let i = 0; i < items.length; i += step) out.push(items.slice(i, i + step));
  return out;
}
function mergeRefinementResults(existing, result, meta = {}) {
  const out = { ...normalizeRefinementMap(existing) };
  const updatedAt = meta.updatedAt ?? (/* @__PURE__ */ new Date()).toISOString();
  for (const item of result.applied) {
    const key = item.name.trim().toLowerCase();
    if (!key) continue;
    out[key] = {
      ...item.refinement,
      ...meta.model ? { model: meta.model } : {},
      updatedAt
    };
  }
  return out;
}

// src/index.ts
var name = "dsh-skill-radar";
var inject = ["tools"];
var nativeSkillList = null;
var llmService = null;
function getLlm(ctx) {
  return llmService ?? (typeof ctx?.get === "function" ? ctx.get("llm") : void 0) ?? ctx?.llm ?? null;
}
function registerLlm(ctx) {
  if (typeof ctx?.inject !== "function") return;
  try {
    ctx.inject(["llm"], (llmCtx) => {
      const llm = llmCtx.llm ?? (typeof llmCtx.get === "function" ? llmCtx.get("llm") : void 0);
      if (!llm) return;
      const register = () => {
        llmService = llm;
        return () => {
          if (llmService === llm) llmService = null;
        };
      };
      if (typeof llmCtx.effect === "function") {
        llmCtx.effect(register, "skill-radar llm service");
      } else {
        register();
      }
    });
  } catch {
  }
}
async function callHostLlm(llm, prompt, preferred, signal) {
  if (!llm || typeof llm.listProviders !== "function") {
    throw new Error("\u5F53\u524D\u5BBF\u4E3B\u6CA1\u6709\u53EF\u7528\u7684\u6A21\u578B\u670D\u52A1\uFF08llm\uFF09\u3002\u8BF7\u5148\u5728 DSH \u4E2D\u914D\u7F6E\u6A21\u578B\uFF1B\u6280\u80FD\u5E93\u4ECD\u4F1A\u4F7F\u7528\u672C\u5730\u89C4\u5219\u6807\u7B7E\u3002");
  }
  const rawProviders = await llm.listProviders();
  const providers = Array.isArray(rawProviders) ? rawProviders : [];
  if (!providers.length) throw new Error("\u5F53\u524D\u5BBF\u4E3B\u6CA1\u6709\u53EF\u7528\u7684\u6A21\u578B\u63D0\u4F9B\u65B9");
  const idOf = (item) => typeof item === "string" ? item : String(item?.id ?? item?.name ?? "");
  const preferredProvider = preferred.provider ? providers.find((item) => idOf(item) === preferred.provider) : void 0;
  const providerId = idOf(preferredProvider ?? providers[0]);
  if (!providerId) throw new Error("\u65E0\u6CD5\u786E\u5B9A\u6A21\u578B\u63D0\u4F9B\u65B9");
  const rawModels = typeof llm.listModels === "function" ? await llm.listModels(providerId) : [];
  const models = Array.isArray(rawModels) ? rawModels : [];
  const fallbackModel = models.find((item) => item?.default || item?.isDefault) ?? models[0];
  const modelId = preferred.model || idOf(fallbackModel);
  if (!modelId) throw new Error(`\u63D0\u4F9B\u65B9 ${providerId} \u6CA1\u6709\u53EF\u7528\u6A21\u578B`);
  if (typeof llm.prepareCall !== "function") {
    throw new Error("\u5F53\u524D\u5BBF\u4E3B\u7684 llm \u670D\u52A1\u4E0D\u652F\u6301 prepareCall");
  }
  const call = await llm.prepareCall({ provider: providerId, model: modelId, maxTokens: 4096 }, signal);
  if (!call || typeof call.stream !== "function") {
    throw new Error("llm prepareCall \u6CA1\u6709\u8FD4\u56DE\u53EF\u7528\u7684 stream");
  }
  const options = {
    ...call.config ?? {},
    messages: [{ role: "user", content: [{ type: "text", text: prompt.user }] }],
    system: prompt.system,
    signal
  };
  let text = "";
  for await (const chunk of call.stream(options)) {
    if (!chunk || typeof chunk !== "object") continue;
    if (chunk.type === "text-delta") {
      text += String(chunk.text ?? "");
    } else if (chunk.type === "finish") {
      const kind = chunk.reason?.kind;
      if (kind === "error" || kind === "aborted") {
        const message = chunk.reason?.failure?.message || chunk.reason?.message || kind;
        throw new Error("\u6A21\u578B\u8C03\u7528\u4E2D\u6B62\uFF1A" + message);
      }
    }
  }
  if (!text.trim()) throw new Error("\u6A21\u578B\u6CA1\u6709\u8FD4\u56DE\u6587\u672C\u5185\u5BB9");
  return { text, provider: providerId, model: modelId };
}
function refineFileOption(options) {
  return options.refineFile !== void 0 ? options.refineFile : defaultRefinementFile();
}
async function collectSkills2(options = {}) {
  return collectSkills({
    ...options,
    refineFile: refineFileOption(options),
    native: options.native !== void 0 ? options.native : nativeSkillList
  });
}
async function recommendSkills2(query, limit = 8, options = {}) {
  return recommendSkills(query, limit, {
    ...options,
    refineFile: refineFileOption(options),
    native: options.native !== void 0 ? options.native : nativeSkillList
  });
}
function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}
function registerRoutes(ctx) {
  if (typeof ctx.inject !== "function") return;
  ctx.inject(["connection"], (connCtx) => {
    const connection = connCtx.connection ?? (typeof connCtx.get === "function" ? connCtx.get("connection") : void 0);
    if (!connection?.fetch?.register) return;
    const skillsHandler = async () => {
      try {
        const data = await collectSkills2();
        return jsonResponse({ ok: true, data });
      } catch (error) {
        return jsonResponse({ ok: false, error: String(error) }, 500);
      }
    };
    const recommendHandler = async (request) => {
      try {
        const url = new URL(request.url);
        const query = url.searchParams.get("q") ?? "";
        const limit = Number(url.searchParams.get("limit") ?? 8);
        const data = await recommendSkills2(query, limit);
        return jsonResponse({ ok: true, data });
      } catch (error) {
        return jsonResponse({ ok: false, error: String(error) }, 500);
      }
    };
    const refineHandler = async (request) => {
      const file = defaultRefinementFile();
      try {
        if (request.method === "GET") {
          const refinements = loadRefinements(file);
          const llm2 = getLlm(ctx);
          return jsonResponse({
            ok: true,
            data: {
              file,
              count: Object.keys(refinements).length,
              refinements,
              hasLlm: Boolean(llm2) && typeof llm2.listProviders === "function"
            }
          });
        }
        let body = {};
        try {
          const raw = await request.text();
          if (raw && raw.trim()) body = JSON.parse(raw);
        } catch {
          body = {};
        }
        const action = String(body?.action ?? "refine");
        if (action === "clear") {
          const existing = loadRefinements(file);
          saveRefinements({}, file);
          return jsonResponse({ ok: true, data: { cleared: Object.keys(existing).length, file } });
        }
        if (action === "revert") {
          const rawName = String(body?.name ?? "").trim();
          if (!rawName) return jsonResponse({ ok: false, error: "\u7F3A\u5C11\u6280\u80FD\u540D" }, 400);
          const existing = loadRefinements(file);
          let key = rawName.toLowerCase();
          if (!existing[key]) {
            const { skills: skills2 } = await collectSkills2({ refineFile: "" });
            const hit = skills2.find((skill) => skill.name.toLowerCase() === key) ?? skills2.find((skill) => skill.name.toLowerCase().includes(key)) ?? skills2.find((skill) => skill.badge.toLowerCase().includes(key));
            if (hit) key = hit.name.toLowerCase();
          }
          if (!existing[key]) {
            return jsonResponse({ ok: true, data: { reverted: false, name: rawName, file } });
          }
          delete existing[key];
          saveRefinements(existing, file);
          return jsonResponse({ ok: true, data: { reverted: true, name: key, file } });
        }
        const llm = getLlm(ctx);
        if (!llm) {
          return jsonResponse(
            {
              ok: false,
              error: "\u5F53\u524D\u5BBF\u4E3B\u6CA1\u6709\u53EF\u7528\u7684\u6A21\u578B\u670D\u52A1\uFF08llm\uFF09\u3002\u8BF7\u5148\u5728 DSH \u4E2D\u914D\u7F6E\u6A21\u578B\uFF1B\u6280\u80FD\u5E93\u4ECD\u4F1A\u4F7F\u7528\u672C\u5730\u89C4\u5219\u6807\u7B7E\u3002"
            },
            503
          );
        }
        const { skills } = await collectSkills2({ refineFile: "" });
        const requested = Array.isArray(body?.names) ? body.names.map((name2) => String(name2).toLowerCase()) : [];
        const pool = requested.length ? skills.filter((skill) => requested.includes(skill.name.toLowerCase())) : skills;
        if (!pool.length) return jsonResponse({ ok: false, error: "\u6CA1\u6709\u53EF\u7CBE\u4FEE\u7684\u6280\u80FD" }, 400);
        const batches = chunkSkills(pool, REFINE_LLM_BATCH_SIZE);
        let merged = loadRefinements(file);
        let applied = 0;
        const skipped = [];
        let modelLabel = "";
        for (const batch of batches) {
          const prompt = buildRefinePrompt(batch);
          const result = await callHostLlm(
            llm,
            prompt,
            { provider: body?.provider, model: body?.model },
            request.signal
          );
          modelLabel = result.provider + "/" + result.model;
          const parsed = parseRefineResponse(result.text, batch);
          merged = mergeRefinementResults(merged, parsed, { model: modelLabel });
          applied += parsed.applied.length;
          skipped.push(...parsed.skipped);
        }
        saveRefinements(merged, file);
        return jsonResponse({
          ok: true,
          data: {
            applied,
            skipped,
            model: modelLabel,
            file,
            total: Object.keys(merged).length,
            batches: batches.length
          }
        });
      } catch (error) {
        return jsonResponse(
          { ok: false, error: error instanceof Error ? error.message : String(error) },
          500
        );
      }
    };
    const register = () => {
      const disposers = [
        connection.fetch.register({
          path: "/api/skill-radar/skills",
          methods: ["GET"],
          requestBody: "buffered",
          fetch: skillsHandler
        }),
        connection.fetch.register({
          path: "/api/skill-radar/recommend",
          methods: ["GET"],
          requestBody: "buffered",
          fetch: recommendHandler
        }),
        connection.fetch.register({
          path: "/api/skill-radar/refine",
          methods: ["GET", "POST"],
          requestBody: "buffered",
          fetch: refineHandler
        })
      ];
      return () => {
        for (const dispose of disposers) void dispose();
      };
    };
    if (typeof connCtx.effect === "function") {
      connCtx.effect(register, "skill-radar routes");
    } else {
      register();
    }
  });
}
function registerNativeSkills(ctx) {
  if (typeof ctx.inject !== "function") return;
  ctx.inject(["skills"], (skillsCtx) => {
    const registry = skillsCtx.skills ?? (typeof skillsCtx.get === "function" ? skillsCtx.get("skills") : void 0);
    if (!registry || typeof registry.list !== "function") return;
    const register = () => {
      const provider = async () => {
        const list = await registry.list();
        return Array.isArray(list) ? list : [];
      };
      nativeSkillList = provider;
      return () => {
        if (nativeSkillList === provider) nativeSkillList = null;
      };
    };
    if (typeof skillsCtx.effect === "function") {
      skillsCtx.effect(register, "skill-radar native skill catalog");
    } else {
      register();
    }
  });
}
function apply(ctx) {
  registerNativeSkills(ctx);
  registerLlm(ctx);
  registerRoutes(ctx);
  const registerTool = () => ctx.tools.register({
    name: "recommend_skills",
    description: "Recommend locally installed agent skills for a user task or project. Reads the live DSH skill catalog plus dsh/codex/agents/cc-switch/claude/cursor/windsurf/opencode/roo/cline libraries, dedupes by skill name, ranks with bilingual BM25 plus category triggers, and builds an ordered project map. Each stage includes primary and backup skills, a wake-up instruction, expected output, and acceptance criteria. Use it at the start of a multi-step task and again when the goal changes.",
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
      render: (_args, value) => {
        const chain = Array.isArray(value?.chain) ? value.chain : [];
        if (chain.length) {
          const lines2 = chain.map((stage, index) => {
            const skills = Array.isArray(stage.skills) ? stage.skills : [];
            const primary = skills.find((skill) => skill.role === "primary") ?? skills[0];
            const backup = skills.find((skill) => skill.role === "backup") ?? skills[1];
            const skillLine = (skill) => skill ? skill.badge + " (" + skill.name + ")" : "\u672A\u5339\u914D";
            return String(index + 1) + ". " + stage.title + " \u2014 " + stage.hint + "\n   \u4E3B\u9009: " + skillLine(primary) + " | \u5907\u9009: " + skillLine(backup) + "\n   \u4EA7\u51FA: " + String(stage.output ?? "") + "\n   \u9A8C\u6536: " + String(stage.acceptance ?? "") + "\n   \u5524\u9192: " + String(stage.wake ?? "");
          });
          return [{ type: "text", text: "skill-radar \xB7 \u9879\u76EE\u8282\u70B9\u6280\u80FD\u5730\u56FE\n" + lines2.join("\n") }];
        }
        const candidates = Array.isArray(value?.candidates) ? value.candidates : [];
        const lines = candidates.map(
          (candidate) => "- [" + candidate.categoryZh + "] " + candidate.name + " (" + candidate.badge + ")" + (candidate.purposeZh ? " \u2014 " + candidate.purposeZh : "")
        );
        const header = "skill-radar: matched " + candidates.length + "/" + String(value?.total ?? 0) + " skills.";
        return [{ type: "text", text: lines.length ? header + "\n" + lines.join("\n") : header }];
      }
    },
    async execute(args) {
      return recommendSkills2(String(args?.query ?? ""), Number(args?.limit) || 8);
    },
    presentCall(args) {
      return {
        card: "generic",
        title: "Skill Radar",
        kind: "search",
        rawInput: args?.query ? String(args.query) : void 0
      };
    }
  });
  if (typeof ctx.effect === "function") {
    ctx.effect(registerTool, "skill-radar recommend_skills tool");
  } else {
    registerTool();
  }
}
export {
  CATEGORIES,
  SOURCE_LABELS,
  STAGE_TEMPLATES,
  TEMPLATE_LABELS,
  apply,
  bm25Scores,
  buildChainChecklist,
  buildFlowPrompt,
  buildRefinePrompt,
  collectSkills2 as collectSkills,
  defaultRefinementFile,
  defaultSkillSources,
  findSkill,
  inject,
  loadRefinements,
  name,
  parseRefineResponse,
  recommendSkills2 as recommendSkills,
  saveRefinements,
  scoreSkill,
  searchSkills,
  skillInvocation,
  sourceLabel,
  stageChecklist
};
