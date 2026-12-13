---
id: recoup-and-leech
title: 生命恢复、偷取与受击回馈
englishTitle: Regeneration, Leech & Recoup
aliases:
  - 受击回馈
  - 偷取
  - 吸血
  - 瓦尔冥约
  - Recoup
  - Leech
  - Vaal Pact
summary: 解析 PoE2 1.0.0 官方主天赋树中的三大续航机制（Regeneration / Leech / Recoup，共 265 节点），涵盖瞬间或高速偷取基石 Vaal Pact 与元素/物理受击回馈体系。
category: defences
tags:
  - 受击回馈
  - 偷取
  - 生命回复
  - Recoup
  - Leech
relatedIds:
  - energy-shield
  - spirit-and-mana
  - armour-and-evasion
relatedNodeIds:
  - "33369"
  - "52"
  - "1603"
  - "4091"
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

## 三大续航路径（PoE2 1.0.0）

在 PoE2 `1.0.0` 官方主天赋树导出数据中，共有 **265 个天赋节点**涉及再生（`Regeneration`）、偷取（`Leech`）或受击回馈（`Recoup`）。相比单一堆叠秒回，官方天赋树鼓励根据防御载体（生命 / 魔力 / 能量护盾）组合不同回馈渠道。

## 代表性基石与核心天赋

| 节点名称                      | 类型     | 节点 ID | 官方原始效果                                                                                                               |
| ----------------------------- | -------- | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Vaal Pact（瓦尔冥约）**     | 基石天赋 | `33369` | `50% more amount of Life Leeched`；`Leech Life 67% less quickly`；无法通过非偷取手段恢复生命；满未保留生命时不移除偷取效果 |
| **Zealot's Oath（狂热誓言）** | 基石天赋 | `52`    | 溢出的生命再生回复量转化为能量护盾；能量护盾无法自动充能                                                                   |
| **Scarred Faith**             | 基石天赋 | `49547` | 按怪物强度将物理减伤百分比回馈为能量护盾；禁用护盾充能与再生且护盾恢复上限不超过护甲值                                     |
| **Storm Driven**              | 核心天赋 | `1603`  | `15% of Elemental Damage taken Recouped as Energy Shield`                                                                  |
| **Left Ventricle**            | 核心天赋 | `4091`  | `20% increased speed of Recoup Effects`（提高受击回馈生效速率）                                                            |
| **Adverse Growth**            | 核心天赋 | `4295`  | `20% reduced Life Regeneration rate`；`20% of Damage taken Recouped as Mana`                                               |

## 构筑要点

1. **Vaal Pact 在 PoE2 中的新机制**：与传统印象不同，`Vaal Pact`（`33369`）在 PoE2 `1.0.0` 提供 `50% more amount of Life Leeched` 且满血时不移除偷取实例，但偷取速率降低 `67%`，并禁止偷取之外的生命恢复方式。
2. **受击回馈加速**：`Left Ventricle`（`4091`）专门加速 Recoup 效果结算周期，配合 `Storm Driven`（`1603`）或 `Adverse Growth`（`4295`）可在高强度受击下平滑补充护盾或魔力池。
