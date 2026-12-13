---
id: spirit-and-mana
title: 精魂（Spirit）与魔力机制
englishTitle: Spirit & Mana
aliases:
  - 精魂
  - 魔力
  - 先祖契约
  - Spirit
  - Mana
summary: PoE2 1.0.0 将光环、图腾等持续保留消耗迁移至独立资源精魂（Spirit），并与魔力再生、阈值转化共同构成 251 个官方主天赋树相关节点。
category: mechanics
tags:
  - 精魂
  - 魔力
  - 保留
  - Spirit
  - Mana
relatedIds:
  - energy-shield
  - recoup-and-leech
  - passive-skill-tree
relatedNodeIds:
  - "45202"
  - "14793"
  - "16498"
  - "94"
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

## 精魂与魔力的职责分离（PoE2 1.0.0）

在《流放之路 2》`1.0.0` 官方主天赋树中，共有 **251 个天赋节点**直接涉及 `Spirit` 或 `Mana` 词缀。其中精魂（`Spirit`）主要用于图腾、持续效果或特殊防御资源的保留，而魔力（`Mana`）则聚焦技能施放消耗与再生效率（最常见的小型词缀为 `#% increased Mana Regeneration Rate`）。

## 代表性基石与核心节点

| 节点名称                       | 类型     | 节点 ID | 官方原始效果                                                                                               |
| ------------------------------ | -------- | ------- | ---------------------------------------------------------------------------------------------------------- |
| **Ancestral Bond（先祖契约）** | 基石天赋 | `45202` | `Your Totem Limit is doubled`；`No Charge requirement for placing Totems`；`Totems reserve 75 Spirit each` |
| **Embrace the Night**          | 基石天赋 | `14793` | `You have no Spirit`；改为以基础 `100` 点（每级 `+10`）的 `Nightguard` 承担受击损耗并保留 `5` 秒           |
| **Indomitable Will**           | 基石天赋 | `16498` | 将原本按最大能量护盾百分比计入晕眩/异常阈值的效果改为按最大魔力百分比计算                                  |
| **Trarthan Ingenuity**         | 基石天赋 | `33420` | 允许使用任意主手军用武器施放手雷技能，但手雷技能需要消耗 `10` 点魔力药剂充能                               |
| **Efficient Killing**          | 核心天赋 | `94`    | `15% increased Mana Regeneration Rate`；击杀时回复 `2%` 最大魔力                                           |
| **Urgent Call**                | 核心天赋 | `1169`  | 使用战吼时回复 `2%` 最大生命与魔力，`24%` 战吼速度，`18%` 战吼冷却回复                                     |

## 构筑要点

1. **图腾流派的精魂预算**：点出 `Ancestral Bond`（`45202`）可将图腾上限翻倍，但每个图腾都会保留 `75` 点精魂，需要提前在装备与天赋上预留充足的精魂上限。
2. **舍弃精魂的另类防御**：`Embrace the Night`（`14793`）会彻底移除自身精魂（`You have no Spirit`），换取 `Nightguard` 承伤缓冲机制，与常规光环/图腾保留完全互斥。
