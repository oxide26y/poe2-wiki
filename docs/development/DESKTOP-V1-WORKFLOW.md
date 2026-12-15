# PoE2 Wiki Desktop V1.0 开发与协同工作流

> 配套基线：[AGENT-WORKFLOW.md](AGENT-WORKFLOW.md)（基础安全门禁与 Git 规则） · [DESIGN.md](../../DESIGN.md) · [docs/agents/README.md](../agents/README.md)

---

## 1. Sprint 00–07 迭代路线图

| Sprint | 阶段目标 | 核心 Task ID 范围 | 主责 Agent | 阶段门禁里程碑 |
| :--- | :--- | :--- | :--- | :--- |
| **S00** | 工程审计、环境检查、任务映射、视觉基线、规范建立 | `INIT-001` – `INIT-012` | `00 Design Lead` | **M0**：可审计、构建、测试、视觉基线齐备，人工裁决冲突项 |
| **S01** | Design Tokens 与 8 个装饰系统原语 | `TOKEN-001` – `TOKEN-011`, `DEC-001` – `DEC-008` | `01`, `02` | **M1**：Token 一致、独立 SVG/WebP 装饰资源、UI Kit 前两组 |
| **S02** | 20 个基础 UI 组件（含状态、Story、单测） | `UI-001` – `UI-020` | `03` | **M2**：独立基础组件库、6 态完备、键盘可访问 |
| **S03** | PC 布局壳层与多断点适配 | `LAYOUT-001` – `LAYOUT-010` | `04` | **M3**：`2560/1920/1440/1280/1024` 无溢出与抽屉收敛 |
| **S04** | PC 首页门户重构与独立视觉资源 | `HOME-001` – `HOME-010` | `05` | **M4**：首页截图对照参考图逐项对齐 |
| **S05** | 天赋规划器工作台、路线对比与收藏系统 | `TREE-001..012`, `PLAN-001..012`, `ALG-001..010`, `ANALYSIS-001..008`, `FAV-001..008` | `06` | **M5**：规划器/算法/多方案显隐/收藏闭环测试通过 |
| **S06** | `/design-system` 展示站与 Storybook | `SHOW-001` – `SHOW-013` | `00`, `03` | **M6**：八组 UI Kit 展示站与 Storybook 文档可访问 |
| **S07** | 独立 QA 全量回归、视觉对比与发布准备 | `QA-001` – `QA-018` | `07`, `00` | **M7**：P0 缺陷清零、全部门禁实测留证、待人工终审发布 |

---

## 2. Multi-Agent 执行顺序与分支隔离

1. **串并行调度**：`00（审计与基线）→ 01 & 02 并行 → 03 & 04 并行 → 05 & 06 并行 → 00（集成与展示站）→ 07（独立 QA）→ 00（修复发布）`。
2. **建议分支命名**：
   - `main`：受保护生产/基线分支；`develop`：Desktop V1.0 集成分支（如启用）。
   - 特性分支：`feat/design-tokens`、`feat/decorative-system`、`feat/ui-components`、`feat/desktop-layout`、`feat/homepage`、`feat/passive-planner`、`test/design-qa`。
3. **增量开发与保护原则**：
   - 严禁覆盖用户未提交修改（如当前工作区 `.gitignore`、`.prettierignore`、`eslint.config.mjs`、`scripts/crawler/`）。
   - 不因新计划同名任务重复造轮子，必须先核对 [COMPONENT-MAPPING.md](../design/COMPONENT-MAPPING.md) 与 `S00-TASK-MAPPING.md`。

---

## 3. Google Drive 归档与 Google Sheets 同步协议

1. **Google Drive 归档结构**：
   - 开发记录根目录：`POE2 Wiki / 开发记录 / Desktop V1.0 / Sprint-XX/`
   - 每个 Sprint 需归档工程/设计报告及真实浏览器截图（`screenshots/`）。
2. **Google Sheets 唯一写入表**：
   - 仅按 Task ID 更新 **「02 任务数据库」** 中本阶段实际执行的任务行，更新前先读取确认行号与现有值，写入后回读校验。
   - **禁止写入**历史快照页「任务总表」与公式筛选页「03 当前版本」。
   - **状态门禁**：Agent 自测通过最多标记 **`待验收`**；遇阻塞标 **`阻塞`** 并填写具体原因与解除条件；缺人工确认或技术验证标 **`待验证`**；**严禁 Agent 将任何任务直接改为 `已完成`**。
   - **禁止跨任务复用证据**：不得将旧 24 项（`W01..G04`）的验收状态或截图直接复制到 Desktop V1.0 新任务。
3. **运行日志**：每次阶段执行完成后，在 Google Sheets「运行记录」追加一条 `RUN-YYYYMMDD-SXX` 记录。
