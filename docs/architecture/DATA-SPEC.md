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

## 天赋树图数据规范（D03）

- **Schema 版本**：`1.0.0`（支持主版本 `1.x.x`，对应纯 TypeScript 领域模块 `src/domain/passive-tree/schema.ts`）。
- **核心结构**：
  - `metadata`：`schemaVersion`（Semver）、`gameVersion`、`dataRevision`（非负整数）、`updatedAt`（`YYYY-MM-DD`）、`lastVerifiedAt`（可选，`YYYY-MM-DD`）、`status`（`"sample" | "draft" | "verified"`）、`isSample`（布尔值）、`sources`（来源对象数组：`name`、`url`、`license`、`attribution`、`accessedAt`、`note`）、`disclaimer`（可选）。
  - `classStarts`：非空数组，每项含 `classId`、`name`、`startNodeId`。
  - `nodes`：非空数组，每项含 `id`、`name`、`kind`（`class_start | small | notable | keystone | mastery | jewel_socket`）、`position`（有限数字 `{ x, y }`）、`cost`（非负整数，默认 `1`）、`attributes`（`{ key, label, value, unit? }` 数组）、`tags`（字符串数组）、可选 `classId` 与 `description`。
  - `edges`：边数组，每项含 `from`、`to`、`bidirectional`（默认 `true`）、`weight`（非负有限数，默认 `1`）。
- **结构不变量与错误码**：
  - `INCOMPATIBLE_SCHEMA_VERSION`：`schemaVersion` 主版本不为 `1`。
  - `DUPLICATE_NODE_ID`：`nodes[].id` 重复。
  - `DUPLICATE_CLASS_ID`：`classStarts[].classId` 重复。
  - `INVALID_CLASS_START`：`classStarts[].startNodeId` 未在 `nodes` 中定义。
  - `DANGLING_EDGE`：`edges[].from` 或 `edges[].to` 未在 `nodes` 中定义。
  - `SELF_LOOP_EDGE`：`from === to` 自环边。
  - `DUPLICATE_EDGE`：重复无向边（或与已有边冲突的有向边）。
  - `SAMPLE_FLAG_MISMATCH`：`status="sample"` 时 `isSample` 不为 `true`。
  - `UNVERIFIED_METADATA_INCOMPLETE`：`status="verified"` 时若 `isSample=true`、`gameVersion` 为空、缺少 `lastVerifiedAt` 或 `sources` 为空则拒绝。
- **发布边界**：许可未完成（`D01` / `D02`）前，仓库仅保留显式标注 `status: "sample"` 且 `isSample: true` 的合成示例数据（如 `data/passive-tree/sample-graph.json`），不得将未核实数据标记为 `verified`。

## 天赋树规划导出包规范（D06）

- **导出格式版本**：`exportVersion: "1.0.0"`（对应纯 TypeScript 模块 `src/domain/passive-tree/export.ts`）。
- **核心字段**：
  - `exportVersion` / `exportedAt`：导出格式版本与 ISO 时间戳。
  - `datasetMeta`：`datasetId`、`label`、`origin`、`isSample`、`licenseVerified`。
  - `graph`：完整符合 `D03` 规范的 `PassiveTreeGraph`（含 `metadata.sources`、`gameVersion`、`schemaVersion`）。
  - `planConfig`：`startNodeId`、`targetNodeIds`、`pointBudget`、`benefitWeights`、`benefitStrength`。
  - `planResult`：连通状态、选中节点/边、已分配点数、边权、收益分、超预算信息与累计属性收益。
  - `aiAnalysisSummary`：面向 AI 与人工复核的结构化摘要（`summaryText`、`constraints`、`keyStats`、`caveats`），显式声明近似算法非全局最优与示例数据边界。
- **往返导入一致（Round-Trip）**：`parseAndImportPassiveTreeJson` 支持识别含 `exportVersion` 的导出包并校验全部字段；导入后自动还原 `graph` 与 `planConfig`（起点、目标、预算、属性权重），保证重新计算结果与原方案一致。

## 机制百科 Frontmatter 规范（v0.2.0）

- **领域模型**：`src/domain/wiki/schema.ts`（`WikiFrontmatterSchema`、`validateWikiFrontmatter`、`validateWikiArticleCollection`）。
- **分类枚举**：`WIKI_CATEGORIES = ["defences", "ailments", "mechanics", "passive-tree"]`。
- **核心字段**：
  - `id`：小写 kebab-case slug（`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`），全局唯一并作为 `/wiki/<id>` 路由。
  - `title`、`englishTitle?`、`aliases[]`、`summary`、`category`、`tags[]`。
  - `relatedIds[]`（须指向其他已发布文章 `id`）、`relatedNodeIds[]`（对应官方天赋树节点 `id`）。
  - `gameVersion`、`status`（`"draft" | "review" | "published"`）、`updatedAt`、`lastVerifiedAt?`、`sources[]`。
- **发布门禁**：当 `status === "published"` 时强制要求非空 `gameVersion`、`lastVerifiedAt` 与至少一项 `sources`，并由 `pnpm validate:content` 核对跨文章引用与官方天赋节点 ID 存在性。非 `published` 文档严格排除在 `/mechanics`、`/wiki/[slug]`、`sitemap.xml` 与全局搜索索引之外。

## 统一搜索索引规范（v0.3.0）

- **领域引擎**：`src/domain/search/`（`tokenizeBilingual`、`expandBilingualQuery`、`buildSearchDocuments`、`runUnifiedSearch`）。
- **索引负载（`SearchIndexPayload`）**：`schemaVersion: "1.0.0"`、`generatedAt`、`gameVersion`、`wikiCount`、`nodeCount`、`totalCount`、`indexJson`（序列化的 MiniSearch 索引，构建期产出至 `src/generated/search-index.json` 并经 `/api/search/index` 静态提供）。
- **中文与双语召回**：`tokenizeBilingual` 提取小写英文/数字词元，并对汉字连续串生成单字（1-gram）、重叠双字（2-gram）及短整词（≤6 字）；`expandBilingualQuery` 结合 `POE2_SYNONYM_GROUPS` 对 `ES`、中英术语与代表基石名称进行双向同义扩展。

## 官方升华分支与分享链接规范（Direction 2）

- **升华分支目录（`AscendancyCatalogSchema`）**：`src/domain/passive-tree/ascendancy.ts` 定义，产物位于 `data/ascendancies/poe2-1.0.0.json`（含 PoE2 `1.0.0` 官方 26 门已命名升华、506 个升华节点），由 `pnpm validate:data` 与 `GET /api/passive-tree/ascendancies` 校验并提供。
- **URL 分享编码（`src/domain/passive-tree/share-url.ts`）**：`encodeShareQueryParams` / `decodeShareQueryParams` 支持无状态分享 `dataset`、`asc`（升华 ID）、`start`（职业起点 ID）、`targets`（逗号分隔目标节点 ID，上限 50）、`budget`（`0..200` 整数）与 `node`（初始聚焦节点）。

## PWA 离线缓存与升华统一检索（v1.1.0 → v1.5.0）

- **PWA 版本化缓存失效（`src/domain/pwa/cache-policy.ts` + `public/sw.js`）**：缓存桶固定命名为 `poe2-wiki-1.5.0-poe2-1.0.0-r5`（`PWA_APP_VERSION` + `PWA_DATA_VERSION`）；Service Worker `activate` 阶段自动清理所有旧版本 `poe2-wiki-*` 缓存，离线横幅（`PwaRegistrar`）显式标注当前数据版本。
- **升华与职业图鉴接入统一索引**：`buildSearchDocuments` 在保留 `wiki` 与 `passive_node`（主树 4,481 节点）基础上接入 `ascendancy_node`（26 门官方升华 506 节点，跳转 `/passive-tree?asc=<id>&node=<id>`）及 12 个官方职业图鉴条目（跳转 `/classes/<classId>`）。

## 本地 BD 方案库与职业图鉴规范（v1.2.0 / v1.3.0）

- **本地 BD 方案库（`SavedPassiveBuildSchema`）**：`src/domain/passive-tree/build-library.ts` 定义版本化 `localStorage` 存储格式（`poe2-wiki:saved-builds:v1`，上限 30 条），支持保存/加载/重命名/删除及与 A04 方案对比联动。
- **职业与升华图鉴（`ClassCatalogSchema`）**：`src/domain/classes/` 定义官方 12 职业基础属性（`baseStr` / `baseDex` / `baseInt`）与 26 门升华分支详情，构建产物 `data/classes/poe2-1.0.0.json` 经 `pnpm validate:data` 校验并由 `GET /api/classes` 静态提供。

## 轨道弧线连接与属性中文化（v1.4.0）

- **官方同心轨道弧线（`PassiveEdgeArcSchema`）**：`src/domain/passive-tree/schema.ts` 新增可选 `edge.arc = { cx, cy, radius }`，`convertOfficialPoe2SkillTree` 与 `convertOfficialPoe2Ascendancies` 根据官方 `groups[groupId]` 与节点 `orbit > 0` 计算缩放后圆心与半径并排除 180° 共线异常，主树 `data/passive-tree/poe2-1.0.0.json` 与升华 `data/ascendancies/poe2-1.0.0.json` 均支持 Canvas 2D 弧线渲染。
- **属性总览中文化与构筑分享图导出**：`src/domain/passive-tree/attribute-i18n.ts` 提供 `localizeAttributeLabel`（精确映射 PoE2 `1.0.0` 高频词缀与常见词缀模板，支持切换英文原文），`src/features/passive-tree/build-card-exporter.ts` 基于 Canvas 2D 合成 `1200×675` 构筑分享图（含完整树形路径缩略图、点位汇总、Top 8 累计属性及 GGG 非商业署名）并导出 `poe2-build-card.png`。

## 技能与辅助宝石图鉴（v1.5.0）

- **技能图鉴目录（`SkillCatalogSchema`）**：`src/domain/skills/` 定义主动技能与辅助宝石结构（含 `category`、`gemType`、`primaryAttribute`、`tier`、`naturalMaxLevel`、`reqStr/reqDex/reqInt`、`weaponRequirements`、`tags` 以及从 `src/Data/Skills/*.lua` 合并提取的 `description`、`castTime`、`critChance`、`cooldown`、`costManaRange`、`spiritReservation`、`manaMultiplier`），由 `pnpm import:poe2-skills` 从 `PathOfBuildingCommunity/PathOfBuilding-PoE2` 解析生成 `data/skills/poe2-1.0.0.json`（1,248 颗宝石），经 `pnpm validate:data` 校验并由 `GET /api/skills` 与 `/skills` 提供，同时接入全局搜索索引（`skill_gem`）。

## 机制内容与技能数值深化（v1.5.1）

- 新增 3 篇核实机制百科词条（已发布词条总计 **13 篇**）：`resistances-and-penetration`（175 抗性 / 77 穿透节点）、`flasks-and-charms`（153 药剂 / 27 护符节点）与 `minions-and-totems`（160 召唤物 / 91 图腾节点），全部关联真实官方天赋节点并通过 `pnpm validate:content` 发布门禁校验。

## BD 技能连线与构筑闭环（v1.6.0）

- **连线数据结构 (`SkillLinkGroupSchema`)**：定义于 `src/domain/skills/linker.ts`，单套构筑最多配置 `6` 组连线（`MAX_SKILL_LINK_GROUPS`），每组包含 `id`、`activeGemId` 与最多 `5` 颗去重辅助宝石 `supportGemIds`（`MAX_SUPPORTS_PER_LINK`）。
- **三层兼容匹配原则**：结合主动技能 `[gemType, ...tags]` 与辅助宝石标签比对，划分为 `matched`（标签命中）、`universal`（`support`/`Lineage`/`Conditional` 无限定通用辅助）与 `other`（无直接标签交集，需玩家核对宝石说明），不编造游戏机制结论。
- **倍率与精魂计算**：基于 PoB `manaMultiplier`（增量百分比）叠乘得到组消耗倍率并按主动技能 `costManaRange` 估算魔力区间；累加主动与辅助宝石 `spiritReservation` 得到单组与构筑总精魂占用，并检测同组/跨组相同 `id` 或 `gemFamily` 复用。
- **URL 紧凑编码 (`?links=`)**：采用 `active.sup1.sup2~active2.sup3` 格式编入规划器分享链接；同时扩展 `SavedPassiveBuildSchema` 的可选字段 `skillLinks`（向后兼容旧 `localStorage` 构筑记录）。

## 装备底材与暗金图鉴（v1.7.0）

- **领域 Schema（`ItemCatalogSchema`）**：定义于 `src/domain/items/schema.ts`（`schemaVersion: "1.0.0"`、`SUPPORTED_ITEM_SCHEMA_MAJOR = 1`）。`ItemEntrySchema` 规范了 `id`（`/^[a-z0-9-]+$/`，按 `base-<slug>` / `unique-<slug>` 去重命名）、`name`、`zhName?`、`rarity`（`"base" | "unique"`）、`slot`（`"weapon" | "armour" | "accessory" | "flask" | "jewel"`）、`category`、`subType?`、`baseType`、`gameId?`、`defenceTypes`（`"armour" | "evasion" | "energy_shield" | "ward"`）、需求门槛（`reqLevel` / `reqStr` / `reqDex` / `reqInt`）、数值结构（`weaponStats` / `defenceStats` / `flaskStats`）、`implicitMods` / `explicitMods`、`variants?`、`league?`、`dropSource?`、`limitedTo?` 与 `tags[]`；`validateItemCatalog` 强制执行 `SCHEMA_VALIDATION_ERROR`、`INCOMPATIBLE_SCHEMA_VERSION`、`SAMPLE_FLAG_MISMATCH`、`UNVERIFIED_METADATA_INCOMPLETE` 与 `DUPLICATE_ITEM_ID` 校验。
- **PoB2 Bases & Uniques 解析链路**：`src/domain/items/pob-items-parser.ts`（`parsePobItemBasesLua`、`parsePobUniquesLua`、`parsePobItemsData`）与 `pnpm import:poe2-items`（`scripts/import/import-poe2-items.ts`）从上游 `PathOfBuildingCommunity/PathOfBuilding-PoE2`（commit `3d6df1a6600976d50131baa5698e606f31e51db5`）的 `src/Data/Bases/*.lua` 与 `src/Data/Uniques/*.lua` 确定性提取数据（排除 `coin.lua`、`incursionlimb.lua` 与运行时生成脚本 `Special/Generated.lua`）：
  - `parsePobItemBasesLua` 默认过滤 `hidden = true` 占位底材（301 条），但 `parsePobItemsData` 在内部 `baseLookup` 中保留全部底材以确保基于隐藏底材的暗金（如 `Heroic Tragedy`、`Atziri's Rule`）100% 继承 `slot`、`category`、基础属性与需求。
  - `parsePobUniquesLua` 解析多变体 `{variant:...}` 底材行并保留最新匹配底材，按 `Implicits: N` 拆分固有与外显词缀，过滤 `Variant:` / `Source:` / `League:` / `Version:` / `Requires Level` / `Sockets:` / `Limited to:` 等元数据行，清洗 `{tags:...}` / `{range:...}` / `{group:...}` / `{unscalable}` / `{desecrated}` / `unique{}` 等 PoB 标记，并在出现 `"Has no Attribute Requirements"` 时将三维需求归零。
- **验证数据集（`data/items/poe2-1.0.0.json`）**：共 **2,030** 条记录（**1,595** 件底材 `base` + **435** 件暗金 `unique`），按槽位分布为 `weapon = 524`、`armour = 1,270`、`accessory = 170`、`flask = 49`、`jewel = 17`；标注 `status: "verified"`、`isSample: false`、`gameVersion: "1.0.0"`，并在 `data/manifest.json`（`dataRevision: 3`）登记 PoB2 与 GGG 非商业参考来源，由 `pnpm validate:data`（`scripts/validate-data.ts` 第 6 节）全量校验。
- **静态接口、前端图鉴与全局检索**：
  - `GET /api/items`（`src/app/api/items/route.ts`）以 `force-static` 方式提供经 `validateItemCatalog` 校验的完整目录；`/items`（`src/app/items/page.tsx`、`src/features/items/items-directory.tsx`）结合 `src/domain/items/filter.ts`（`filterItems`）在客户端内存中支持稀有度、槽位、细分类别、防御类型（含 `hybrid` 与 `none`）、属性需求（`STR` / `DEX` / `INT` / `NONE`）与双语词缀关键词筛选及 `?item=<id>` 详情弹窗。
  - 统一搜索索引（`src/domain/search/engine.ts`）新增 `"item"` 文档类型与 `SearchIndexPayload.itemCount` 字段，为每件装备生成 `id: "item:<id>"`、跳转 `/items?item=<id>` 的索引文档并补充装备与词缀双语同义词（`src/domain/search/synonyms.ts`）；同时纳入 `/sitemap.xml` 与 PWA 离线缓存版本 `poe2-wiki-1.7.0-poe2-1.0.0-r7`。
