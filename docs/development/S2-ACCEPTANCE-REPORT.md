# V2.0 · 24 项专项任务阶段核验总览（S0–S2）

> 更新日期：2026-12-13  
> 适用范围：天赋树规划器专项与共享基础设施（24 项任务看板）  
> 口径说明：本报告严格区分**已由代码/命令/自动化测试验证**与**需人工/真机/云账号方能最终签字验收**的事项；不将未实测的真机或云端部署标记为已完成。

## 1. 分阶段核验状态汇总

| ID / 任务 | 优先级 | 阶段 | 当前技术实现与验证证据 | 人工/外部闭环门禁 |
|---|---|---|---|---|
| `G01` 文档基线核验 | P0 | S0 | 已同步 24 份基线 Markdown，16 处相对链接全通，已提交 `main`（`ad54ebe`） | 待负责人最终签字确认版本归属 |
| `G02` Agent 协作规范 | P0 | S0 | 已新增 [AGENT-WORKFLOW.md](AGENT-WORKFLOW.md) 并关联 `AGENTS.md` | — |
| `W01` Web 工程初始化 | P0 | S0 | Next.js App Router + React + TS + Tailwind + pnpm 初始化完成且构建通过 | — |
| `W02` CI 与测试基础 | P0 | S0 | ESLint、Prettier、tsc、Vitest、Playwright 与 GitHub Actions CI 已配置并运行 | — |
| `W03` 私有部署验证 | P0 | S0 | 已部署 Vercel 项目 `poe2-wiki`（`9e11e8d`），开启 `All Deployments` Vercel Authentication；代理下未授权返回 `302 → sso-api`（TTFB `0.74s`），授权后 `/passive-tree` 正常渲染，回滚控件可见（[PRIVATE-DEPLOY-VERIFY.md](PRIVATE-DEPLOY-VERIFY.md)） | **本地无代理直连 `*.vercel.app` 超时（HTTP 000）；真机蜂窝网络与自定义域名/备选平台直连实测待补充** |
| `D01` 官方数据调查 | P0 | S0 | 已完成 GGG Docs 与 `poe2-skilltree-export` 调研（无开源 LICENSE） | **待负责人法务/合规签字** |
| `D02` 社区数据许可 | P0 | S0 | 已完成 poe2wiki.net / PoB2 / RePoE / PoE2DB 调研（见 [DATA-LICENSING-AUDIT.md](../architecture/DATA-LICENSING-AUDIT.md)） | **待负责人法务/合规签字** |
| `D03` 图数据规范 | P0 | S0 | 纯 TS + Zod 规范、示例图、`validate:data` 与 12 项单测通过 | — |
| `T01` 渲染技术选型 | P0 | S0 | 1,600 节点压测完成，[ADR-005](../decisions/ADR-005-passive-tree-renderer.md) 选定 Canvas 2D | — |
| `A01` 算法验证 | P0 | S0 | BFS/Dijkstra/MST 2-近似/Dreyfus-Wagner 精确 DP 对比完成（[ADR-006](../decisions/ADR-006-passive-tree-pathfinding.md)） | — |
| `M01` 响应式布局 | P0 | S1 | Playwright 覆盖 360/390/768/1280/1440px 全部无横向溢出 | — |
| `D04` 数据适配层 | P0 | S1 | `src/services/passive-tree-adapter.ts` 统一适配内置/合成/导入数据源 | — |
| `D05` JSON 导入 | P0 | S1 | 支持原始图与导出包导入，精确报告语法及图结构错误码 | — |
| `T02` 图渲染与交互 | P0 | S1 | Canvas 2D 平移、缩放、高亮、节点点击与视口自适应完成 | — |
| `T03` 节点搜索 | P0 | S1 | 按名称/属性/ID 搜索定位及空状态提示完成 | — |
| `T04` 起点与目标选择 | P0 | S1 | 职业起点切换、多目标增删、取消与重置完成 | — |
| `A02` 多目标连接 | P0 | S1 | 连通性、共享节点去重计点与不可达提示完成 | — |
| `A03` 收益权重与预算 | P0 | S1 | 非负属性权重引导、预算统计与超预算告警完成 | — |
| `M02` 触屏交互 | P0 | S2 | Canvas 2D 手势状态机与 Playwright 合成多指捏合/防误触通过（[M02-TOUCH-VERIFY.md](M02-TOUCH-VERIFY.md)） | **待真机物理手机手势实测** |
| `D06` JSON 导出 | P0 | S2 | 导出含图、路线、权重、预算、来源与 AI 摘要，并与 D05 往返一致 | — |
| `A04` 路线比较 | P1 | S2 | `comparePassiveRoutes` 与对比面板（点数/收益差、独有节点、画布预览切换）完成 | — |
| `A05` 性能与边界测试 | P0 | S2 | 固定图、断连、零权环、非法输入与 1,600 节点基准通过（[A05-BENCHMARK-REPORT.md](A05-BENCHMARK-REPORT.md)） | — |
| `G03` 数据维护与发布文档 | P1 | S2 | 已完成 [DATA-MAINTENANCE-AND-RELEASE.md](DATA-MAINTENANCE-AND-RELEASE.md) 与 `pnpm diff:data` CLI | — |
| `G04` 集成验收与发布 | P0 | S2 | 五视口全流程 E2E 验收通过（`tests/e2e/g04-e2e-acceptance.spec.ts`），且私有线上链接 `/passive-tree` 已在授权浏览器中实测通过 | **待真机蜂窝实测与负责人最终签字发布** |

## 2. 仍需人工介入才能关闭的三项外部条件

1. **`W03` 国内直连与真机蜂窝实测**：Vercel 私有部署与未授权拒绝已实测通过，但 `*.vercel.app` 在无代理下直连超时；如需国内手机无代理直连，须绑定自定义域名或改用自有 VPS/Cloudflare 后再测蜂窝延迟及回滚演练。
2. **`M02` 真机物理手机验证**：需在真实手机上通过局域网 `pnpm dev --hostname 0.0.0.0 --port 3000`（或私有预览链接）实测双指缩放与拖动防误触。
3. **`D01` / `D02` 数据许可签字**：如需从示例模式切换至真实 POE2 天赋树数据，须先由负责人审批非商业署名条款并确认导入源。
