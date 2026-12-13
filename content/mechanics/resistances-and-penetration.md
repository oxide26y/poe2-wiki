---
id: resistances-and-penetration
title: 抗性与元素穿透
englishTitle: Resistances & Penetration
aliases:
  - 元素抗性
  - 抗性上限
  - 穿透
  - Penetration
summary: 在 PoE2 1.0.0 官方主天赋树中共有 175 个节点涉及抗性（Resistance）词缀、77 个节点涉及穿透（Penetration），涵盖最大抗性提升、辅助宝石门槛抗性、抗性反转与元素/混沌抗性削减。
category: defences
tags:
  - 抗性
  - 元素穿透
  - 混沌抗性
  - 防御
relatedIds:
  - armour-and-evasion
  - energy-shield
  - ignite-bleed-poison
relatedNodeIds:
  - "336"
  - "2344"
  - "3985"
  - "4547"
  - "4579"
  - "3492"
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

在《流放之路 2》（PoE2 `1.0.0`）官方主天赋树数据中，共有 **175 个天赋节点**直接包含 `Resistance` 相关词缀（涵盖单元素抗性、全元素抗性、混沌抗性与最大抗性上限），另有 **77 个天赋节点**提供针对怪物抗性的穿透（`Penetration`）或抗性反转机制。

## 抗性上限与辅助宝石联动

PoE2 天赋树中有多枚核心天赋将**镶嵌的特定颜色辅助宝石数量**与对应元素最大抗性上限联动（如红宝石对应火焰最大抗性、蓝宝石对应冰霜最大抗性），同时通过护甲转元素减伤与混沌抗性补齐综合承受上限。

## 代表性核心节点（Notable）

以下词缀文本严格核对自 PoE2 `1.0.0` 官方天赋树导出数据：

| 节点名称                 | 类型     | 节点 ID | 官方原始效果                                                                                                          |
| ------------------------ | -------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| **Unnatural Resilience** | 核心天赋 | `4547`  | `+3% to all Elemental Resistances`；`+2% to Maximum Fire Resistance if you have at least 5 Red Support Gems Socketed` |
| **Unbothering Cold**     | 核心天赋 | `4579`  | `+10% to Cold Resistance`；`+2% to Maximum Cold Resistance if you have at least 5 Blue Support Gems Socketed`         |
| **Storm Swell**          | 核心天赋 | `336`   | `Damage Penetrates 15% Cold Resistance`；`Damage Penetrates 8% Lightning Resistance`                                  |
| **Forces of Nature**     | 核心天赋 | `3985`  | `Attack Damage Penetrates 15% of Enemy Elemental Resistances`                                                         |
| **Dimensional Weakspot** | 核心天赋 | `2344`  | `Hits have 15% chance to treat Enemy Monster Elemental Resistance values as inverted`                                 |
| **Void**                 | 核心天赋 | `3492`  | `29% increased Chaos Damage`；`Enemies you Curse have -3% to Chaos Resistance`                                        |

## 规划与构筑建议

1. **穿透与降抗区分**：`Penetration` 仅对击中（Hit）生效且不能将抗性穿透至负值以下（视具体版本规则）；诅咒降抗（如 **Void**）则对击中与持续伤害（如混沌/中毒/点燃）均有效。
2. **对抗高抗性目标**：当面对高元素抗性首领时，可结合 **Dimensional Weakspot** 的抗性反转概率与 **Forces of Nature** / **Storm Swell** 提升击中穿透效率。
3. **联动规划**：在 [天赋树规划器](/passive-tree) 中搜索节点 ID（如 `4547` 或 `3985`），可评估从当前职业起点前往抗性/穿透群集所需的最低点数代价。
