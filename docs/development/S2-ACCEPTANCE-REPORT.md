# V2.0 · 24 项专项任务阶段核验总览（S0–S2）

> 更新日期：2026-12-14（v1.0.0 封版复核）  
> 适用范围：天赋树规划器专项与共享基础设施（24 项任务看板）+ MVP 百科/全局搜索  
> 口径说明：本报告严格区分**已由代码/命令/自动化测试验证**与**需人工/真机/云账号方能最终签字验收**的事项；不将未实测的真机蜂窝网络单独标为已完成。

## 1. 分阶段核验状态汇总

| ID / 任务 | 优先级 | 阶段 | 当前技术实现与验证证据 | 人工/外部闭环门禁 |
|---|---|---|---|---|
| `G01` 文档基线核验 | P0 | S0 | 已同步 24 份基线 Markdown，16 处相对链接全通，已提交 `main`（`ad54ebe`） | 待负责人最终签字确认版本归属 |
| `G02` Agent 协作规范 | P0 | S0 | 已新增 [AGENT-WORKFLOW.md](AGENT-WORKFLOW.md) 并关联 `AGENTS.md` | — |
| `W01` Web 工程初始化 | P0 | S0 | Next.js App Router + React + TS + Tailwind + pnpm 初始化完成且构建通过 | — |
| `W02` CI 与测试基础 | P0 | S0 | ESLint、Prettier、tsc、Vitest、Playwright 与 GitHub Actions CI 已配置并运行 | — |
| `W03` 私有部署验证 | P0 | S0 | 已部署 Vercel 项目 `poe2-wiki`，并按需求切换为 `Standard Protection`（仅生产公开、预览保持登录保护）；免登录实测 `https://poe2-wiki-six.vercel.app/passive-tree` 与 `/api/passive-tree/official` 返回 HTTP `200`（[PRIVATE-DEPLOY-VERIFY.md](PRIVATE-DEPLOY-VERIFY.md)） | **本地无代理直连 `*.vercel.app` 超时；国内真机蜂窝网络与自定义域名实测待补充** |
| `D01` 官方数据调查 | P0 | S0 | 已获项目负责人批准非商业接入官方 `grindinggear/poe2-skilltree-export`（`1.0.0`，commit `73854d1d`），4,481 节点主树与 26 门升华分支（506 节点）均附 GGG 非商业署名与声明 | — |
| `D02` 社区数据许可 | P0 | S0 | 已完成社区许可审查并确立官方非商业优先原则（见 [DATA-LICENSING-AUDIT.md](../architecture/DATA-LICENSING-AUDIT.md)），当前公开词条与图数据仅基于官方 `1.0.0` 导出 | — |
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
| `A05` 性能与边界测试 | P0 | S2 | 固定图、断连、零权环、非法输入、1,600 节点合成图及 **4,481 节点官方实景树（平均寻路 `8.172ms`）** 通过（[A05-BENCHMARK-REPORT.md](A05-BENCHMARK-REPORT.md)） | — |
| `G03` 数据维护与发布文档 | P1 | S2 | 已完成 [DATA-MAINTENANCE-AND-RELEASE.md](DATA-MAINTENANCE-AND-RELEASE.md) 与 `pnpm diff:data` CLI | — |
| `G04` 集成验收与发布 | P0 | S2 | 五视口全流程 E2E 验收通过，`v1.0.0` Web MVP（10 篇百科词条、全局双语检索高亮、4,481 节点主树 + 26 升华规划器、`robots.txt`/`sitemap.xml`）已完成封版与线上公开 | **待真机物理手机手势与自定义域名蜂窝直连实测** |

## 2. 仍需人工介入的外部增强项

1. **自定义域名与国内蜂窝直连实测**：当前生产环境通过 `https://poe2-wiki-six.vercel.app` 免登录访问正常，但无代理直连 `*.vercel.app` 受链路限制；如需国内免代理直连，绑定自定义域名后即可补测移动蜂窝延迟。
2. **`M02` 真机物理手机手势实测**：自动化多指捏合与防误触已验证，仍建议在物理手机上确认长距离缩放手感。
