# 文档索引与维护规则

> 基线：项目规划 V2.0（2026-12-13）；规划状态，尚未实施。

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

### Design

-   [DESIGN-SPEC.md](design/DESIGN-SPEC.md)：瓦尔典籍暗金视觉体系、色彩 Token、双栏门户、移动端适配与画布交互规范。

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
  DESIGN-SPEC.md                视觉风格、色彩 Token、交互与响应式规范变更
  DIRECTORY.md                  目录职责改变
  DATA-SPEC.md                  数据结构或规范改变
  ADR                           发生重要技术决策时新增
  需求文档                      需求范围或行为改变
  DEVELOPMENT.md / TESTING.md   开发或测试流程改变
  CHANGELOG.md                  每次正式发布

ADR
应新增记录，不应直接覆盖历史决策。文档要避免重复描述同一事实；过时内容应删除、归档或明确标记废弃。

## 待验证事项
本文是规划文件，不是实际代码或部署结果。尚未创建仓库、运行初始化命令或验证依赖兼容性。待验证事项包括中文分词策略、目标地区部署访问、真实游戏数据来源及再分发许可、内容审核流程。新增的验收视口、生成目录及 ADR 编号为实施建议，可在工程初始化时确认。

**核心原则：先让 Wiki 内容准确、搜索好用、移动端可用、更新可控，再逐步扩展功能和工程化能力。**

## 来源
原始规划 V2.0 快照位于 [reference](reference/poe2-wiki-plan-v2.0.md)，仅用于追溯，不作为日常重复维护的事实来源。
