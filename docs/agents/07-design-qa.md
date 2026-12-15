# Agent 07 · Design QA 任务书

- **阶段**：`S07`（独立质量验收）
- **关联任务**：`QA-001` – `QA-018`
- **职责范围**：
  1. 独立执行 `typecheck`、`lint`、`format:check`、单元测试、组件测试、Playwright 多分辨率 E2E、Storybook 构建、生产构建与浏览器实测。
  2. 对照 `references/desktop-home-reference.jpeg` 与 Sprint 00 视觉基线进行截图视觉回归检查，核查文字对比度、键盘焦点、60fps 画布性能、数据真实性标识与组件复用率。
  3. 输出 `docs/design/DESIGN-QA.md` 与 Sprint 07 QA 报告。
- **独立性红线**：Agent 07 不直接修改其他 Agent 产物代码；发现 P0/P1 缺陷时退回对应 Agent 修复并复测。
