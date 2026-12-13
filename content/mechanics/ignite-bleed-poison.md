---
id: ignite-bleed-poison
title: 点燃、流血与中毒异常
englishTitle: Ignite, Bleeding & Poison
aliases:
  - 点燃
  - 流血
  - 中毒
  - 异灵之体
  - Ignite
  - Bleeding
  - Poison
  - CI
summary: 汇总 PoE2 1.0.0 官方主天赋树中的持续伤害异常（Ignite / Bleeding / Poison，共 197 节点），涵盖加剧流血基石 Crimson Assault、混沌转化点燃 Blackflame Covenant 与免疫出血的 Chaos Inoculation。
category: ailments
tags:
  - 点燃
  - 流血
  - 中毒
  - 异常状态
  - Ignite
  - Poison
relatedIds:
  - freeze
  - shock
  - armour-and-evasion
relatedNodeIds:
  - "9085"
  - "42680"
  - "56349"
  - "2843"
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

## 官方主天赋树分布（PoE2 1.0.0）

在 PoE2 `1.0.0` 官方主天赋树中，共有 **197 个节点**直接包含 `Ignite`、`Bleeding` 或 `Poison` 词缀，覆盖异常伤害强度（`Magnitude`）、持续时间、传播以及防御端免疫。

## 关键基石与核心天赋核对

| 节点名称                               | 类型     | 节点 ID | 官方原始效果                                                                                                |
| -------------------------------------- | -------- | ------- | ----------------------------------------------------------------------------------------------------------- |
| **Crimson Assault**                    | 基石天赋 | `9085`  | `Bleeding you inflict is Aggravated`；基础流血持续时间 `1` 秒；`50% more Magnitude of Bleeding you inflict` |
| **Blackflame Covenant**                | 基石天赋 | `42680` | 火焰法术将 `100%` 火焰伤害转化为混沌伤害，并改以混沌伤害施加原本造成混沌持续伤害的 Ignite                   |
| **Chaos Inoculation（异灵之体 / CI）** | 基石天赋 | `56349` | `Maximum Life is 1`；`Immune to Chaos Damage and Bleeding`                                                  |
| **Toxic Sludge**                       | 核心天赋 | `261`   | 对处于减速状态的敌人施加的中毒持续时间延长 `40%`                                                            |
| **Toxic Tolerance**                    | 核心天赋 | `2134`  | `Immune to Poison`                                                                                          |
| **Tolerant Equipment**                 | 核心天赋 | `2843`  | `15% increased Armour and Evasion Rating`；头盔护甲高于闪避时免疫流血，闪避高于护甲时免疫中毒               |

## 攻防机制特征

1. **流血爆发节奏**：`Crimson Assault`（`9085`）将所有施加的流血直接视为“加剧（Aggravated）”并赋予 `50% more Magnitude`，同时将基础持续时间缩短为 `1` 秒，要求更高的施加频率。
2. **CI 双重免疫**：`Chaos Inoculation`（`56349`）在将最大生命固定为 `1` 的同时，在 PoE2 `1.0.0` 中同时提供**免疫混沌伤害与免疫流血**，对纯能量护盾流派防护提升显著。
