---
id: freeze
title: 冻结
englishTitle: Freeze
aliases:
  - 冰冻
  - Frozen
summary: 冻结（Freeze）是 PoE2 1.0.0 中与冰霜异常与控制紧密相关的核心状态；官方主天赋树共收录 71 个 Freeze 相关节点，围绕积蓄效率（Freeze Buildup）、阈值（Freeze Threshold）与对冻结目标增伤展开。
category: ailments
tags:
  - 冻结
  - 冰霜
  - 异常状态
  - Freeze
relatedIds:
  - shock
  - stun
  - energy-shield
relatedNodeIds:
  - "2863"
  - "4031"
  - "4627"
  - "4959"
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

在 PoE2 `1.0.0` 官方主天赋树中，共有 **71 个天赋节点**直接包含 `Freeze` 或 `Frozen` 词缀。相比单纯堆叠单次冰霜伤害，天赋树提供了两条主要维度：对敌人施加冻结的**积蓄速度（Freeze Buildup）**，以及自身抵抗冻结的**冻结阈值（Freeze Threshold）**。

## 核心天赋实测词缀（PoE2 1.0.0）

| 节点名称             | 节点 ID | 官方原始效果                                                                                                                         |
| -------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Perpetual Freeze** | `2863`  | `20% increased Freeze Buildup`；`15% increased Chill and Freeze Duration on Enemies`；`15% increased Magnitude of Chill you inflict` |
| **Icebreaker**       | `4031`  | `Add 50% of maximum Energy Shield to your Freeze Threshold`                                                                          |
| **Climate Change**   | `4627`  | `Gain 25% of Cold Damage as Extra Fire Damage against Frozen targets`；`20% increased Freeze Buildup`                                |
| **Heavy Frost**      | `4959`  | `20% increased Freeze Buildup`；`Hits ignore non-negative Elemental Resistances of Frozen Enemies`                                   |

## 构筑联动

1. **输出放大窗口**：`Heavy Frost`（`4959`）使击中无视冻结敌人非负的元素抗性；`Climate Change`（`4627`）则将对冻结目标造成的冰霜伤害按 `25%` 转化为额外火焰伤害。
2. **防御端阈值补充**：对于以能量护盾为主防御的流派，`Icebreaker`（`4031`）可把最大能量护盾的 `50%` 计入自身的冻结阈值，降低被敌人控制的风险。
