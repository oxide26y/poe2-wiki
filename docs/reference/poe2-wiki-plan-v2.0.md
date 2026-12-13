# POE2 Wiki 项目规划 V2.0

> 文档版本：V2.0 | 更新日期：2026-12-13 | 状态：规划基线，尚未实施
> 基于原始 poe2-wiki-session.md 与已确认的 Web First + Mobile First 方案修订。本文替代旧版技术规划，不代表应用已经发布。

## 1. 项目目标与定位

计划开发一个《流放之路 2》（Path of Exile 2，简称 POE2）Wiki
响应式 Web 网站，帮助玩家快速查询游戏机制、装备、技能、天赋、职业和版本资料。

产品定位：**玩家知识库 + 游戏资料查询工具**。

首发平台为手机、平板及桌面浏览器；移动端优先设计，同一套 Web 代码响应式适配。未来按需求增加 PWA 和 Taro + React 微信小程序，不纳入首发 MVP。

### 功能优先级

  优先级   功能             说明
  -------- ---------------- --------------------------------
  P0       全局搜索         快速查找 Wiki 内容
  P0       游戏机制百科     解释伤害、异常状态、抗性等机制
  P1       装备 Wiki        装备基础信息、属性和分类
  P1       技能 Wiki        技能资料与说明
  P2       天赋、职业、BD   逐步扩充游戏内容
  P2       版本更新         记录游戏版本变化
  P3       收藏             收藏常用文章或资料

MVP
阶段应控制范围，优先验证"玩家能否快速找到准确资料"。暂不做注册登录、社区评论、点赞、BD
社交、AI 自动生成 BD、装备模拟器和实时交易价格等复杂功能。

## 2. 技术栈与选型

| 领域 | 技术 |
|---|---|
| Web 框架 | Next.js App Router |
| UI 框架 | React + TypeScript |
| 样式与组件 | Tailwind CSS + shadcn/ui |
| 图标 | Lucide React |
| 客户端状态 | Zustand（仅在跨组件共享状态时使用） |
| 内容 | Markdown + gray-matter + react-markdown + remark-gfm |
| 数据 | JSON + Zod |
| 搜索 | MiniSearch + 中文分词策略 |
| 测试 | Vitest + Playwright |
| 包管理 | pnpm |
| 代码管理与 CI | GitHub + GitHub Actions |
| UI 设计 | Figma |
| 部署 | Vercel（候选，需验证目标地区访问体验） |
| 后续小程序 | Taro + React + TypeScript |
| 后续天赋树 | Canvas / PixiJS（候选） |

Next.js 用于内容路由、静态生成及 SEO；优先使用 Server Components，交互搜索等功能使用 Client Components。MVP 不引入数据库、独立后端、登录系统或 Monorepo。依赖版本以实际初始化和兼容性测试为准，提交 pnpm-lock.yaml。

初始化建议：

```bash
pnpm create next-app@latest poe2-wiki
cd poe2-wiki
pnpm dlx shadcn@latest init
pnpm add zustand zod minisearch gray-matter react-markdown remark-gfm lucide-react
pnpm add -D vitest tsx @playwright/test prettier
pnpm dev
```

选择 TypeScript、ESLint、Tailwind CSS、src 目录、App Router、@/* 别名。手机局域网测试可运行 `pnpm dev --hostname 0.0.0.0`，在同一网络访问开发机 IP:3000。命令尚未执行验证。

## 3. 架构分层与数据流

1. **展示层**：Next.js 页面、响应式布局、搜索、Wiki 详情。
2. **业务层**：搜索服务、内容查询、分类查询、未来收藏逻辑。
3. **领域核心**：纯 TypeScript 游戏模型与规则，避免依赖 React、Next.js 或浏览器 API，便于未来复用。
4. **知识内容层**：Markdown 解释游戏机制和玩法。
5. **结构化数据层**：JSON 保存装备、技能、词缀等数据。
6. **数据来源与维护层**：来源、版本、验证状态、导入与校验脚本。

```mermaid
flowchart TD
  A[Markdown 内容] --> C[校验与转换脚本]
  B[JSON 数据] --> C
  C --> D[生成文章元数据与搜索索引]
  D --> E[Next.js 静态文章与分类页面]
  D --> F[客户端 MiniSearch]
  E --> G[手机与桌面浏览器]
  F --> G
```

原始文件是事实来源，`src/generated/` 是可重建产物，不手动编辑。文件系统读取仅在构建或服务端执行；客户端只加载必要的公开数据。草稿不得进入公开页面、索引或 sitemap。

## 4. MVP 目录结构

```text
poe2-wiki/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── search/page.tsx
│   │   ├── mechanics/page.tsx
│   │   └── wiki/[slug]/page.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── wiki/
│   ├── features/
│   │   ├── search/
│   │   └── wiki/
│   ├── domain/
│   ├── services/
│   ├── stores/
│   ├── hooks/
│   ├── lib/
│   └── generated/
├── content/mechanics/
├── data/manifest.json
├── public/
├── scripts/
│   ├── validate-content.ts
│   ├── validate-data.ts
│   └── build-search-index.ts
├── tests/
├── docs/
│   ├── product/
│   ├── architecture/
│   ├── requirements/
│   ├── decisions/
│   └── development/
├── .github/workflows/ci.yml
├── AGENTS.md
├── README.md
├── CHANGELOG.md
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── next.config.ts
```

仅在有实际功能时创建目录。`src/app` 负责路由和页面组合，`features` 负责功能模块，`domain` 负责框架无关模型，`services` 负责应用查询，`public` 负责可公开静态资源。

## 5. 内容与数据规范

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

## 6. MVP 完成后的版本管理

### 版本生命周期

1.  Backlog：收集需求和问题。
2.  Planning：确定版本目标和范围。
3.  Design：编写需求和技术设计。
4.  Development：开发实现。
5.  Review：测试、代码审查和内容审核。
6.  Release：发布版本。
7.  Retrospective：复盘本次迭代。

### 版本号

采用语义化版本号 `MAJOR.MINOR.PATCH`：

-   MAJOR：不兼容变化。
-   MINOR：向后兼容的新功能。
-   PATCH：Bug 修复。

需要区分三个版本维度：

  版本维度        示例                含义
  --------------- ------------------- -------------------------
  Web 应用版本      `1.2.0`             应用代码版本
  游戏数据版本    `0.5.0`             游戏数据对应的版本
  Wiki 内容版本   `content-2026-11`   Wiki 内容批次或修订标识

不要将Web 应用版本和游戏版本混为一谈。

## 7. 长期目录结构演进

随着功能和维护复杂度增长，可逐步扩展为：

``` text
poe2-wiki/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml
│   │   ├── feature_request.yml
│   │   └── data_update.yml
│   ├── workflows/
│   │   ├── ci.yml
│   │   ├── content-check.yml
│   │   └── release.yml
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── dependabot.yml
├── docs/
│   ├── product/
│   │   ├── PRODUCT.md
│   │   ├── PERSONAS.md
│   │   ├── MVP.md
│   │   └── ROADMAP.md
│   ├── architecture/
│   │   ├── OVERVIEW.md
│   │   ├── DIRECTORY.md
│   │   ├── DATA-SPEC.md
│   │   └── DATA-FLOW.md
│   ├── requirements/
│   │   ├── search/
│   │   ├── equipment/
│   │   └── favorites/
│   ├── decisions/
│   │   ├── ADR-001-web-first.md
│   │   ├── ADR-002-content-storage.md
│   │   ├── ADR-003-search-engine.md
│   │   └── ADR-004-data-versioning.md
│   └── development/
│       ├── DEVELOPMENT.md
│       ├── TESTING.md
│       └── RELEASE.md
├── src/
│   ├── app/
│   │   ├── wiki/
│   │   ├── search/
│   │   └── mechanics/
│   ├── domain/
│   ├── generated/
│   ├── features/
│   │   ├── search/
│   │   ├── wiki/
│   │   ├── equipment/
│   │   ├── skills/
│   │   └── favorites/
│   ├── components/
│   ├── services/
│   ├── stores/
│   ├── types/
│   └── utils/
├── content/
│   ├── mechanics/
│   ├── equipment/
│   ├── skills/
│   ├── classes/
│   └── builds/
├── data/
│   ├── mechanics/
│   ├── equipment/
│   ├── skills/
│   ├── modifiers/
│   └── manifests/
├── scripts/
│   ├── import/
│   ├── validate/
│   ├── diff/
│   └── build/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── package.json
├── tsconfig.json
├── AGENTS.md
├── CHANGELOG.md
└── README.md
```

演进原则：

-   MVP：`app/components/services/content/data`
-   V1.x：业务复杂时增加 `features/scripts/tests`
-   V2.x：数据处理和自动化发布流程逐渐独立

核心目录职责：

  目录         职责
  ------------ ------------------------------------
  `src/`       Web 应用代码
  `content/`   玩家可读的 Wiki 文章
  `data/`      结构化游戏数据
  `docs/`      项目开发和维护文档
  `scripts/`   数据导入、校验、差异比较和构建脚本

## 8. 文档体系与维护规则

建议将文档分成四类：

### Product

-   `PRODUCT.md`：产品定位、目标和范围。
-   `ROADMAP.md`：版本规划。
-   `MVP.md`：首发范围和验收标准。
-   `PERSONAS.md`：目标用户和典型使用场景。

### Architecture

-   `OVERVIEW.md`：系统架构。
-   `DATA-FLOW.md`：数据流向。
-   `DATA-SPEC.md`：内容和结构化数据规范。
-   `DIRECTORY.md`：目录结构及职责。
-   ADR：记录重要技术决策。

### Requirements

按功能领域组织需求文档，例如：

``` text
docs/requirements/
├── search/
│   └── global-search.md
├── equipment/
│   └── equipment-compare.md
└── favorites/
    └── favorites.md
```

### Development & Maintenance

-   `DEVELOPMENT.md`：本地开发流程。
-   `TESTING.md`：测试规范。
-   `RELEASE.md`：发布流程。
-   `CHANGELOG.md`：版本变更记录。

### 文档更新时机

  文档                          更新时机
  ----------------------------- ------------------------
  PRODUCT.md                    产品定位或核心目标改变
  ROADMAP.md                    版本规划调整
  OVERVIEW.md                   系统架构改变
  DIRECTORY.md                  目录职责改变
  DATA-SPEC.md                  数据结构或规范改变
  ADR                           发生重要技术决策时新增
  需求文档                      需求范围或行为改变
  DEVELOPMENT.md / TESTING.md   开发或测试流程改变
  CHANGELOG.md                  每次正式发布

ADR
应新增记录，不应直接覆盖历史决策。文档要避免重复描述同一事实；过时内容应删除、归档或明确标记废弃。

## 9. 单个功能的开发流程

以"装备对比"为例：

1.  创建 GitHub Issue，描述需求背景、功能范围、验收标准和优先级。
2.  对中大型功能创建需求文档，例如
    `docs/requirements/equipment/compare.md`。
3.  需求文档包含背景、用户故事、范围、详细设计、数据结构、验收标准、影响分析和测试方案。
4.  评估是否需要新增 ADR。
5.  开发、测试、Review，并通过 PR 合并。
6.  只有在架构、数据规范等确实变化时，才更新相应文档。
7.  发布时更新 CHANGELOG。

小型 Bug 不需要编写完整需求文档。

## 10. 游戏数据的长期维护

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

## 11. 自动化质量检查

建议在 PR 中检查：

-   是否修改现有功能？
-   是否新增业务模块？
-   是否修改数据结构？
-   是否影响架构？
-   是否需要更新 DATA-SPEC？
-   是否需要新增 ADR？
-   是否补充测试？
-   是否需要更新用户使用说明？

CI 建议：

  检查项                      触发时机
  --------------------------- ----------------
  TypeScript 类型检查         每次 PR
  单元测试                    每次 PR
  生产构建                    每次 PR
  JSON 数据 Schema 校验（Zod）            数据文件变化时
  Markdown Frontmatter 校验   内容文件变化时
  搜索索引构建                内容文件变化时
  链接检查                    定期执行
  ESLint 检查                 每次 PR
  Playwright 核心流程测试     发布前及相关功能 PR

## 12. GitHub 项目管理

推荐以 GitHub 工具作为项目协作主线：

  工具                用途
  ------------------- -----------------------------------
  GitHub Projects     管理全项目进度
  GitHub Milestones   管理版本交付范围
  GitHub Issues       管理单个功能、Bug、数据和内容任务
  Pull Requests       代码审查和变更记录
  GitHub Releases     发布版本和交付说明

关联示例：

`Issue #25 → docs/requirements/equipment/compare.md → PR #32 → Release v1.1.0`

不要长期在 Markdown 中重复维护 Issue 的任务状态。

## 13. AI Agent 协作规范

建议先在项目根目录创建 `AGENTS.md`，作为 AI 开发规范入口。

建议规则：

1.  开发前阅读 README、PRODUCT、架构文档、相关需求和 ADR。
2.  遵守 TypeScript、目录规范和现有代码风格。
3.  优先复用组件，不随意引入依赖。
4.  不擅自修改公共数据结构。
5.  新功能检查是否需要补充需求文档。
6.  架构变化时更新架构文档。
7.  重要技术决策新增 ADR。
8.  Schema 变化时更新 DATA-SPEC。
9.  发布时更新 CHANGELOG。
10. 游戏数据必须记录来源、适用版本和验证状态；不能编造数据。
11. 新功能补充测试，数据结构变更执行校验。
12. 遵守 Web First + Mobile First，检查移动端与桌面端布局。
13. 不擅自引入后端、数据库、Monorepo 或修改核心架构。
14. 执行前说明计划和影响范围；完成后报告变更、实际测试结果、未解决问题。
15. 不手动编辑生成文件，不将未审核内容发布到公开页面。

后续可以逐步建设以下 Skill：

-   `requirement-analyzer`：需求分析。
-   `development-designer`：开发设计。
-   `code-reviewer`：代码审查。
-   `documentation-maintainer`：文档维护。
-   `game-data-validator`：游戏数据校验。
-   `changelog-generator`：变更日志生成。

建议先让 AI 根据 Git Diff 判断哪些文档可能需要更新，由 AI
提出修改建议，再由人工审核，不必一开始就建设复杂的多 Agent 系统。

## 14. 项目事实来源约定

为了避免任务、文档和数据出现多个版本，建议明确唯一事实来源：

  内容             唯一事实来源
  ---------------- --------------------------
  任务状态         GitHub Issues
  项目进度         GitHub Projects
  项目开发文档     Git 仓库中的 Markdown
  游戏知识文章     `content/` 中的 Markdown
  结构化游戏数据   `data/` 中的 JSON
  AI 开发规范      根目录 `AGENTS.md`
  发布记录         根目录 `CHANGELOG.md`（GitHub Releases 引用对应版本）

## 15. 推荐实施顺序与路线图

| 版本 | 目标 | 交付 |
|---|---|---|
| v0.1.0 | Web 基础工程 | Next.js、基础文档、响应式布局、CI |
| v0.2.0 | Wiki 内容系统 | Markdown、分类、详情、关联词条 |
| v0.3.0 | 全局搜索 | 中文分词、索引、结果高亮 |
| v1.0.0 | Web MVP | 移动端验收、内容审核、SEO、部署 |
| v1.1.0 | PWA（规划） | 安装、离线缓存、更新策略 |
| v1.x | 数据与工具（规划） | 装备、技能、职业、天赋树、BD |
| v2.0.0 | 小程序（候选） | Taro + React，共享领域核心与数据 |

以上是应用版本路线，不是本文档 V2.0 的版本号。后续版本范围由 Milestones 管理。

1. 建立 Git 仓库、README、PRODUCT、MVP、ROADMAP、架构文档、ADR 和 AGENTS.md。
2. 初始化 Next.js 工程、配置开发测试环境和 CI。
3. 建立移动优先布局与 UI 设计规范。
4. 建立 Markdown/JSON 规范和校验脚本，完成 Wiki 内容系统。
5. 实现搜索索引、全局搜索及中文搜索验证。
6. 完成 MVP 测试、内容审核、部署及首个正式版本发布。
7. 使用 GitHub Projects、Issues、Milestones 管理后续迭代。
8. 根据维护痛点逐步增加自动化和 AI Skills。

## 16. 移动端体验与 MVP 验收

- 手机：底部导航、单列阅读、抽屉式筛选；桌面：侧边导航、较宽内容区。深色主题优先，保证对比度和可读性。
- 首页提供搜索与机制分类入口；搜索页提供结果、空状态与清晰的查询反馈；详情页展示标题、正文、来源、适用版本和关联词条。
- 中文搜索需验证分词、同义词、英文名称及简称；MiniSearch 默认分词不能直接视为满足中文需求。
- 文章使用稳定 URL、静态生成、标题与描述元数据、sitemap；仅发布已审核内容。
- 建议验收视口：360、390、768、1280 CSS 像素；无非预期横向滚动，触控操作可用，键盘可访问。
- Playwright 验证首页 → 搜索 → 文章详情、无结果、无效路由及移动端布局；Vitest 验证内容解析、校验、搜索逻辑。
- 发布前检查构建、类型、Lint、测试、来源及版本；目标地区真实手机网络访问测试通过后再确定部署平台。
- PWA 延后；离线内容须标记数据版本并设计缓存失效机制。

## 17. 后续多端演进与决策记录

当 Web 与小程序确实需要共享业务时，再评估 pnpm Workspace，将 `apps/web`、`apps/miniapp` 与 `packages/domain`、`packages/wiki-core`、`packages/search-engine`、`packages/passive-tree` 等按实际需求拆分。不要为了未来需求提前创建空包。复杂天赋树渲染优先在 Web 实现，算法与 UI 分离。

建议首个 ADR：`ADR-001-web-first.md`。背景：原方案小程序优先；决策：首发响应式 Next.js Web，Taro 延后；收益：浏览器直接访问、SEO、便于调试与发布；代价：需要独立处理响应式体验，未来小程序 UI 不保证直接复用。旧 ADR 如已存在，应保留并新增下一可用编号，而不是覆盖历史。

## 18. 当前状态与待验证事项

本文是规划文件，不是实际代码或部署结果。尚未创建仓库、运行初始化命令或验证依赖兼容性。待验证事项包括中文分词策略、目标地区部署访问、真实游戏数据来源及再分发许可、内容审核流程。新增的验收视口、生成目录及 ADR 编号为实施建议，可在工程初始化时确认。

**核心原则：先让 Wiki 内容准确、搜索好用、移动端可用、更新可控，再逐步扩展功能和工程化能力。**
