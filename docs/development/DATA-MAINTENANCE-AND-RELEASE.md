# 数据维护、版本差异与回滚流程（G03）

> 基线：项目规划 V2.0（2026-12-13）；任务 ID：`G03`（P1）。  
> 关联规范：[DATA-SPEC.md](../architecture/DATA-SPEC.md)、[DATA-LICENSING-AUDIT.md](../architecture/DATA-LICENSING-AUDIT.md)

## 1. 三维版本分离约定（ADR-004）

| 版本维度 | 记录位置 | 含义 |
|---|---|---|
| **Web 应用版本** | `package.json` `version`、`CHANGELOG.md` | 应用代码与功能发布版本（Semver） |
| **游戏数据版本** | `data/manifest.json` 与各数据 `metadata.gameVersion` | 对应的《流放之路 2》游戏补丁版本（示例数据固定标注 `SAMPLE-UNVERIFIED`） |
| **Schema / 修订版本** | `metadata.schemaVersion`、`metadata.dataRevision` | 数据结构主次版本与递增修订号 |

## 2. 数据更新与差异审核流程

1. **许可前置检查**：新增或更新任何真实游戏数据前，必须先核对 [DATA-LICENSING-AUDIT.md](../architecture/DATA-LICENSING-AUDIT.md)，并在 `metadata.sources` 填写来源名称、URL、许可与 `accessedAt`。
2. **更新原始 JSON**：在 `data/passive-tree/` 等目录更新源文件，同步递增 `dataRevision` 与 `updatedAt`，严禁手动编辑 `src/generated/`。
3. **运行结构校验**：
   ```powershell
   pnpm validate:data
   ```
4. **运行版本差异对比（G03 CLI）**：
   ```powershell
   pnpm diff:data <old-graph.json> <new-graph.json>
   ```
   核对输出中的版本变更标记、新增/删除/修改节点数及变更边数。
5. **运行全量测试与构建**：
   ```powershell
   pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e
   ```

## 3. 异常回滚流程

- **本地 / PR 阶段发现错误**：使用 `git checkout -- <file>` 或 `git revert <commit-sha>` 回退数据提交，重新执行 `pnpm validate:data` 与 `pnpm test` 确认恢复。
- **线上部署后发现数据异常**：立即在部署平台回滚至上一个已验证构建（见 [PRIVATE-DEPLOY-VERIFY.md](PRIVATE-DEPLOY-VERIFY.md)），同时在 Git 仓库回退问题数据提交并记录原因与修复 Issue。
