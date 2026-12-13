---
id: minions-and-totems
title: 召唤物与图腾机制
englishTitle: Minions & Totems
aliases:
  - 召唤物
  - 图腾
  - Minion
  - Totem
summary: PoE2 1.0.0 官方主天赋树共收录 160 个召唤物（Minion）节点与 91 个图腾（Totem）节点，核心围绕精魂保留、Necromantic Talisman 项链转移、Lord of the Wilds 武器混搭以及 Ancestral Bond 图腾上限加倍展开。
category: mechanics
tags:
  - 召唤物
  - 图腾
  - 精魂
  - Minion
  - Totem
relatedIds:
  - spirit-and-mana
  - passive-skill-tree
  - critical-and-accuracy
relatedNodeIds:
  - "39935"
  - "61942"
  - "45202"
  - "5777"
  - "11376"
  - "2575"
  - "6681"
  - "5660"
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

## 核心定位与天赋树分布

在《流放之路 2》（PoE2 `1.0.0`）官方主天赋树中，共有 **160 个天赋节点**直接包含 `Minion`（召唤物）词缀，另有 **91 个天赋节点**围绕 `Totem`（图腾）放置速度、承伤分担与图腾上限构建体系。两类代理实体都与新资源**精魂（Spirit）**深度绑定。

## 核心构筑基石（Keystone）解析

1. **项链词缀全移交（Necromantic Talisman）**：将佩戴护身符（Amulet）上的全部加成转交由召唤物享受，本体不再直接受益，适合纯召唤光环流派放大面板。
2. **权杖混搭特权（Lord of the Wilds）**：允许在装备魔符（Talisman）时副手装备非暗金权杖（Sceptre），但代价是 `50% less Spirit` 与非召唤技能的保留效率折半。
3. **双倍图腾与精魂保留（Ancestral Bond）**：使图腾上限翻倍且召唤图腾无需消耗充能（Charge），同时每个图腾固定保留 `75` 点精魂。

## 代表性基石与核心节点

以下词缀文本严格核对自 PoE2 `1.0.0` 官方天赋树导出数据：

| 节点名称                  | 类型     | 节点 ID | 官方原始效果                                                                                                                                |
| ------------------------- | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Necromantic Talisman**  | 基石天赋 | `39935` | `All bonuses from Equipped Amulet apply to your Minions instead of you`                                                                     |
| **Lord of the Wilds**     | 基石天赋 | `61942` | `You can equip a non-Unique Sceptre while wielding a Talisman`；`50% less Spirit`；`Non-Minion Skills have 50% less Reservation Efficiency` |
| **Ancestral Bond**        | 基石天赋 | `45202` | `Your Totem Limit is doubled`；`No Charge requirement for placing Totems`；`Totems reserve 75 Spirit each`                                  |
| **Deadly Swarm**          | 核心天赋 | `5777`  | `Minions deal 15% increased Damage`；`Minions gain 20% increased Movement Speed if they have dealt a Critical Hit Recently`                 |
| **Necrotic Touch**        | 核心天赋 | `11376` | `Enemies your Undead Minions Critically Hit have 75% reduced Life Regeneration Rate for 4 seconds`                                          |
| **Ancestral Alacrity**    | 核心天赋 | `2575`  | `30% increased Totem Placement speed`；`8% increased Attack and Cast Speed if you've summoned a Totem Recently`                             |
| **Ancestral Blockade**    | 核心天赋 | `6681`  | `8% of Damage from Hits is taken from your nearest Totem's Life before you`；`Totems Regenerate 2% of maximum Life per second`              |
| **Hinekora's Protection** | 核心天赋 | `5660`  | `+10% to Chaos Resistance while you have a Totem`；`Your Totems cannot die if they have been Summoned Recently`                             |

## 技能联动建议

- 前往 [技能与辅助宝石图鉴](/skills) 筛选 `召唤物`（`Minion`）或 `图腾`（`Totem`）类型，可直接查看具体召唤/图腾技能的精魂保留、施法时间与辅助连接需求，并在 [天赋树规划器](/passive-tree) 规划最短路线。
