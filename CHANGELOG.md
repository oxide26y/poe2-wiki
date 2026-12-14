# 变更记录

## [1.7.0] - 2026-12-14
### Added
- **装备底材与暗金图鉴（v1.7.0）**：
  - 新增纯 TS 装备领域模型与解析器 `src/domain/items/`（`ItemCatalogSchema`、`validateItemCatalog`、`parsePobItemBasesLua`、`parsePobUniquesLua`、`parsePobItemsData`、`filterItems`）、导入脚本 `pnpm import:poe2-items`（`scripts/import/import-poe2-items.ts`）与数据产物 `data/items/poe2-1.0.0.json`（提取自 `PathOfBuildingCommunity/PathOfBuilding-PoE2` commit `3d6df1a6600976d50131baa5698e606f31e51db5`，共 2,030 件装备：1,595 件底材 + 435 件暗金；覆盖武器 524、防具 1,270、饰品 170、药剂/护符 49、珠宝 17）。
  - 更新 `data/manifest.json`（`dataRevision: 3`）并扩展 `pnpm validate:data`（`scripts/validate-data.ts`）校验 `data/items/*.json`，新增静态接口 `GET /api/items`（`src/app/api/items/route.ts`）与仓库读取方法 `getOfficialItemCatalog`。
  - 上线 `/items` 装备底材与暗金图鉴页（Web First + Mobile First 响应布局，支持稀有度、槽位、细分类别、护甲/闪避/能量护盾/护佑/复合/无防御类型、STR/DEX/INT/无要求属性、双语词缀关键词检索、分页与无障碍详情弹窗 `?item=<id>` URL 同步）。
  - 接入统一双语全局搜索（`item` 检索类型、`SearchIndexPayload.itemCount`、`/search?type=item` 筛选与装备词缀同义词）、主导航（7 格底栏 + 侧边栏）、首页门户统计与快捷入口、`/sitemap.xml`，并同步升级 PWA 缓存版本至 `poe2-wiki-1.7.0-poe2-1.0.0-r7`（预缓存 `/items` 与 `/api/items`）。

## [1.6.0] - 2026-12-14
### Added
- **BD 技能连线器与构筑闭环（v1.6.0）**：
  - 新增纯 TS 技能连线领域引擎 `src/domain/skills/linker.ts`（`SkillLinkGroupSchema`、`classifySupportCompatibility`、`rankSupportsForActiveSkill`、`evaluateSkillLinkGroup`、`evaluateBuildSkillLinks`、`encodeSkillLinksParam` / `decodeSkillLinksParam`），基于 PoE2 `1.0.0` 官方标签进行三层兼容匹配，叠乘辅助消耗倍率估算魔力区间、汇总精魂保留并提示同家族/重复辅助复用。
  - 在 `/passive-tree` 集成移动优先交互组件 `SkillLinkerPanel`（支持中英文检索/热门技能快选添加至多 6 组连线、5 孔辅助插拔与兼容筛选），并与 `?links=` URL 分享、本地 BD 方案库（`SavedPassiveBuild.skillLinks` 向后兼容持久化）及 `1200×675` PNG 构筑分享图全面打通。
  - 在 `/skills` 主动技能详情弹窗新增「带入规划器连线」按钮直达 `/passive-tree?links=<gemId>`，同步升级 PWA 缓存版本至 `poe2-wiki-1.6.0-poe2-1.0.0-r6`。

## [1.5.1] - 2026-12-14
### Added
- **技能详情数值补全与机制词条扩充**：
  - 扩展 `src/domain/skills/`（`parsePobSkillEffectsLua`）与 `pnpm import:poe2-skills`（支持 `--skills-dir` 解析 `PathOfBuilding-PoE2` `src/Data/Skills/*.lua`），为 `data/skills/poe2-1.0.0.json` 补齐官方技能说明（1,243 颗覆盖）、施法时间、基础暴击率、冷却时间、Lv.1–20 魔力消耗区间、精魂保留与辅助消耗修正倍率，并在 `/skills` 卡片与详情弹窗展示。
  - 新增 3 篇经过 PoE2 `1.0.0` 官方天赋树核实的机制百科词条：[resistances-and-penetration](content/mechanics/resistances-and-penetration.md)（抗性与元素穿透）、[flasks-and-charms](content/mechanics/flasks-and-charms.md)（药剂与护符机制）与 [minions-and-totems](content/mechanics/minions-and-totems.md)（召唤物与图腾机制），已发布机制词条增至 13 篇并接入全库搜索索引与 `sitemap.xml`。

## [1.5.0] - 2026-12-14
### Added
- **技能与辅助宝石图鉴（v1.5.0）**：
  - 新增 `src/domain/skills/`、`pnpm import:poe2-skills` 与 `data/skills/poe2-1.0.0.json`（提取自 `PathOfBuildingCommunity/PathOfBuilding-PoE2` `Gems.lua`，含 PoE2 `1.0.0` 共 1,248 颗宝石：587 主动技能 + 661 辅助宝石），经 `pnpm validate:data` 校验并由 `GET /api/skills` 静态提供。
  - 上线 `/skills` 技能与辅助宝石图鉴页（主动/辅助切换、STR/DEX/INT/通用属性筛选、技能类型标签筛选、关键词检索、分页及详情弹窗），同步接入主导航（6 格底栏 + 侧边栏）、首页快捷导航与公告统计、`sitemap.xml`、统一双语搜索（`skill_gem`）与 PWA 缓存桶 `poe2-wiki-1.5.0-poe2-1.0.0-r5`。
- **移动端体验、画布交互与瓦尔典籍门户升级**：
  - Markdown 表格移动端默认卡片化 + 折叠章节目录、画布非被动指针锚点滚轮缩放 + 全屏模式 + 默认聚焦防叠字标签引擎、瓦尔典籍暗金双栏首页门户与悬浮回顶按钮，并沉淀设计规范 `docs/design/DESIGN-SPEC.md`。

## [1.4.0] - 2026-12-14
### Added
- **Web 端进阶打磨（v1.4.0）**：
  - **官方轨道弧线连接渲染**：新增 `PassiveEdgeArcSchema`（`edge.arc = { cx, cy, radius }`），`convertOfficialPoe2SkillTree` 与 `convertOfficialPoe2Ascendancies` 基于 PoE2 官方 `groups`/`orbit` 生成弧线几何数据（主树 1,430 条、升华树 83 条），画布渲染器按 `edge.arc` 绘制弧线路径。
  - **属性总览面板中文化**：新增 `src/domain/passive-tree/attribute-i18n.ts`（`localizeAttributeLabel`），在节点详情、属性收益权重与累计属性收益面板提供简体中文译名，并支持一键切换“英文原文 / 中文译名”。
  - **一键导出构筑分享图（PNG 卡片）**：新增 `src/features/passive-tree/build-card-exporter.ts` 与规划器工具栏「导出分享图」按钮，离屏合成 `1200×675` 构筑卡片（天赋路线缩略图、点数预算统计、Top 8 累计属性及 GGG 来源声明）并下载 `poe2-build-card.png`，同步升级 PWA 缓存版本至 `poe2-wiki-1.4.0-poe2-1.0.0-r4`。

## [1.3.0] - 2026-12-14
### Added
- **职业与升华图鉴（v1.3.0）**：
  - 新增 `src/domain/classes/`、`pnpm import:poe2-classes` 与 `data/classes/poe2-1.0.0.json`（PoE2 `1.0.0` 官方 12 大职业基础三维属性 `STR/DEX/INT`、起点节点、26 门升华介绍文案与核心大点），通过 `GET /api/classes` 静态提供。
  - 上线 `/classes`（主属性筛选与职业卡片）与 `/classes/[classId]`（12 职业静态详情页 + 升华分支直达规划器），接入主导航、首页、`sitemap.xml`、全局搜索及 PWA 缓存（`poe2-wiki-1.3.0-poe2-1.0.0-r3`）。
- **开源协作与项目治理模板**：
  - 新增 `.github/ISSUE_TEMPLATE/`（Bug 反馈、功能需求、官方数据更新三类表单）与 `.github/PULL_REQUEST_TEMPLATE.md`。

## [1.2.0] - 2026-12-14
### Added
- **规划器实用化升级（v1.2.0）**：
  - **画布集群批量高亮**：新增 `computeHighlightedNodeIds` 与高亮控制栏（基石 / 核心 / 珠宝槽 / 高亮搜索 + `#护盾`、`#暴击`、`#感电`、`#眩晕` 快捷集群标签），在 4,481 节点画布上淡化背景节点并用高亮光环突出匹配集群。
  - **本地 BD 方案库**：新增 `src/domain/passive-tree/build-library.ts` 与 `localStorage` 持久化面板（支持保存当前主树/升华方案、一键加载恢复、重命名、删除及一键设为 A04 路线对比基线）。

## [1.1.0] - 2026-12-14
### Added
- **PWA 离线能力与版本化缓存策略（v1.1.0）**：
  - 新增纯 TS 缓存策略 `src/domain/pwa/cache-policy.ts`（`poe2-wiki-1.1.0-poe2-1.0.0-r2`）、Web App Manifest（`src/app/manifest.ts`）、应用图标（`public/icons/icon-192.svg`、`icon-512.svg`）、Service Worker（`public/sw.js`）与离线/更新提示组件 `PwaRegistrar`，支持移动端主屏安装、静态资源/百科/天赋树离线缓存与按数据版本自动失效旧缓存。
- **26 门官方升华全量接入全局搜索**：
  - 扩展 `buildSearchDocuments` 与构建期搜索索引（10 篇百科 + 4,481 主树节点 + 506 升华节点），在 `/search` 新增「升华节点」筛选与直达 `/passive-tree?asc=<ascendancyId>&node=<nodeId>` 链接，并补充全部职业及升华中英文同义词（泰坦、风暴编织者、祈求者、狱火师、血法师等）。

## [1.0.0] - 2026-12-14
### Added
- **Web MVP 正式版封版（v1.0.0）**：
  - **搜索结果高亮与 URL 同步**：新增纯 TS `highlight.ts`（`buildHighlightTerms` / `splitHighlightSegments`），在 `/search` 对命中的中英文词元与同义词高亮展示 `<mark>`，输入与类型筛选实时同步 `?q=&type=` 查询参数，并扩充精魂、暴击/命中、流血/中毒/CI、偷取/受击回馈与瓦尔冥约双语同义词组。
  - **机制百科扩充至 10 篇已核实词条**：严格基于 PoE2 `1.0.0` 官方导出新增 `critical-and-accuracy`、`spirit-and-mana`、`ignite-bleed-poison`、`recoup-and-leech`（均通过 `pnpm validate:content` 节点与跨篇引用门禁）。
  - **SEO 与版本元数据**：新增 `src/app/robots.ts`（开放全站检索并屏蔽 `/api/`，关联 `/sitemap.xml`），补齐 `metadataBase`、Canonical 与 OpenGraph 元信息，并将实景 **4,481 节点 / 5,181 边** 性能基准（平均寻路 `8.172ms`）记录于 `A05-BENCHMARK-REPORT.md`。

## [0.4.0] - 2026-12-14
### Added
- **天赋树规划器深度增强（Direction 2）**：
  - **规划器双语检索**：将 `expandBilingualQuery` 接入 `searchPassiveNodes`，支持在 `/passive-tree` 直接用中文与简称（如 `狂热誓言`、`ES`、`冻结`）定位英文官方天赋节点并展示同义词扩展提示。
  - **画布悬停浮层与双击加点**：`PassiveTreeCanvas` 新增桌面端鼠标悬停浮层卡片（`canvas-hover-tooltip`）与双击节点快速设为/取消目标（`onDoubleClick`），并保持 M02 多指触屏手势防误触兼容。
  - **纯前端 URL 分享**：新增 `share-url.ts` 编解码与「复制分享链接」按钮，同步 `asc`、`start`、`targets`、`budget` 至 URL 并在刷新或打开分享链接时完整还原加点方案。
  - **官方 PoE2 1.0.0 升华天赋盘**：新增 `ascendancy.ts`、`pnpm import:poe2-ascendancies`、`data/ascendancies/poe2-1.0.0.json`（26 个已命名升华、506 节点）与 `GET /api/passive-tree/ascendancies`，支持主树与各职业升华分支切换规划。

## [0.3.0] - 2026-12-14
### Added
- **统一双语全局搜索（v0.3.0）**：新增 `src/domain/search/`（`tokenizeBilingual` 中英文混合分词、`expandBilingualQuery` 简称与双语同义词扩展、MiniSearch 联合排序），构建期生成 `src/generated/search-index.json`（同步索引已审核百科词条与 4,481 个官方天赋节点），并上线 `/search` 页面、`GET /api/search/index` 静态路由与首页快速搜索框。
- **游戏机制百科（v0.2.0）**：新增 `src/domain/wiki/schema.ts`、`src/services/wiki-repository.ts`、`pnpm validate:content` 发布门禁及 `content/mechanics/` 下 6 篇基于 PoE2 `1.0.0` 官方数据的已核实词条（`energy-shield`、`freeze`、`shock`、`stun`、`armour-and-evasion`、`passive-skill-tree`），上线 `/mechanics`（含手机抽屉筛选）、`/wiki/[slug]`（GFM 渲染 + 关联天赋节点直达 `/passive-tree?node=<id>`）与 `/sitemap.xml`。

### Security & Governance
- 未发布草稿（如 `content/mechanics/_draft-endgame-atlas.md`）经测试确认在 `/wiki/<draft-id>` 返回 404，且不进入 `/mechanics`、`sitemap.xml` 与全局搜索索引。

## [0.2.0-data] - 2026-12-14
### Added
- **官方 PoE2 1.0.0 真实天赋树接入**：基于 `grindinggear/poe2-skilltree-export`（tag `1.0.0`，commit `73854d1d3484e99dac5a4f82f3b6e0ab9ee45c18`）实现转换器 `poe2-export-converter.ts` 与 `pnpm import:poe2-tree`，生成通过 Zod 校验的 `data/passive-tree/poe2-1.0.0.json`（4,481 节点、5,181 边、12 职业起点），并通过 `/api/passive-tree/official` 静态提供；保留 `?dataset=sample` 用于确定性回归测试。

## [0.1.0] - 2026-12-13
### Added
- 完成项目基础设施（S0）、Canvas 2D 天赋树原型与多目标预算/对比规划器（S1–S2）、多视口 Playwright E2E 与 Vercel 私有/生产公开部署配置。
