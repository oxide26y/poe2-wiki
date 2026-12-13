# AI Agent 协作细则与交接规范（G02）

> 基线：项目规划 V2.0（2026-12-13）；任务 ID：`G02`（P0）。
> 本文件细化根目录 [AGENTS.md](../../AGENTS.md) 中的工程协作流程、分支规范、门禁检查与人工审批边界。

## 1. 任务领取与前置阅读

1. **单次聚焦一个任务 ID**：任务标识范围为 `G01`–`G04`、`W01`–`W03`、`M01`–`M02`、`D01`–`D06`、`T01`–`T04`、`A01`–`A05`。
2. **开发前必读清单**：
   - 根目录 `AGENTS.md` 与 `README.md`
   - 产品基线：`docs/product/PRODUCT.md`、`docs/product/MVP.md`、`docs/requirements/passive-tree/PRD.md`
   - 架构与数据：`docs/architecture/OVERVIEW.md`、`docs/architecture/DATA-SPEC.md`、`docs/architecture/DATA-LICENSING-AUDIT.md`
   - 决策索引：`docs/decisions/README.md` 与对应 `ADR-*.md`

## 2. 分支、提交与 PR 规范

1. **分支命名**：所有开发与文档任务均从已验收基线分支切出特性分支（如 `feat/<task>-<short-desc>`、`fix/<task>-<short-desc>`、`docs/<task>-<short-desc>`）。
2. **禁止直接跳过审核合并 `main`**：未通过 CI 检查与人工审核前，不得擅自覆盖历史提交或强制推送 `main`。
3. **禁止手动编辑生成产物**：`src/generated/`、`.next/` 等产物须通过脚本重建，不直接手改或提交构建缓存。

## 3. 强制验证门禁（提交前必须全数执行）

任何代码或数据结构变更，必须在最后一次编辑后执行并记录以下命令的实际输出（全部退出码 `0`）：

```powershell
pnpm typecheck
pnpm lint
pnpm format:check
pnpm validate:data
pnpm test
pnpm build
pnpm test:e2e
```

若仅修改纯 Markdown 文档，至少须确认相关相对链接有效且未被构建工具改写 `AGENTS.md`。

## 4. 数据真实性与示例边界红线

1. **严禁编造游戏数据**：AI 不得凭记忆生成、补全或猜测《流放之路 2》的装备、技能、词缀或天赋树数值与文本。
2. **显式示例标注**：在 `D01`/`D02` 许可未通过负责人签字前，仓库仅允许存在显式标注 `status: "sample"` 与 `isSample: true` 的合成示例数据，且界面必须醒目提示“示例数据（非真实游戏数据）”。
3. **已核实状态门槛**：`status: "verified"` 必须同时满足 `isSample: false`、非空 `gameVersion`、有效 `lastVerifiedAt` 与至少一条经过许可核验的 `sources` 记录。

## 5. 必须人工审批的高风险操作（Hard Gates）

以下操作在未获项目负责人明确指令与凭证前，AI 必须暂停并报告阻塞状态，不得擅自执行：

- **云端部署或绑定公网域名**（如 Vercel / Cloudflare / VPS 上线发布，`W03`）。
- **接入并公开真实第三方游戏数据**（须先完成 `D01` / `D02` 许可与署名审核）。
- **修改核心架构或范围扩张**（如引入数据库、独立后端、登录鉴权系统或 Monorepo）。
- **覆盖历史 ADR 或删改基线原始规划**（应新增递增编号 ADR 注明替代关系）。

## 6. 标准任务交接报告格式

任务完成或阻塞时，必须按以下结构输出报告，且**不得将计划描述为已完成**：

1. **修改文件清单**：列出新增、修改文件及职责摘要。
2. **实现内容与关键决策**：说明变更行为、边界与关联任务 ID / ADR。
3. **实际执行的命令及结果**：仅填写最后一次修改后实测通过的命令与准确数值。
4. **未执行的检查与阻塞项**：如缺少真实手机设备、缺少云平台凭证或待法务/许可确认事项。
5. **风险与下一步建议**：给出可独立验证的后续任务 ID。
