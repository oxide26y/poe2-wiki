---
id: critical-and-accuracy
title: 暴击与命中率机制
englishTitle: Critical Hits & Accuracy
aliases:
  - 暴击
  - 命中
  - 必中
  - Crit
  - Critical
  - Accuracy
summary: 在 PoE2 1.0.0 官方主天赋树中共有 255 个节点涉及暴击（Critical）或命中（Accuracy），涵盖无视暴击换取双倍命中的 Resolute Technique、破甲增伤联动及近距投射物暴伤加成。
category: mechanics
tags:
  - 暴击
  - 命中
  - 破甲
  - Critical
  - Accuracy
relatedIds:
  - armour-and-evasion
  - stun
  - passive-skill-tree
relatedNodeIds:
  - "44017"
  - "55048"
  - "2511"
  - "4709"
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

根据官方主天赋树导出数据统计，共有 **255 个天赋节点**直接包含 `Critical` 或 `Accuracy` 相关词缀，围绕攻击命中稳定性、暴击伤害加成（`Critical Damage Bonus`）与距离/破甲联动展开。

## 代表性基石与核心天赋

| 节点名称                       | 类型     | 节点 ID | 官方原始效果                                                                                          |
| ------------------------------ | -------- | ------- | ----------------------------------------------------------------------------------------------------- |
| **Resolute Technique（必中）** | 基石天赋 | `44017` | `Accuracy Rating is Doubled`；`Never deal Critical Hits`                                              |
| **Pain Attunement**            | 基石天赋 | `55048` | 低血受击后 `8` 秒内造成 `20% more Damage`，同时自身受到攻击带有 `50% more Critical Damage Bonus`      |
| **Hollow Palm Technique**      | 基石天赋 | `64601` | 双手空槽视同细杖攻击；每拥有 `10` 点护甲装备能量护盾提供 `+0.1% to Critical Hit Chance`               |
| **Sundering**                  | 核心天赋 | `2511`  | `Critical Hits Break 25% increased Armour`；对完全破甲敌人拥有 `40% increased Critical Damage Bonus`  |
| **Near Sighted**               | 核心天赋 | `4709`  | 投射物对 `2m` 内敌人造成 `50% increased Critical Damage Bonus`；远程命中惩罚增加 `30%`                |
| **Martial Artistry**           | 核心天赋 | `2113`  | 细杖获得 `25% increased Accuracy Rating`、`30% increased Critical Damage Bonus` 与 `+25 to Dexterity` |

## 构筑联动与取舍

1. **命中稳定路线**：选择 `Resolute Technique`（`44017`）可将命中值翻倍，但代价是完全放弃暴击，适合依赖基础伤害、异常触发或高攻速的近战攻击流派。
2. **暴击与破甲协同**：`Sundering`（`2511`）将暴击与护甲破坏深度绑定——暴击能更高效削减敌人护甲，而在目标完全破甲后又反过来放大暴击伤害加成。
