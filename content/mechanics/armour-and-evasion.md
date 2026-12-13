---
id: armour-and-evasion
title: 护甲、闪避与格挡防御
englishTitle: Armour, Evasion & Block
aliases:
  - 护甲
  - 闪避
  - 格挡
  - 偏斜
  - Armour
  - Evasion
  - Block
summary: 汇总 PoE2 1.0.0 官方主天赋树中的实体防御矩阵：护甲（294 节点）、闪避（234 节点）、格挡（64 节点）与偏斜（Deflection），以及 Iron Reflexes 等核心转型基石。
category: defences
tags:
  - 护甲
  - 闪避
  - 格挡
  - 防御
  - Armour
  - Evasion
relatedIds:
  - energy-shield
  - stun
  - passive-skill-tree
relatedNodeIds:
  - "28492"
  - "372"
  - "1861"
  - "6133"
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

## 天赋树分布概览（PoE2 1.0.0）

根据官方主天赋树导出统计，物理与复合防御体系占据重要篇幅：

- **护甲（Armour）**：**294 个节点**
- **闪避（Evasion / Evasion Rating）**：**234 个节点**，且存在大量将闪避转化为 **Deflection Rating（偏斜值）** 的小型节点（`Gain Deflection Rating equal to #% of Evasion Rating`）
- **格挡（Block）**：**64 个节点**

## 核心基石与大点实测数据

| 节点名称                      | 类型     | 节点 ID | 官方原始效果                                                                                                                 |
| ----------------------------- | -------- | ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Iron Reflexes（钢铁反射）** | 基石天赋 | `28492` | `Converts all Evasion Rating to Armour`                                                                                      |
| **Scarred Faith**             | 基石天赋 | `49547` | 按怪物强度获得物理减伤转护盾回馈，护盾无法充能/再生，且护盾恢复上限不超过护甲                                                |
| **Heatproof**                 | 核心天赋 | `372`   | `10% increased Armour`；`+30% of Armour also applies to Fire Damage`；`30% reduced Magnitude of Ignite on you`               |
| **Knight of Tarcus**          | 核心天赋 | `1861`  | `+20% of Armour also applies to Elemental Damage`；`30% increased Presence Area of Effect`；`15% increased Glory generation` |
| **Core of the Guardian**      | 核心天赋 | `6133`  | `20% reduced maximum Energy Shield`；`30% increased Block chance`                                                            |
| **Mighty Tower**              | 核心天赋 | `10500` | `3% increased Damage with Shield Skills per 2% Chance to Block Attack Damage`                                                |

## 机制特色

1. **护甲对抗元素伤害**：与传统物理专属不同，PoE2 1.0.0 中的 `Heatproof`（`372`）与 `Knight of Tarcus`（`1861`）明确允许护甲按比例参与火焰或全元素伤害减免。
2. **复合转型路径**：通过 `Iron Reflexes`（`28492`）可将所有闪避值合并至护甲；或通过 `Core of the Guardian`（`6133`）与 `Mighty Tower`（`10500`）将格挡几率同时转化为盾牌技能伤害收益。
