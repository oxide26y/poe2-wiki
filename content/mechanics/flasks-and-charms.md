---
id: flasks-and-charms
title: 药剂与护符机制
englishTitle: Flasks & Charms
aliases:
  - 药剂
  - 护符
  - Charm
  - Flask
summary: PoE2 1.0.0 将传统功能药剂拆分为独立护符（Charm）槽位，并在官方主天赋树中配置了 153 个药剂节点与 27 个护符节点，包含 Oasis、Trarthan Ingenuity 与护符空槽增幅等核心构筑机制。
category: defences
tags:
  - 药剂
  - 护符
  - 回复
  - Flask
  - Charm
relatedIds:
  - energy-shield
  - recoup-and-leech
  - spirit-and-mana
relatedNodeIds:
  - "25100"
  - "33255"
  - "33404"
  - "33420"
  - "33099"
  - "39568"
  - "46692"
  - "31364"
  - "2021"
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

## 核心定位与机制拆分

在《流放之路 2》（PoE2 `1.0.0`）中，玩家保留生命药剂与魔力药剂用于即时资源回复，而解控、抗性/状态触发等防御功能则迁移至**护符（Charm）**系统。官方主天赋树共收录 **153 个药剂（Flask）相关节点** 与 **27 个护符（Charm）相关节点**。

## 关键交互与取舍策略

1. **放弃护符换取药剂总增**：基石 **Oasis（绿洲）** 禁止使用护符，换取 `30% more Recovery from Flasks` 的独立放大。
2. **护符槽位扩展 vs 空槽增幅**：**Hunter's Talisman** 直接提供 `+1 Charm Slot`，而 **Magnum Opus** 则按**每一个空余护符槽**为作用于自身的护符提供 `100% increased Effect`。
3. **跨资源消耗与充能**：部分技能与基石允许将魔力药剂充能转为手雷消耗（**Trarthan Ingenuity**）或将魔力药剂回复同步作用于生命（**Wellspring**）。

## 代表性基石与核心节点

以下词缀文本严格核对自 PoE2 `1.0.0` 官方天赋树导出数据：

| 节点名称               | 类型     | 节点 ID | 官方原始效果                                                                                                                      |
| ---------------------- | -------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Oasis**              | 基石天赋 | `25100` | `Cannot use Charms`；`30% more Recovery from Flasks`                                                                              |
| **Emergency Aid**      | 基石天赋 | `33255` | `Your Companions use your Life Flasks when reaching Low Life`                                                                     |
| **Eternal Youth**      | 基石天赋 | `33404` | `Life Recharges instead of Energy Shield`；`50% less Life Recovery from Flasks`                                                   |
| **Trarthan Ingenuity** | 基石天赋 | `33420` | `You can use Grenade Skills with any Main Hand Martial Weapon`；`Grenade Skills require consuming 10 Mana Flask charges`          |
| **Hunter's Talisman**  | 核心天赋 | `33099` | `+1 Charm Slot`                                                                                                                   |
| **Magnum Opus**        | 核心天赋 | `39568` | `Charms applied to you have 100% increased Effect per empty Charm slot`                                                           |
| **Efficient Alchemy**  | 核心天赋 | `46692` | `20% increased Flask and Charm Charges gained`；`60% increased Life and Mana Recovery from Flasks while you have an active Charm` |
| **Primal Protection**  | 核心天赋 | `31364` | `40% increased Charm Effect Duration`；`40% increased Charm Charges gained`                                                       |
| **Wellspring**         | 核心天赋 | `2021`  | `40% increased Mana Recovery from Flasks`；`30% of Mana Recovery from Flasks also applies to Life`                                |

## 规划提示

- 在高持续压力场景下，可通过 [天赋树规划器](/passive-tree) 结合 **Efficient Alchemy**（`46692`）与 **Primal Protection**（`31364`）维持护符常驻激活，从而稳定吃到药剂回复放大收益。
