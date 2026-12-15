# Agent 04 · Desktop Layout 任务书

- **阶段**：`S03`（与 Agent 03 并行/衔接）
- **关联任务**：`LAYOUT-001` – `LAYOUT-010`
- **职责范围**：
  1. 实现 `DesktopAppShell`、`DesktopSidebar`（144px / 64px 紧凑态）、`SidebarNavItem`、`BrandLogo`、`DesktopHeader`（112px）、`GlobalSearch`（复用现有 MiniSearch 引擎）、`DesktopMain`、`WorkspaceGrid`、`ResizablePanel`、`DesktopFooter`。
  2. 验证 `2560×1440`、`1920×1080`、`1440×1024`、`1280×800`、`1024×768`（收藏抽屉）与 `< 768px`（移动端底部导航无回归），确保零横向溢出。
  3. 编写 `docs/design/DESKTOP-LAYOUT.md`。
- **前置依赖**：`CONFLICT-REPORT C-03 / C-07` 人工裁决。
