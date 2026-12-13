---
id: stun
title: 眩晕与晕眩阈值
englishTitle: Stun
aliases:
  - 晕眩
  - Heavy Stun
  - Light Stun
summary: 在 PoE2 1.0.0 官方天赋树中共有 193 个节点涉及 Stun 词缀，明确区分轻度眩晕（Light Stun）、重度眩晕积蓄（Heavy Stun buildup）以及晕眩阈值（Stun Threshold）的攻防计算。
category: mechanics
tags:
  - 眩晕
  - 控制
  - 阈值
  - Stun
relatedIds:
  - energy-shield
  - freeze
  - armour-and-evasion
relatedNodeIds:
  - "14540"
  - "16498"
  - "934"
  - "1352"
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

## PoE2 1.0.0 眩晕分层机制

PoE2 `1.0.0` 官方主天赋树共包含 **193 个 `Stun` 相关节点**，从中可以看到游戏将眩晕显式区分为**轻度眩晕（Light Stun）**与**重度眩晕（Heavy Stun）**两类，并通过攻击端的 `Stun Buildup` 与防御端的 `Stun Threshold` 共同决定触发频率。

## 核心节点与词缀核对

| 节点名称                          | 类型     | 节点 ID | 官方原始效果                                                                                                                               |
| --------------------------------- | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Unwavering Stance（坚定不移）** | 基石天赋 | `14540` | `Cannot be Light Stunned`；`Hits taken while Sprinting only cause 35% Heavy Stun buildup`；`Movement Speed bonus from Sprinting is halved` |
| **Indomitable Will**              | 基石天赋 | `16498` | 将原本把能量护盾百分比计入 Stun/Ailment Threshold 的词缀改为计入最大魔力百分比                                                             |
| **Natural Immunity**              | 核心天赋 | `934`   | `+2 to Stun Threshold per Strength`；`+2 to Ailment Threshold per Dexterity`                                                               |
| **Unbending**                     | 核心天赋 | `1352`  | `3% increased maximum Life`；`10% increased Stun Threshold for each time you've been Hit by an Enemy Recently, up to 100%`                 |

## 攻防联动说明

1. **冲刺与免控权衡**：`Unwavering Stance`（`14540`）直接免疫轻度眩晕并将冲刺受击的重度眩晕积蓄压低至 `35%`，代价是冲刺移速加成减半。
2. **属性转阈值**：`Natural Immunity`（`934`）使每点力量额外提供 `+2` 晕眩阈值、每点敏捷提供 `+2` 异常阈值；叠加被连续击中时，`Unbending`（`1352`）最高可提供 `100%` 晕眩阈值加成。
