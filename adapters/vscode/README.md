# Skill Radar for VS Code

一个统一的 VS Code 扩展，用侧边栏展示本机和当前项目里的 agent 技能，支持点击复制唤醒语、搜索、分类筛选，以及为多步任务生成分阶段技能地图和流程提示词。

可运行在 VS Code、Cursor、Windsurf、Cline、Roo Code、Kilo Code 等 VS Code 系宿主中。扩展运行在工作区侧，读取当前工作区的项目级技能目录。

## 功能

- 扫描用户级与项目级 `SKILL.md` 技能目录，合并 DSH、Codex、Agents、Claude、Cursor、Windsurf、OpenCode、Roo、Cline 等来源
- 侧边栏「技能雷达」视图：彩色徽章、中文用途、来源标签、搜索与分类筛选
- 读取用户级精修覆盖层 `~/.skill-radar/refinements.json`，显示「精修」标记和「适用」对象；VS Code 扩展不主动调用模型，可用 CLI `refine` 生成或更新覆盖层
- 点击技能行复制可直接发给 agent 的唤醒语
- 「节点地图」：输入项目目标，生成分阶段技能链路，复制完整流程提示词或节点清单
- 可在设置 `skillRadar.extraSkillDirs` 中添加自定义目录（可写 `key=path` 指定来源标签）

## 开发与构建

在仓库根目录运行：

```bash
npm run build
```

扩展入口会打包到 `adapters/vscode/dist/extension.js`，核心逻辑复用仓库根目录的 `src/core.ts`。

本地调试：用 VS Code 打开 `adapters/vscode`，按 `F5` 启动 Extension Development Host。

打包 `.vsix`（需要 `@vscode/vsce`）：

```bash
cd adapters/vscode
npx @vscode/vsce package --no-dependencies
```

生成的 `.vsix` 可以在 VS Code 的「扩展 → 从 VSIX 安装」中安装。
