---
id: shock
title: 感电
englishTitle: Shock
aliases:
  - 触电
  - Lightning Ailment
summary: 感电（Shock）是 PoE2 1.0.0 闪电系核心元素异常状态；官方主天赋树中共有 72 个 Shock 相关节点，涵盖感电几率（Shock Chance）、消耗感电再施加与元素免疫切换等机制。
category: ailments
tags:
  - 感电
  - 闪电
  - 异常状态
  - Shock
relatedIds:
  - freeze
  - passive-skill-tree
relatedNodeIds:
  - "4"
  - "5703"
  - "8273"
  - "5332"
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

## 天赋树机制概览

在 PoE2 `1.0.0` 官方主天赋树数据中，共有 **72 个节点**围绕 `Shock` 展开。除了基础的概率与持续时间加成外，PoE2 天赋树还专门提供了对感电后触发增益及“消耗感电（Consuming a Shock）”技能循环的支持。

## 代表性节点与效果（PoE2 1.0.0）

| 节点名称                    | 类型     | 节点 ID | 官方原始效果                                                                     |
| --------------------------- | -------- | ------- | -------------------------------------------------------------------------------- |
| **Shock Chance**            | 小型天赋 | `4`     | `15% increased chance to Shock`                                                  |
| **Echoing Thunder**         | 核心天赋 | `5703`  | `30% increased Elemental Damage if you've Shocked an Enemy Recently`             |
| **Endless Circuit**         | 核心天赋 | `8273`  | `25% chance on Consuming a Shock on an Enemy to reapply it`                      |
| **Crystallised Immunities** | 核心天赋 | `5332`  | 按插槽内辅助宝石最多颜色获得对应元素异常免疫（红：Ignite、绿：Shock、蓝：Chill） |

## 构筑要点

1. **感电触发与循环**：若核心技能或辅助组合会主动消耗敌人身上的感电状态，`Endless Circuit`（`8273`）有 `25%` 几率在消耗感电时自动重新施加。
2. **近期触发收益**：`Echoing Thunder`（`5703`）鼓励高频维持感电触发，以稳定获取 `30%` 元素伤害加成。
