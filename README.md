# dsh-skill-radar

DSH Skill Radar — 给 DeepSeek Harness（dsh）的技能加上「看得懂」的彩色标签，并按任务推荐技能链路。

> 状态：**M1 技能雷达面板**（本地技能扫描去重 + 领域色徽章 + hover 大号渐变艺术字 + 中文用途）

## 痛点

- Agent 技能越来越多（本机 80+），名字短、描述少，用户不知道每个技能是干什么的
- 多步项目里不知道该在哪个阶段唤醒哪个技能

## 当前能力（M1）

- 扫描 4 个本地技能来源：`~/.dsh/skills`、`~/.codex/skills`、`~/.agents/skills`、`~/.cc-switch/skills`
- 按 `SKILL.md` frontmatter 的 `name` 去重，来源合并为元数据；同一分类内 dsh 可加载技能优先
- 8 个领域分类与固定配色：设计演示 / 科研写作 / 科研分析 / 知识管理 / 文档办公 / 编程开发 / 系统运维 / 通用
- 侧边栏「技能雷达」面板：搜索、分类筛选、行内彩色徽章；悬停或点击展开大号渐变艺术字标题 + 中文用途 + 来源
- `recommend_skills` 工具：中英双语规则打分，按任务返回候选技能
- Host API：`GET /api/skill-radar/skills`（返回去重后的技能清单与分类）

## 里程碑

| 阶段 | 内容 | 状态 |
|---|---|---|
| M0 | 插件骨架：侧边栏入口 + `recommend_skills` 注册 + 读取 `~/.dsh/skills` | ✅ |
| M1 | 多源技能清单去重 + 领域色徽章 + hover 大号艺术字 + 中文用途 | ✅ |
| M2 | 双语本地检索（BM25）+ 任务阶段链路 + 会话 checklist | ⬜ |
| M3 | LLM 精修标签 + 项目节点技能地图（每节点主选/备选技能、唤醒语、产出物、验收标准） | ⬜ |

## 本地开发

```bash
npm install
npm run build          # 产出 lib/index.js（host）与 lib/client.js（client）
dsh plugin --profile web add "link:C:/Users/Lenovo/Documents/ChatGPT/skill-use-well"
dsh web --no-open --port 4319
```

API 验证（浏览器会话 Cookie 通过 `?token=` 换取）：

```bash
curl -c cookies.txt "http://127.0.0.1:4319/?token=<token>"
curl -b cookies.txt "http://127.0.0.1:4319/api/skill-radar/skills"
```

## 结构

- `src/index.ts` — host 插件：扫描/去重/分类/中文用途、`recommend_skills` 工具、`/api/skill-radar/skills` 路由
- `src/client.tsx` — client 插件：`sidebar.panellist` 技能雷达面板
- `cordis.patch.yml` — bundle 挂载入口
- `草稿/ref/` — 参考实现（`@michengai/dsh-skills-manager` 解包，仅作学习，不入库）

## License

MIT
