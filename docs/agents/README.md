# PoE2 Wiki Desktop V1.0 Multi-Agent 协作规范

> 来源基线：`POE2-Multi-Agent-Workflow.md`（2026-12-15） · [DESIGN.md](../../DESIGN.md) · [DESKTOP-V1-WORKFLOW.md](../development/DESKTOP-V1-WORKFLOW.md)

## 1. Agent 角色矩阵与独占交付物

| Agent | 角色名称 | 核心职责 | 独占交付文档 | 主控阶段 |
| :--- | :--- | :--- | :--- | :--- |
| `00` | [Design Lead](00-design-lead.md) | 工程审计、依赖协调、规范合并、展示站集成、冲突上报 | `DESIGN.md`、Sprint 00/06 报告 | S00, S06, S07 |
| `01` | [Design Tokens](01-design-tokens.md) | 色彩、字体、间距、圆角、边框、阴影、动效、断点、游戏语义色 | `docs/design/DESIGN-TOKENS.md` | S01 |
| `02` | [Decorative System](02-decorative-system.md) | 8 个暗黑幻想/星界装饰原语与独立 SVG/WebP 资产 | `docs/design/DECORATIONS.md` | S01 |
| `03` | [Basic Components](03-basic-components.md) | 20 个基础 UI 组件（6 态、Props、Story、单测） | `docs/design/UI-COMPONENTS.md` | S02, S06 |
| `04` | [Desktop Layout](04-desktop-layout.md) | PC 导航壳层、三栏工作台栅格与 1024–2560 断点适配 | `docs/design/DESKTOP-LAYOUT.md` | S03 |
| `05` | [Homepage](05-homepage.md) | 赛季横幅、3 列数据库入口、精选 BD 横幅与首页重构 | `docs/design/HOME-COMPONENTS.md` | S04 |
| `06` | [Passive Tree & Workspace](06-passive-tree-workspace.md) | 天赋树画布渲染、算法集成、方案 CRUD、对比预算与收藏面板 | `docs/design/GAME-COMPONENTS.md` | S05 |
| `07` | [Design QA](07-design-qa.md) | 独立质量验收（不直接修改其他 Agent 成果） | `docs/design/DESIGN-QA.md` | S07 |

## 2. 执行顺序与并发隔离

```text
00（S00 审计与基线）
  ├──▶ 01（Tokens）      ──┐
  └──▶ 02（Decorations） ──┴──▶ 03（Basic UI） & 04（Desktop Layout）
                                    │
                                    ├──▶ 05（Homepage）
                                    └──▶ 06（Passive Tree & Favorites）
                                              │
                                              ▼
                                    00（S06 展示站与集成）
                                              │
                                              ▼
                                    07（S07 独立 QA 验收）
                                              │
                                              ▼
                                    00（修订与人工终审门禁）
```

**并发安全规则**：各 Agent 严格修改各自独占文档与组件目录；共享入口（`AGENTS.md`、`DESIGN.md`、`src/app/globals.css`、`package.json`）仅由 `00 Design Lead` 统一维护。

## 3. 统一组件规范模板（14 段）

所有组件交付文档（`01`–`06`）必须包含以下 14 个章节：
1. `Component ID` · 2. `Purpose` · 3. `Anatomy` · 4. `Design Tokens` · 5. `Variants` · 6. `Sizes` · 7. `States`（`Default / Hover / Active / Focus / Disabled / Loading`） · 8. `TypeScript Props` · 9. `Interaction` · 10. `Responsive` · 11. `Accessibility` · 12. `Usage` · 13. `Do & Don't` · 14. `Acceptance Criteria`
