---
id: energy-shield
title: 能量护盾
englishTitle: Energy Shield
aliases:
  - ES
  - 护盾
summary: 《流放之路 2》1.0.0 主天赋树中共有 249 个节点涉及能量护盾（Energy Shield）词缀，围绕最大护盾提升、护盾充能（Recharge）、受击回馈（Recoup）及多枚基石天赋展开防御构筑。
category: defences
tags:
  - 能量护盾
  - ES
  - 防御
  - Energy Shield
relatedIds:
  - armour-and-evasion
  - stun
  - passive-skill-tree
relatedNodeIds:
  - "52"
  - "33404"
  - "16498"
  - "116"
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

在《流放之路 2》（PoE2 `1.0.0`）官方主天赋树数据中，共有 **249 个天赋节点**直接包含 `Energy Shield` 相关词缀（含小型天赋、核心天赋与基石天赋）。其中最常见的基础词缀类型包括提高最大能量护盾（`#% increased maximum Energy Shield`）以及加快能量护盾充能开始速度（`#% faster start of Energy Shield Recharge`）。

## 代表性基石天赋（Keystone）

以下词缀文本严格核对自 PoE2 `1.0.0` 官方天赋树导出数据：

| 节点名称                      | 节点 ID | 官方原始效果                                                                                                                                                           |
| ----------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Zealot's Oath（狂热誓言）** | `52`    | Excess Life Recovery from Regeneration is applied to Energy Shield；Energy Shield does not Recharge                                                                    |
| **Eternal Youth（永恒青春）** | `33404` | Life Recharges instead of Energy Shield；50% less Life Recovery from Flasks                                                                                            |
| **Indomitable Will**          | `16498` | Modifiers which add a percentage of maximum Energy Shield to your Stun or Ailment Threshold add a percentage of maximum Mana to your Stun or Ailment Threshold instead |

## 代表性核心天赋（Notable）

- **Insightfulness**（节点 `116`）：`18% increased maximum Energy Shield`、`12% increased Mana Regeneration Rate`、`6% increased Intelligence`。
- **Storm Driven**（节点 `1603`）：`15% of Elemental Damage taken Recouped as Energy Shield`。
- **Illuminated Crown**（节点 `1823`）：`20% increased Light Radius`、`70% increased Energy Shield from Equipped Helmet`。
- **Spiral into Depression**（节点 `1546`）：`3% increased Movement Speed`、`25% increased Armour`、`25% increased maximum Energy Shield`。

## 构筑要点与机制联动

1. **回复方式取舍**：点出 `Zealot's Oath`（`52`）后能量护盾不再自动充能，需要依托高生命再生溢出来维持护盾续航；若选择 `Eternal Youth`（`33404`）则充能机制转移至生命，药水生命回复会减少 `50%`。
2. **阈值与异常抗性**：`Indomitable Will`（`16498`）展示了 PoE2 中能量护盾与晕眩、异常阈值之间的协同——默认分支可将能量护盾百分比计入阈值，而该基石会改为将最大魔力百分比计入阈值。
