# 内容与数据规范

> 基线：项目规划 V2.0（2026-12-13）；规划状态，尚未实施。

### Markdown：解释性知识

适合描述机制原理、规则、玩法说明和攻略。

示例 Frontmatter：

``` yaml
---
id: freeze
title: 冻结
category: mechanics
tags:
  - 冰霜
  - 异常状态
gameVersion: ""
status: draft
updatedAt: "2026-12-13"
sources: []
---
```

以上为未核实的草稿示例，不代表当前游戏版本。发布时必须填写真实版本、来源及 lastVerifiedAt。id 应稳定且唯一，默认用作文章 slug。

建议区分：

-   `updatedAt`：内容最后修改时间。
-   `lastVerifiedAt`：内容最后一次核实准确性的时间。
-   `gameVersion`：内容适用的游戏版本。
-   `status`：草稿、审核中或已发布等状态。
-   `sources`：资料来源。

### JSON：结构化游戏数据

适合装备、技能、词缀等需要筛选、排序、比较的数据。

数据对象可包含：

-   `id`
-   `name`
-   `category`
-   `rarity`
-   `gameVersion`
-   `attributes`
-   `sources`
-   `updatedAt`

数据必须记录来源和适用版本。AI
或自动化脚本不得编造游戏数据；未经核实的数据不应标记为已发布。

### 数据来源注意事项

可参考官方资料、社区 Wiki、PoE2DB，以及 RePoE、ExileData
等游戏数据项目。使用第三方资料前，应核对其许可、署名要求和再分发权限，不能默认可以直接复制网站内容或素材。

## 长期维护与 Manifest
任务类型建议区分：

-   Feature：新增装备对比功能。
-   Bug：修复搜索结果错误。
-   Content：更新冻结机制文章。
-   Data：更新装备数据。
-   Maintenance：升级项目依赖。

数据按领域组织，不必每个游戏补丁都复制一份全量数据：

``` text
data/
├── equipment/
├── skills/
├── modifiers/
└── manifests/
    ├── current.json
    └── history.json
```

Manifest 示例：

``` json
{
  "gameVersion": "0.5.0",
  "schemaVersion": "1.0.0",
  "updatedAt": "2026-11-22",
  "dataRevision": 12
}
```

如果未来需要查询历史版本装备，再引入 `data/current/` 和
`data/snapshots/<gameVersion>/`。MVP 阶段不必保存所有历史快照。

## 校验要求
稳定唯一 ID；发布内容必须具备真实来源、版本及核实日期；草稿不得进入公开产物。JSON 各领域的具体 Schema 尚待实现时确认。示例版本不是当前游戏版本。
