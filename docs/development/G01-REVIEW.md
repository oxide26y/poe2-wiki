# G01 文档基线核验报告

> 核验日期：2026-12-13  
> 任务 ID：`G01`（P0 · 文档基线核验）  
> 目标工作区：`E:\Workspace\Projects\Poe2Wiki`

## 1. 基线文档清单（共 24 份 Markdown）

### 1.1 原基线压缩包（`poe2-wiki-docs-v2.0.zip`，22 份）
1. `AGENTS.md`
2. `CHANGELOG.md`
3. `README.md`
4. `docs/README.md`
5. `docs/architecture/DATA-FLOW.md`
6. `docs/architecture/DATA-SPEC.md`
7. `docs/architecture/DIRECTORY.md`
8. `docs/architecture/OVERVIEW.md`
9. `docs/decisions/ADR-001-web-first.md`
10. `docs/decisions/ADR-002-content-storage.md`
11. `docs/decisions/ADR-003-search-engine.md`
12. `docs/decisions/ADR-004-data-versioning.md`
13. `docs/decisions/README.md`
14. `docs/development/DEVELOPMENT.md`
15. `docs/development/RELEASE.md`
16. `docs/development/TESTING.md`
17. `docs/product/MVP.md`
18. `docs/product/PERSONAS.md`
19. `docs/product/PRODUCT.md`
20. `docs/product/ROADMAP.md`
21. `docs/reference/poe2-wiki-plan-v2.0.md`
22. `docs/requirements/README.md`

### 1.2 G01 补充文档（2 份）
23. `docs/requirements/passive-tree/PRD.md`（天赋树规划器专项 PRD 草案）
24. `docs/development/G01-REVIEW.md`（本核验报告）

## 2. 自动化核验结果

- **Markdown 文件总数**：`24` 份（22 份原始基线 + 2 份补充文档，根目录无多余套壳目录）。
- **相对链接核验**：扫描全部 Markdown 文档中的相对链接共 `16` 处，目标文件存在性校验全部通过（`0` 失效链接）。
- **规划文档一致性校验**：对比 `docs/reference/poe2-wiki-plan-v2.0.md` 与 Google Drive 独立文件 `poe2-wiki-plan-v2.0.md`（去除首尾空白并统一换行符后），内容完全一致（`PLAN_EXACT_MATCH=true`）。

## 3. 本地开发环境核验

- **Node.js**：`v26.13.0`
- **pnpm**：`12.29.0`
- **Git**：`2.52.0.windows.1`（已配置 `user.name` 与 `user.email`）
- **npm registry**：`https://registry.npmjs.org/`

## 4. `poe2-wiki-development-handbook-v2.0.pdf` 核心要点摘录

- **第一部分（1–18 章）**：确立 V2.0 Web First + Mobile First 技术基线（Next.js App Router + React + TypeScript + Tailwind CSS + shadcn/ui + Markdown/JSON/Zod + MiniSearch + Vitest + Playwright + pnpm），明确 MVP 暂不引入数据库、独立后端、登录系统与 Monorepo。
- **第二部分（Codex Cloud 实施指南）**：规范 GitHub 仓库结构（`AGENTS.md` 置于根目录）、分支 PR 审核合并流程，以及 Vercel 预览部署与真机验收建议。
- **第三部分（v0.1.0 首次开发任务与验收门禁）**：明确要求保留原有文档、配置 ESLint/Prettier/Vitest/Playwright 与 GitHub Actions、实现移动优先深色主题与占位路由、严禁编造游戏数据且不直接合并 `main`。

## 5. 待负责人确认事项

1. 专项天赋树规划器（24 项）与 Wiki 原始 MVP（`v0.1.0`–`v1.0.0`）的交付顺序与版本号归属。
2. 验收桌面视口是否同时涵盖 `1280px`（`MVP.md` / `TESTING.md`）与 `1440px`（进度看板）。
3. `D01` / `D02` 官方与社区数据许可结论，以及 `W03` 私有部署与鉴权平台选型（下一步由对应任务验证）。
