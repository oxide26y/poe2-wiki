# AI Agent 协作规范

> 基线：项目规划 V2.0（2026-12-13）；规划状态，尚未实施。

## 开发前
先阅读 README、docs/product/PRODUCT.md、MVP.md、相关架构、需求与 ADR；确认任务范围和验收标准。

建议先在项目根目录创建 `AGENTS.md`，作为 AI 开发规范入口。

建议规则：

1.  开发前阅读 README、PRODUCT、架构文档、相关需求和 ADR。
2.  遵守 TypeScript、目录规范和现有代码风格。
3.  优先复用组件，不随意引入依赖。
4.  不擅自修改公共数据结构。
5.  新功能检查是否需要补充需求文档。
6.  架构变化时更新架构文档。
7.  重要技术决策新增 ADR。
8.  Schema 变化时更新 DATA-SPEC。
9.  发布时更新 CHANGELOG。
10. 游戏数据必须记录来源、适用版本和验证状态；不能编造数据。
11. 新功能补充测试，数据结构变更执行校验。
12. 遵守 Web First + Mobile First，检查移动端与桌面端布局。
13. 不擅自引入后端、数据库、Monorepo 或修改核心架构。
14. 执行前说明计划和影响范围；完成后报告变更、实际测试结果、未解决问题。
15. 不手动编辑生成文件，不将未审核内容发布到公开页面。

后续可以逐步建设以下 Skill：

-   `requirement-analyzer`：需求分析。
-   `development-designer`：开发设计。
-   `code-reviewer`：代码审查。
-   `documentation-maintainer`：文档维护。
-   `game-data-validator`：游戏数据校验。
-   `changelog-generator`：变更日志生成。

建议先让 AI 根据 Git Diff 判断哪些文档可能需要更新，由 AI
提出修改建议，再由人工审核，不必一开始就建设复杂的多 Agent 系统。

## 唯一事实来源
为了避免任务、文档和数据出现多个版本，建议明确唯一事实来源：

  内容             唯一事实来源
  ---------------- --------------------------
  任务状态         GitHub Issues
  项目进度         GitHub Projects
  项目开发文档     Git 仓库中的 Markdown
  游戏知识文章     `content/` 中的 Markdown
  结构化游戏数据   `data/` 中的 JSON
  AI 开发规范      根目录 `AGENTS.md`
  发布记录         根目录 `CHANGELOG.md`（GitHub Releases 引用对应版本）

## 完成报告
说明修改文件、实现内容、实际执行的命令及结果、未执行的检查、风险和后续事项。不得将计划描述为已完成。

更多分支策略、门禁命令与人工审批边界细则，见 [AGENT-WORKFLOW.md](docs/development/AGENT-WORKFLOW.md)。
