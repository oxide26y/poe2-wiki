# A05 性能与边界测试报告

> 测试日期：2026-12-13  
> 任务 ID：`A05`（P0 · 性能与边界测试）  
> 校验命令：`pnpm test`（Vitest）与 `pnpm bench:a05`

## 1. 边界与异常场景覆盖（Vitest `passive-tree-a05-stress.test.ts`）

| 场景类别 | 验证内容 | 实测结论 |
|---|---|---|
| **固定参考图** | 10 节点示例图多目标与属性权重规划（`sample_attr_a: 1.5`） | `reachable=true`，`points=3`，`score=52.5`，耗时 `0.875 ms` |
| **零权重循环图** | 含 `s ↔ z1 ↔ z2 ↔ s` 零权环与重复目标输入去重 | 正常终止无死循环，`reachable=true`，`points=1`，`baseWeight=1` |
| **断连与不可达** | 含孤立节点 `iso` 与不存在起点 | 返回 `reachable=false`，准确报告 `unreachableTargets=["iso"]` |
| **非法参数拦截** | 负预算、小数预算（`1.5`）、`NaN`、`Infinity`、负属性权重 | 全部显式抛出校验异常，不返回错误规划结果 |
| **导出往返一致（D06→D05）** | `createPassiveTreeExportBundle` 序列化后经 `parseAndImportPassiveTreeJson` 重导入并重算 | 还原的 `planConfig`、选中节点集合、点数与收益分完全一致 |

## 2. 代表性规模基准（1,600 节点 / 2,489 边合成图，`pnpm bench:a05`）

| 基准项 | 规模与配置 | 实测结果 | 实测耗时 |
|---|---|---|---:|
| 3 目标加权路径规划 | `bench_stat: 1.5`，预算 `80` | `points=70`，`overBudget=false` | `3.495 ms` |
| 5 目标加权路径规划 | `bench_stat: 1.5`，预算 `90` | `points=82`，`overBudget=false` | `5.102 ms` |
| 8 目标加权路径规划 | `bench_stat: 1.5`，预算 `100` | `points=102`，`overBudget=true`（超 `2` 点） | `5.353 ms` |
| 节点关键词检索 | `searchPassiveNodes(graph, "基石", 25)` | `hits=4` | `1.458 ms` |
| 双方案比较（A04） | `comparePassiveRoutes`（5 目标基线 vs 加权） | `shared=44`，`pointsDelta=1` | `0.215 ms` |
| 导出包序列化 + 重导入 | `1,600` 节点全图含路径与 AI 摘要 | `bytes=558694`（约 545.6 KB） | `28.408 ms` |

## 3. 官方 PoE2 1.0.0 实景规模基准（4,481 节点 / 5,181 边，`pnpm bench:a05`）

| 基准项 | 规模与配置 | 实测结果 | 实测耗时 |
|---|---|---|---:|
| 邻接索引构建 | `data/passive-tree/poe2-1.0.0.json` 全图 | `nodes=4481`，`edges=5181` | `4.012 ms` |
| 中英文双语检索 | `"狂热誓言"` / `"Zealot's Oath"` 平均检索 | `hitsCn=1`，`hitsEn=1` | `9.958 ms` |
| 3 目标多点连通规划 | `47175`（Warrior）→ `52 / 4 / 14540`（5 轮均值） | `reachable=true`，`points=45` | `8.172 ms` |
