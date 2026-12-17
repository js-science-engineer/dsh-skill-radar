# dsh-skill-radar

[![CI](https://github.com/js-science-engineer/dsh-skill-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/js-science-engineer/dsh-skill-radar/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

DSH Skill Radar — 给 DeepSeek Harness（dsh）的技能加上「看得懂」的彩色标签，并按任务推荐分阶段技能链路。

> 状态：**v0.3.0 精修版**（DSH / CLI / Claude Code / Codex / VS Code 共用同一核心；M4 用户级 LLM 精修覆盖层已完成：显式触发、只写本地覆盖层、不改原始 `SKILL.md`；无模型时回退本地规则标签。2026-12-17 在 DSH 0.2.2-rc.5 + Deepseek-v4.1-flash-1214 实测 DSH 面板、`ctx.llm` 精修与 `npm test` 19/19 通过；多项目技能地图规划中）

## 痛点

- Agent 技能越来越多（本机 80+），名字短、描述少，用户不知道每个技能是干什么的
- 多步项目里不知道该在哪个阶段唤醒哪个技能
- 即使找到了单个技能，也很难把“检索 → 分析 → 写作 → 交付”串成一条完整工作流

## 当前能力

### M1 · 技能雷达

- 合并 DSH 原生技能目录（`ctx.skills`）与用户级技能目录：DSH、Codex、Agents、cc-switch、Claude Code、Cursor、Windsurf、OpenCode、Roo、Cline，并自动扫描项目内的 `.claude`、`.codex`、`.agents`、`.cursor`、`.windsurf`、`.opencode`、`.roo`、`.cline` 子目录
- 按 `SKILL.md` frontmatter 的 `name` 去重，来源合并为元数据；同一分类内 dsh 可加载技能优先
- 8 个领域分类与固定配色：设计演示 / 科研写作 / 科研分析 / 知识管理 / 文档办公 / 编程开发 / 系统运维 / 通用
- 侧边栏「技能雷达」面板：搜索、分类筛选、行内彩色徽章；悬停或点击展开大号渐变艺术字标题 + 中文用途 + 来源
- Host API：`GET /api/skill-radar/skills`

### M2 · 任务链路

- 中英双语本地 BM25 检索；中文按双字切分，不依赖外部模型或网络
- 结合类目触发词与任务阶段模板，把候选技能组织成有顺序的链路
- 内置 6 类模板：`paper`、`ppt`、`coding`、`knowledge`、`docs`、`general`
- 面板新增「技能库 / 节点地图」双模式：输入项目目标即可按阶段查看主选与备选技能
- 每个节点包含主选/备选技能、唤醒语、产出物和验收标准
- 节点内容可在面板内编辑，恢复推荐内容；项目和勾选状态自动保存在本机
- 每个节点的主选/备选技能可从候选池或全量技能库中一键「替换」，替换结果随项目一起保存在本机，可随时恢复推荐内容
- 技能库卡片点击即复制唤醒语（另可复制技能名/路径）；节点地图中的技能、唤醒语、节点、清单与完整流程提示词均可一键复制
- 支持把整条项目链路复制成可直接发给 agent 的流程提示词框架，也支持无链路时复制空白框架
- 支持勾选完成、复制单个节点或复制完整 Markdown 地图给 agent
- `recommend_skills` 工具返回 `chain` 项目地图，工具结果包含每个节点的完整说明
- Host API：`GET /api/skill-radar/recommend?q=<任务描述>&limit=12`
- 随包提供 `skills/skill-radar/SKILL.md`，提示 agent 在多步任务开始时调用 `recommend_skills`

### M4 · 用户级 LLM 精修覆盖层（v0.3.0）

- 显式触发：只在点击面板「精修用途 / 重精修」、运行 CLI `skill-radar refine` 或导入模型返回时调用模型，不在后台偷偷联网
- 精修每个技能的彩色徽章、中文用途和适用对象；技能卡片显示「精修」标记与「适用」对象，搜索同时匹配适用对象
- 默认写入用户级覆盖层 `~/.skill-radar/refinements.json`（可用 `SKILL_RADAR_REFINE_FILE` 改为其他路径），**绝不修改原始 `SKILL.md`**
- 支持单技能「恢复本地标签」和清空全部精修；精修完成后节点地图中的技能标签会自动同步
- DSH 插件通过宿主的 `ctx.llm` 服务调用模型（不直接读取 token）；宿主没有模型时返回可读错误，技能库继续使用本地规则标签
- CLI 支持：`skill-radar refine --dry-run`（只输出提示词）、`--llm`（OpenAI 兼容接口）、`--response <file>`（离线导入模型结果，`-` 读标准输入）、`--apply`、`--revert <skill>`、`--clear`
- CLI 调用模型的环境变量：`SKILL_RADAR_LLM_BASE_URL`（默认 `https://api.deepseek.com/v1`）、`SKILL_RADAR_LLM_MODEL`（默认 `deepseek-chat`），API Key 依次读取 `SKILL_RADAR_LLM_API_KEY`、`DEEPSEEK_API_KEY`、`OPENAI_API_KEY`
- 隐私说明：只有显式触发精修时，才会把技能名称与描述发送给你配置的模型服务；本地规则扫描与检索永远不联网

## 里程碑

| 阶段 | 内容 | 状态 |
|---|---|---|
| M0 | 插件骨架：侧边栏入口 + `recommend_skills` 注册 + 读取 `~/.dsh/skills` | ✅ |
| M1 | 多源技能清单去重 + 领域色徽章 + hover 大号艺术字 + 中文用途 | ✅ |
| M2 | 双语本地检索（BM25）+ 任务阶段链路 + 会话 checklist | ✅ |
| M2.5 | 可编辑项目节点技能地图（主选/备选、唤醒语、产出物、验收标准、本地保存） | ✅ |
| M3 | 候选池替换节点技能（含全库搜索、本地保存、恢复推荐） | ✅ |
| M4 | 用户级 LLM 精修覆盖层（徽章、用途、适用对象；显式触发；不改 SKILL.md；CLI refine） | ✅ |
| M5 | 多项目技能地图管理与跨项目复用 | ⬜ |

## 本地开发

```bash
npm install
npm run build
dsh plugin --profile web add .
dsh web --no-open --port 4319
```

构建会产出 `lib/index.js`（host）、`lib/client.js`（client）、`lib/core.js`、`lib/cli.js` 与 `adapters/vscode/dist/extension.js`。服务首次启动需要几十秒，并会在终端输出带 `token` 的访问地址。

`npm pack` 会通过 `prepack` 自动重新构建，并把 `lib/`、`assets/`、`skills/`、`cordis.patch.yml` 一起打进发布包；`skills/skill-radar/skill-radar.mjs` 是随技能目录分发的自包含 CLI。

## 安装（其他 DSH 用户）

不需要安装 cc-switch 或 Codex；只装 DSH 时，插件会自动合并 DSH 原生技能目录。

### 方式一：DSH 插件索引（推荐）

在 DSH 的「插件 → 实验性插件」中启用「自定义插件索引」，打开「发现」→「添加索引源」，填入：

```text
https://js-science-engineer.github.io/dsh-skill-radar/index.json
```

然后搜索「技能雷达」并安装。

### 方式二：GitHub 直接安装

```bash
dsh plugin --profile web add "git+https://github.com/js-science-engineer/dsh-skill-radar.git"
```

### 方式三：直接下载 tarball

[下载 dsh-skill-radar-0.3.0.tgz](https://js-science-engineer.github.io/dsh-skill-radar/downloads/dsh-skill-radar-0.3.0.tgz)，然后：

```bash
dsh plugin --profile web add ./dsh-skill-radar-0.3.0.tgz
```

也可以在仓库内运行 `npm pack` 自行打包。

重启 `dsh web` 后，侧边栏会出现「技能雷达」。插件声明了 `engines.dsh`，DSH 会在安装和启动时校验兼容版本。

仓库已内置 `lib/` 构建产物，从 GitHub 或插件索引安装时不需要本地编译或运行构建脚本。

## 跨智能体适配（v0.3.0）

核心逻辑已抽到 `src/core.ts`，同一份代码同时驱动 DSH 插件、跨宿主 CLI 和 VS Code 扩展：

- 通用 CLI：`node skills/skill-radar/skill-radar.mjs list|search|recommend|prompt|checklist|copy|refine`，可被 Claude Code、Codex、OpenCode、Goose、Aider、Gemini CLI 等直接调用
- 模型无关：技能扫描、分类、BM25 检索、阶段模板和节点地图全部本地完成，不需要模型；LLM 精修是显式可选覆盖层，DSH 用宿主 `ctx.llm`，CLI 用 OpenAI 兼容接口，VS Code 只读取覆盖层、不主动调用模型
- Claude Code：`/plugin install skill-radar --marketplace js-science-engineer/dsh-skill-radar`（插件清单在 `.claude-plugin/`，命令在 `commands/skill-radar.md`，技能目录自带 `skill-radar.mjs`）
- Codex：把自包含的 `skills/skill-radar` 复制到 `~/.codex/skills/skill-radar` 或 `~/.agents/skills/skill-radar`
- VS Code 系（Cline / Roo Code / Kilo Code / Cursor / Windsurf / Copilot）：直接下载 [skill-radar-0.3.0.vsix](https://js-science-engineer.github.io/dsh-skill-radar/downloads/skill-radar-0.3.0.vsix) 安装；源码位于 `adapters/vscode/`

完整矩阵、各宿主安装命令和打包方式见 [docs/adapters.md](docs/adapters.md)。

## API 验证

Host API 不接受单独的 Bearer token；先通过页面换取 Cookie：

```bash
curl -c cookies.txt "http://127.0.0.1:4319/?token=<token>"
curl -b cookies.txt "http://127.0.0.1:4319/api/skill-radar/skills"
curl -b cookies.txt "http://127.0.0.1:4319/api/skill-radar/recommend?q=nature%20%E8%AE%BA%E6%96%87&limit=12"
curl -b cookies.txt "http://127.0.0.1:4319/api/skill-radar/refine"
curl -b cookies.txt -X POST -H "content-type: application/json" -d '{"action":"refine","names":["grill-me"]}' "http://127.0.0.1:4319/api/skill-radar/refine"
curl -b cookies.txt -X POST -H "content-type: application/json" -d '{"action":"revert","name":"grill-me"}' "http://127.0.0.1:4319/api/skill-radar/refine"
```

## 结构

- `src/core.ts` — 宿主无关核心：多来源扫描、去重、分类、中文用途、BM25、阶段模板、流程提示词和精修覆盖层读写/解析/合并
- `src/index.ts` — DSH 适配层：原生技能目录注入、Host API、`recommend_skills` 工具和生命周期
- `src/client.tsx` — DSH client：`sidebar.panellist` 图标入口 + `main` 主面板（技能库 / 节点地图 / 显式精修用途）
- `~/.skill-radar/refinements.json` — 用户级精修覆盖层（运行时生成，不入库，不修改原始 `SKILL.md`）
- `src/cli.ts` — 跨宿主 CLI（含 refine 命令），构建到 `lib/cli.js` 与 `skills/skill-radar/skill-radar.mjs`
- `skills/skill-radar/` — 自包含技能目录（`SKILL.md` + `skill-radar.mjs`）
- `.claude-plugin/`、`commands/skill-radar.md` — Claude Code 插件清单与命令
- `adapters/vscode/` — 统一 VS Code 扩展（Cline / Roo / Kilo / Cursor / Windsurf / Copilot）
- `tests/` — `node:test` 测试：核心、CLI、VS Code 扩展激活
- `docs/adapters.md` — 跨智能体适配矩阵与安装说明
- `scripts/build.mjs` — esbuild 构建脚本
- `cordis.patch.yml` — DSH bundle 挂载入口
- `market/index.json` — DSH 自定义插件索引，部署在 GitHub Pages
- `.github/workflows/` — CI 与插件索引 Pages 部署
- `草稿/ref/` — 参考实现（仅学习，不入库）

## License

MIT
