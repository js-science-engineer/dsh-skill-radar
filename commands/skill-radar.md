---
description: 为多步项目生成 Skill Radar 分阶段技能地图
argument-hint: <项目目标>
---

请使用 Skill Radar 为下面的项目目标做技能规划：

$ARGUMENTS

先运行：

```bash
node "${CLAUDE_PLUGIN_ROOT}/skills/skill-radar/skill-radar.mjs" recommend "$ARGUMENTS" --json --limit 12
```

然后按返回的 `chain` 逐阶段推进：每阶段先用一行说明要用的 skill 和目的，再执行；目标或交付物明显变化时，重新生成地图。
