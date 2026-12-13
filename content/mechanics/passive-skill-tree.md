---
id: passive-skill-tree
title: 天赋树结构与职业起点
englishTitle: Passive Skill Tree
aliases:
  - 天赋树
  - 职业起点
  - Passive Tree
  - Anoint
summary: 解析 PoE2 1.0.0 官方主天赋树图结构：4,481 个主树节点、5,181 条连线、12 个职业共用 6 处起点位置，以及涂油专属节点（anoint-only）的图连通特性。
category: passive-tree
tags:
  - 天赋树
  - 职业起点
  - 图结构
  - Passive Tree
relatedIds:
  - energy-shield
  - armour-and-evasion
  - shock
  - freeze
relatedNodeIds:
  - "47175"
  - "52"
  - "344"
  - "44683"
gameVersion: "1.0.0"
status: published
updatedAt: "2026-12-14"
lastVerifiedAt: "2026-12-14"
sources:
  - name: Grinding Gear Games Official PoE2 Skill Tree Export (1.0.0)
    url: https://github.com/grindinggear/poe2-skilltree-export
    license: Grinding Gear Games Official Export (Non-Commercial Reference)
    attribution: Path of Exile 2 official passive skill tree export by Grinding Gear Games (commit 73854d1d3484e99dac5a4f82f3b6e0ab9ee45c18).
    accessedAt: "2026-12-14"
---

## 官方主天赋树图规模（PoE2 1.0.0）

本站 [天赋树规划器](/passive-tree) 直接导入了 `grindinggear/poe2-skilltree-export` 的 `1.0.0` 官方导出（过滤升华分支与专精占位节点后）：

- **主天赋节点总数**：`4,481` 个（含职业起点、小型天赋 `small`、核心天赋 `notable`、基石天赋 `keystone` 与珠宝插槽 `jewel_socket`，例如珠宝槽 `344`）。
- **无向边总数**：`5,181` 条（由原始 `out` / `in` 邻接列表去重构建）。
- **离线/孤立节点**：主树中包含 `23` 个标记为 `isBlighted`（涂油专属 `anoint-only`）的离线核心节点；它们不通过常规边与职业起点连通，因此在路径规划中被显式标识为不可达目标。

## 12 职业与 6 处起点拓扑

在官方导出数据中，12 个职业索引映射至天赋树中心环上的 **6 处共享起点节点**：

| 起点节点 ID | 原始起点标识 | 对应职业组          |
| ----------- | ------------ | ------------------- |
| `47175`     | `MARAUDER`   | Warrior / Marauder  |
| `54447`     | `WITCH`      | Witch / Sorceress   |
| `50459`     | `RANGER`     | Ranger / Huntress   |
| `50986`     | `DUELIST`    | Mercenary / Duelist |
| `44683`     | `SIX`        | Monk / Shadow       |
| `61525`     | `TEMPLAR`    | Druid / Templar     |

## 与词条联动的寻路规划

每篇机制词条底部的「关联天赋节点」均支持一键跳转至 `/passive-tree?node=<ID>`，自动在 Canvas 2D 画布上定位该节点并用于多目标最短路 / Steiner 近似加点规划。
