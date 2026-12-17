export function renderWebviewHtml(nonce: string): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
  <title>Skill Radar</title>
  <style>
    [hidden] { display: none !important; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      color: var(--vscode-foreground);
      font-family: var(--vscode-font-family);
      font-size: 12px;
      line-height: 1.5;
      background: transparent;
    }
    button, input { font: inherit; color: inherit; }
    button { cursor: pointer; }
    button:focus-visible, input:focus-visible { outline: 1px solid var(--vscode-focusBorder); outline-offset: 1px; }
    .radar { display: flex; flex-direction: column; gap: 8px; padding: 6px 8px 12px; min-width: 0; }
    .head { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .title {
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 0.5px;
      background: linear-gradient(92deg, #22d3ee, #818cf8 45%, #f472b6);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      white-space: nowrap;
    }
    body.vscode-light .title {
      background-image: linear-gradient(92deg, #0e7490, #4f46e5 45%, #be185d);
    }
    .count {
      font-size: 10px;
      padding: 0 7px;
      line-height: 1.6;
      border: 1px solid var(--vscode-panel-border);
      border-radius: 999px;
      color: var(--vscode-descriptionForeground);
      white-space: nowrap;
    }
    .refresh { margin-left: auto; }
    .mini, .refresh {
      border: 1px solid var(--vscode-panel-border);
      background: transparent;
      color: var(--vscode-foreground);
      border-radius: 5px;
      padding: 2px 6px;
      font-size: 10px;
      opacity: 0.75;
    }
    .mini:hover, .refresh:hover { opacity: 1; border-color: var(--vscode-focusBorder); }
    .tabs { display: flex; gap: 2px; padding: 2px; border: 1px solid var(--vscode-panel-border); border-radius: 7px; }
    .tab {
      flex: 1;
      min-width: 0;
      border: 0;
      background: transparent;
      color: var(--vscode-descriptionForeground);
      padding: 3px 0;
      border-radius: 5px;
      font-size: 11px;
    }
    .tab:hover { color: var(--vscode-foreground); }
    .tab.on { background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); font-weight: 600; }
    .search, .task-input {
      width: 100%;
      min-width: 0;
      border: 1px solid var(--vscode-input-border, var(--vscode-panel-border));
      background: var(--vscode-input-background);
      color: var(--vscode-input-foreground);
      border-radius: 6px;
      padding: 5px 8px;
      outline: none;
    }
    .search:focus, .task-input:focus { border-color: var(--vscode-focusBorder); }
    .search::placeholder, .task-input::placeholder { color: var(--vscode-input-placeholderForeground, var(--vscode-descriptionForeground)); opacity: 0.8; }
    .chips { display: flex; flex-wrap: wrap; gap: 4px; margin: 6px 0; }
    .chip {
      border: 1px solid var(--vscode-panel-border);
      background: transparent;
      color: var(--vscode-foreground);
      border-radius: 999px;
      padding: 1px 7px;
      font-size: 10px;
      opacity: 0.72;
      white-space: nowrap;
    }
    .chip:hover { opacity: 1; }
    .chip.on { opacity: 1; border-color: var(--c, var(--vscode-focusBorder)); color: var(--c, var(--vscode-foreground)); background: var(--cb, transparent); }
    .list { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .group-head {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 10.5px;
      font-weight: 700;
      color: var(--c);
      margin: 8px 0 2px;
    }
    .group-head .en { font-weight: 400; opacity: 0.5; }
    .group-head .group-count { margin-left: auto; font-weight: 400; opacity: 0.55; }
    .skill-row {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 2px;
      width: 100%;
      min-width: 0;
      border: 1px solid transparent;
      border-left: 3px solid var(--c);
      border-radius: 6px;
      background: rgba(148, 163, 184, 0.05);
      color: inherit;
      padding: 5px 7px;
      text-align: left;
    }
    .skill-row:hover { background: var(--cb); border-color: var(--c); }
    .row-top { display: flex; align-items: center; gap: 5px; min-width: 0; }
    .badge {
      flex: none;
      font-size: 9.5px;
      font-weight: 700;
      padding: 0 5px;
      line-height: 1.55;
      border: 1px solid var(--c);
      border-radius: 4px;
      color: var(--c);
      background: var(--cb);
      white-space: nowrap;
    }
    .name {
      font-family: var(--vscode-editor-font-family);
      font-size: 10.5px;
      opacity: 0.72;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }
    .copied { margin-left: auto; flex: none; font-size: 9.5px; color: #34d399; white-space: nowrap; }
    .purpose { font-size: 11px; line-height: 1.45; color: var(--vscode-descriptionForeground); overflow-wrap: anywhere; }
    .refined { flex: none; font-size: 8.5px; font-weight: 700; padding: 0 4px; line-height: 1.55; border: 1px solid rgba(34,211,238,.55); border-radius: 3px; color: #22d3ee; background: rgba(34,211,238,.08); white-space: nowrap; }
    .audience { font-size: 10px; line-height: 1.45; color: var(--vscode-descriptionForeground); overflow-wrap: anywhere; }
    .audience b { color: var(--c); font-weight: 600; margin-right: 4px; }
    .sources { display: flex; flex-wrap: wrap; gap: 3px; }
    .source { font-size: 8.5px; line-height: 1.5; padding: 0 4px; border: 1px solid var(--vscode-panel-border); border-radius: 3px; color: var(--vscode-descriptionForeground); }
    .empty { padding: 16px 4px; text-align: center; color: var(--vscode-descriptionForeground); font-size: 11px; line-height: 1.6; }
    .task-row { display: flex; gap: 5px; align-items: stretch; }
    .task-row .task-input { flex: 1; }
    .btn {
      border: 1px solid transparent;
      border-radius: 5px;
      padding: 4px 8px;
      font-size: 11px;
      white-space: nowrap;
    }
    .btn.primary { background: var(--vscode-button-background); color: var(--vscode-button-foreground); }
    .btn.primary:hover { background: var(--vscode-button-hoverBackground); }
    .btn.secondary { background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); border-color: var(--vscode-panel-border); }
    .btn.secondary:hover { background: var(--vscode-button-secondaryHoverBackground); }
    .btn:disabled { opacity: 0.5; cursor: default; }
    .chain-output { display: flex; flex-direction: column; gap: 7px; margin-top: 8px; }
    .meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      color: var(--vscode-descriptionForeground);
      font-size: 10px;
    }
    .meta-actions { margin-left: auto; display: flex; flex-wrap: wrap; gap: 4px; }
    .error { border: 1px solid var(--vscode-inputValidation-errorBorder, #be1100); color: var(--vscode-errorForeground, #f48771); border-radius: 5px; padding: 5px 7px; font-size: 11px; overflow-wrap: anywhere; }
    .stage {
      border: 1px solid var(--vscode-panel-border);
      border-left: 3px solid var(--c);
      border-radius: 6px;
      padding: 6px 7px;
      background: rgba(148, 163, 184, 0.045);
    }
    .stage.is-done { border-color: var(--c); background: var(--cb); }
    .stage-head { display: flex; align-items: center; gap: 5px; font-weight: 700; font-size: 11px; min-width: 0; }
    .step {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: var(--cb);
      color: var(--c);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      flex: none;
    }
    .stage-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .stage-hint { font-size: 10px; color: var(--vscode-descriptionForeground); margin: 1px 0 4px 21px; overflow-wrap: anywhere; }
    .stage-skill { display: flex; align-items: flex-start; gap: 4px; min-width: 0; }
    .check { margin: 2px 0 0; flex: none; accent-color: var(--c); }
    .stage-skill-btn {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      border: 0;
      background: transparent;
      color: inherit;
      padding: 1px 2px;
      border-radius: 4px;
      text-align: left;
      font-size: 10.5px;
    }
    .stage-skill-btn:hover { background: rgba(148, 163, 184, 0.12); }
    .role { flex: none; font-size: 8.5px; padding: 0 3px; line-height: 1.5; border: 1px solid var(--vscode-panel-border); border-radius: 3px; color: var(--vscode-descriptionForeground); }
    .role.primary { color: var(--c); border-color: var(--c); }
    .stage-skill-btn .purpose { font-size: 10px; flex: 1 1 100%; min-width: 0; }
    .stage-skill.is-done .badge, .stage-skill.is-done .name, .stage-skill.is-done .purpose { opacity: 0.4; text-decoration: line-through; }
    .facts { display: grid; grid-template-columns: auto 1fr; gap: 1px 5px; margin: 4px 0 3px 21px; font-size: 10px; color: var(--vscode-descriptionForeground); }
    .facts b { color: var(--c); font-weight: 600; }
    .facts span { overflow-wrap: anywhere; }
    .wake { margin: 3px 0 0 21px; padding: 4px 6px; border: 1px solid transparent; border-radius: 5px; background: var(--cb); color: var(--c); font-size: 10px; line-height: 1.45; cursor: pointer; overflow-wrap: anywhere; }
    .wake:hover, .wake.copied { border-color: var(--c); }
    .wake-head { display: flex; align-items: center; gap: 4px; font-weight: 700; margin-bottom: 1px; }
    .wake-head .copied { font-size: 9px; margin-left: auto; }
    .toast {
      position: fixed;
      left: 12px;
      right: 12px;
      bottom: 10px;
      z-index: 10;
      text-align: center;
      padding: 5px 8px;
      border-radius: 6px;
      background: var(--vscode-notifications-background, var(--vscode-editorWidget-background));
      color: var(--vscode-notifications-foreground, var(--vscode-foreground));
      border: 1px solid var(--vscode-notifications-border, var(--vscode-panel-border));
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
      font-size: 11px;
      pointer-events: none;
    }
  </style>
</head>
<body>
  <div class="radar">
    <div class="head">
      <span class="title">技能雷达</span>
      <span class="count" id="count">扫描中…</span>
      <button class="refresh" id="refresh" title="重新扫描技能库">刷新</button>
    </div>
    <div class="tabs" role="tablist" aria-label="技能雷达视图">
      <button class="tab on" id="tab-library" role="tab" aria-selected="true">技能库</button>
      <button class="tab" id="tab-chain" role="tab" aria-selected="false">节点地图</button>
    </div>
    <section id="library-view">
      <input class="search" id="search" type="search" placeholder="搜索技能名 / 徽章 / 用途" spellcheck="false" aria-label="搜索技能">
      <div class="chips" id="chips"></div>
      <div class="list" id="skill-list"></div>
    </section>
    <section id="chain-view" hidden>
      <div class="task-row">
        <input class="task-input" id="task" type="text" placeholder="描述项目目标，如：做国自然答辩PPT" spellcheck="false" aria-label="项目目标">
        <button class="btn primary" id="generate">生成</button>
      </div>
      <div class="chain-output" id="chain-output"></div>
    </section>
    <div class="toast" id="toast" hidden></div>
  </div>
  <script nonce="${nonce}">
    (function () {
      var vscode = acquireVsCodeApi();
      var state = {
        skills: [],
        categories: [],
        sourceLabels: {},
        query: "",
        active: "all",
        mode: "library",
        task: "",
        recommendation: null,
        checked: {},
        loading: false,
        error: "",
        copiedKey: ""
      };
      var copyTimer = null;
      var toastTimer = null;

      function $(id) { return document.getElementById(id); }

      function esc(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
          if (ch === "&") return "&amp;";
          if (ch === "<") return "&lt;";
          if (ch === ">") return "&gt;";
          if (ch === '"') return "&quot;";
          return "&#39;";
        });
      }

      function rgba(hex, alpha) {
        var h = String(hex || "#818cf8").replace("#", "");
        if (h.length !== 6) return "rgba(129,140,248," + alpha + ")";
        var r = parseInt(h.slice(0, 2), 16);
        var g = parseInt(h.slice(2, 4), 16);
        var b = parseInt(h.slice(4, 6), 16);
        return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
      }

      function categoryOf(id) {
        for (var i = 0; i < state.categories.length; i += 1) {
          if (state.categories[i].id === id) return state.categories[i];
        }
        return null;
      }

      function colorOf(id) {
        var cat = categoryOf(id);
        return cat && cat.color ? cat.color : "#818cf8";
      }

      function invocation(skill) {
        return "请使用「" + skill.badge + "」(" + skill.name + ")" + (skill.purposeZh ? "：" + skill.purposeZh : "");
      }

      function sourceText(sources) {
        return (sources || []).map(function (key) { return state.sourceLabels[key] || key; });
      }

      function showToast(text) {
        var el = $("toast");
        el.textContent = text;
        el.hidden = false;
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.hidden = true; }, 1500);
      }

      function markCopied(key) {
        state.copiedKey = key;
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          if (state.copiedKey !== key) return;
          state.copiedKey = "";
          renderSkillList();
          renderChain();
        }, 1400);
      }

      function copyText(text, key, message) {
        vscode.postMessage({ type: "copy", text: text });
        markCopied(key);
        showToast(message || "已复制");
      }

      function filteredSkills() {
        var q = state.query.trim().toLowerCase();
        return state.skills.filter(function (skill) {
          if (state.active !== "all" && skill.category !== state.active) return false;
          if (!q) return true;
          var haystack = [skill.name, skill.badge, skill.purposeZh, skill.audience || "", skill.description].join(" ").toLowerCase();
          return haystack.indexOf(q) !== -1;
        });
      }

      function renderChips() {
        var el = $("chips");
        if (!state.skills.length) { el.innerHTML = ""; return; }
        var chips = ['<button class="chip' + (state.active === "all" ? " on" : "") + '" data-action="category" data-category="all">全部 ' + state.skills.length + "</button>"];
        state.categories.forEach(function (cat) {
          var count = state.skills.filter(function (skill) { return skill.category === cat.id; }).length;
          if (!count) return;
          var style = "--c:" + esc(cat.color) + ";--cb:" + esc(rgba(cat.color, 0.14)) + ";";
          chips.push(
            '<button class="chip' + (state.active === cat.id ? " on" : "") + '" style="' + style + '" data-action="category" data-category="' + esc(cat.id) + '">' +
            esc(cat.icon + " " + cat.zh + " " + count) + "</button>"
          );
        });
        el.innerHTML = chips.join("");
      }

      function renderSkillList() {
        var el = $("skill-list");
        var list = filteredSkills();
        if (!state.skills.length) {
          el.innerHTML = '<div class="empty">还没有发现技能。<br>可在设置 skillRadar.extraSkillDirs 中添加技能目录。</div>';
          return;
        }
        if (!list.length) {
          el.innerHTML = '<div class="empty">没有匹配的技能。<br><button class="mini" data-action="clear-filters">清空搜索与筛选</button></div>';
          return;
        }
        var html = [];
        state.categories.forEach(function (cat) {
          var group = list.filter(function (skill) { return skill.category === cat.id; });
          if (!group.length) return;
          html.push(
            '<div class="group-head" style="--c:' + esc(cat.color) + '">' +
            '<span>' + esc(cat.icon + " " + cat.zh) + '</span><span class="en">' + esc(cat.en) + '</span>' +
            '<span class="group-count">' + group.length + "</span></div>"
          );
          group.forEach(function (skill) {
            var copied = state.copiedKey === "skill:" + skill.name;
            var style = "--c:" + esc(cat.color) + ";--cb:" + esc(rgba(cat.color, 0.14)) + ";";
            html.push(
              '<button class="skill-row" style="' + style + '" data-action="copy-skill" data-name="' + esc(skill.name) + '" title="点击复制唤醒语">' +
              '<span class="row-top">' +
              '<span class="badge">' + esc(skill.badge) + "</span>" +
              (skill.refined ? '<span class="refined">精修</span>' : "") +
              '<span class="name">' + esc(skill.name) + "</span>" +
              (copied ? '<span class="copied">已复制</span>' : "") +
              "</span>" +
              '<span class="purpose">' + esc(skill.purposeZh) + "</span>" +
              (skill.audience ? '<span class="audience"><b>适用</b>' + esc(skill.audience) + "</span>" : "") +
              '<span class="sources">' + sourceText(skill.sources).map(function (src) { return '<span class="source">' + esc(src) + "</span>"; }).join("") + "</span>" +
              "</button>"
            );
          });
        });
        el.innerHTML = html.join("");
      }

      function stageText(stage, index) {
        var lines = [];
        (stage.skills || []).forEach(function (skill) {
          var mark = state.checked[stage.id + ":" + skill.name] ? "x" : " ";
          lines.push("- [" + mark + "] " + (skill.role === "primary" ? "主选" : "备选") + " " + skill.badge + " (" + skill.name + ")");
        });
        return [
          (index + 1) + ". " + stage.title,
          "   目标：" + stage.hint
        ].concat(lines, [
          "   唤醒：" + stage.wake,
          "   产出：" + stage.output,
          "   验收：" + stage.acceptance
        ]).join("\\n");
      }

      function progress(recommendation) {
        var done = 0;
        var total = 0;
        recommendation.chain.forEach(function (stage) {
          (stage.skills || []).forEach(function (skill) {
            total += 1;
            if (state.checked[stage.id + ":" + skill.name]) done += 1;
          });
        });
        return { done: done, total: total };
      }

      function renderChain() {
        var el = $("chain-output");
        if (state.loading) {
          el.innerHTML = '<div class="empty">正在编排技能链路…</div>';
          return;
        }
        if (state.error) {
          el.innerHTML = '<div class="error">' + esc(state.error) + "</div>";
          return;
        }
        var rec = state.recommendation;
        if (!rec) {
          el.innerHTML = '<div class="empty">输入项目目标后点击生成。</div>';
          return;
        }
        var p = progress(rec);
        var templateLabels = { paper: "论文", ppt: "演示", coding: "开发", knowledge: "知识库", docs: "文档", general: "通用" };
        var html = [
          '<div class="meta"><span>模板：' + esc(templateLabels[rec.template] || rec.template) + "</span>" +
          "<span>· 节点进度 " + p.done + "/" + p.total + "</span>" +
          '<span class="meta-actions">' +
          '<button class="btn secondary" data-action="copy-prompt" data-task="' + esc(state.task) + '">复制流程提示词</button>' +
          '<button class="btn secondary" data-action="copy-checklist" data-task="' + esc(state.task) + '">复制清单</button>' +
          "</span></div>"
        ];
        rec.chain.forEach(function (stage, index) {
          var stageSkills = stage.skills || [];
          var stageDone = stageSkills.length > 0 && stageSkills.every(function (skill) { return !!state.checked[stage.id + ":" + skill.name]; });
          var primaryCategory = stageSkills.length ? stageSkills[0].category : "general";
          var color = colorOf(primaryCategory);
          var style = "--c:" + esc(color) + ";--cb:" + esc(rgba(color, 0.14)) + ";";
          var stageCopied = state.copiedKey === "stage:" + stage.id;
          var wakeCopied = state.copiedKey === "wake:" + stage.id;
          html.push(
            '<div class="stage' + (stageDone ? " is-done" : "") + '" style="' + style + '">' +
            '<div class="stage-head"><span class="step">' + (stageDone ? "✓" : index + 1) + "</span>" +
            '<span class="stage-title">' + esc(stage.title) + "</span>" +
            (stageCopied ? '<span class="copied">已复制</span>' : "") +
            '<button class="mini" style="margin-left:auto" data-action="copy-stage" data-stage="' + index + '">复制节点</button></div>' +
            '<div class="stage-hint">' + esc(stage.hint) + "</div>"
          );
          if (!stageSkills.length) {
            html.push('<div class="stage-hint">当前没有匹配的技能，可在技能库里搜索并手动使用。</div>');
          }
          stageSkills.forEach(function (skill, skillIndex) {
            var key = stage.id + ":" + skill.name;
            var done = !!state.checked[key];
            var copied = state.copiedKey === "stageskill:" + key;
            var role = skill.role === "primary" ? "主选" : "备选";
            html.push(
              '<div class="stage-skill' + (done ? " is-done" : "") + '">' +
              '<input class="check" type="checkbox" data-action="toggle-done" data-key="' + esc(key) + '"' + (done ? " checked" : "") + ' aria-label="标记完成">' +
              '<button class="stage-skill-btn" data-action="copy-stage-skill" data-stage="' + index + '" data-skill="' + skillIndex + '" title="点击复制唤醒语">' +
              '<span class="role' + (skill.role === "primary" ? " primary" : "") + '">' + role + "</span>" +
              '<span class="badge">' + esc(skill.badge) + "</span>" +
              '<span class="name">' + esc(skill.name) + "</span>" +
              (copied ? '<span class="copied">已复制</span>' : "") +
              '<span class="purpose">' + esc(skill.purposeZh) + "</span>" +
              "</button></div>"
            );
          });
          html.push(
            '<div class="facts"><b>产出</b><span>' + esc(stage.output) + "</span><b>验收</b><span>" + esc(stage.acceptance) + "</span></div>" +
            '<div class="wake' + (wakeCopied ? " copied" : "") + '" data-action="copy-wake" data-stage="' + index + '" title="点击复制唤醒语">' +
            '<div class="wake-head"><span>唤醒语</span>' + (wakeCopied ? '<span class="copied">已复制</span>' : "") + "</div>" +
            esc(stage.wake) + "</div></div>"
          );
        });
        el.innerHTML = html.join("");
      }

      function renderAll() {
        $("count").textContent = state.skills.length ? state.skills.length + " 项技能" : "0 项技能";
        renderChips();
        renderSkillList();
        renderChain();
      }

      function setMode(mode) {
        state.mode = mode;
        var lib = $("tab-library");
        var chain = $("tab-chain");
        lib.classList.toggle("on", mode === "library");
        chain.classList.toggle("on", mode === "chain");
        lib.setAttribute("aria-selected", mode === "library" ? "true" : "false");
        chain.setAttribute("aria-selected", mode === "chain" ? "true" : "false");
        $("library-view").hidden = mode !== "library";
        $("chain-view").hidden = mode !== "chain";
      }

      function requestRecommendation() {
        var task = $("task").value.trim();
        if (!task) { showToast("先输入项目目标"); return; }
        state.task = task;
        state.loading = true;
        state.error = "";
        state.copiedKey = "";
        setMode("chain");
        renderChain();
        $("generate").disabled = true;
        vscode.postMessage({ type: "recommend", task: task });
      }

      $("tab-library").addEventListener("click", function () { setMode("library"); });
      $("tab-chain").addEventListener("click", function () { setMode("chain"); });
      $("refresh").addEventListener("click", function () {
        $("count").textContent = "扫描中…";
        vscode.postMessage({ type: "refresh" });
      });
      $("generate").addEventListener("click", requestRecommendation);
      $("task").addEventListener("keydown", function (event) {
        if (event.key === "Enter") { event.preventDefault(); requestRecommendation(); }
      });
      $("search").addEventListener("input", function (event) {
        state.query = event.target.value || "";
        renderSkillList();
      });

      document.addEventListener("change", function (event) {
        var target = event.target;
        if (!target || target.getAttribute("data-action") !== "toggle-done") return;
        var key = target.getAttribute("data-key");
        if (key) state.checked[key] = target.checked;
        renderChain();
      });

      document.addEventListener("click", function (event) {
        var el = event.target && event.target.closest ? event.target.closest("[data-action]") : null;
        if (!el) return;
        var action = el.getAttribute("data-action");
        if (action === "toggle-done") return;
        if (action === "category") {
          var cat = el.getAttribute("data-category");
          state.active = state.active === cat && cat !== "all" ? "all" : cat;
          renderChips();
          renderSkillList();
          return;
        }
        if (action === "clear-filters") {
          state.query = "";
          state.active = "all";
          $("search").value = "";
          renderChips();
          renderSkillList();
          return;
        }
        if (action === "copy-skill") {
          var name = el.getAttribute("data-name");
          var skill = null;
          for (var i = 0; i < state.skills.length; i += 1) {
            if (state.skills[i].name === name) { skill = state.skills[i]; break; }
          }
          if (skill) copyText(invocation(skill), "skill:" + skill.name, "已复制唤醒语");
          return;
        }
        if (action === "copy-stage-skill") {
          var stageIndex = Number(el.getAttribute("data-stage"));
          var skillIndex = Number(el.getAttribute("data-skill"));
          var stage = state.recommendation && state.recommendation.chain[stageIndex];
          var item = stage && stage.skills && stage.skills[skillIndex];
          if (item) copyText(invocation(item), "stageskill:" + stage.id + ":" + item.name, "已复制唤醒语");
          return;
        }
        if (action === "copy-wake") {
          var wakeIndex = Number(el.getAttribute("data-stage"));
          var wakeStage = state.recommendation && state.recommendation.chain[wakeIndex];
          if (wakeStage) copyText(wakeStage.wake, "wake:" + wakeStage.id, "已复制唤醒语");
          return;
        }
        if (action === "copy-stage") {
          var oneStageIndex = Number(el.getAttribute("data-stage"));
          var oneStage = state.recommendation && state.recommendation.chain[oneStageIndex];
          if (oneStage) copyText(stageText(oneStage, oneStageIndex), "stage:" + oneStage.id, "已复制节点");
          return;
        }
        if (action === "copy-prompt") {
          var promptTask = el.getAttribute("data-task") || state.task;
          vscode.postMessage({ type: "prompt", task: promptTask });
          showToast("已复制流程提示词");
          return;
        }
        if (action === "copy-checklist") {
          var listTask = el.getAttribute("data-task") || state.task;
          vscode.postMessage({ type: "checklist", task: listTask });
          showToast("已复制清单");
        }
      });

      window.addEventListener("message", function (event) {
        var msg = event.data || {};
        if (msg.type === "skills") {
          state.skills = Array.isArray(msg.skills) ? msg.skills : [];
          state.categories = Array.isArray(msg.categories) ? msg.categories : [];
          state.sourceLabels = msg.sourceLabels || {};
          if (state.active !== "all" && !state.categories.some(function (c) { return c.id === state.active; })) {
            state.active = "all";
          }
          renderAll();
          return;
        }
        if (msg.type === "recommendation") {
          state.loading = false;
          state.error = "";
          state.task = msg.task || state.task;
          state.recommendation = msg.recommendation || null;
          state.checked = {};
          $("generate").disabled = false;
          setMode("chain");
          renderChain();
          return;
        }
        if (msg.type === "error") {
          state.loading = false;
          $("generate").disabled = false;
          if (state.mode === "chain") {
            state.error = msg.message || "操作失败";
            renderChain();
          }
          showToast(msg.message || "操作失败");
        }
      });

      vscode.postMessage({ type: "ready" });
    })();
  </script>
</body>
</html>`;
}
