# 开发与项目管理

> 基线：项目规划 V2.0（2026-12-13）；规划状态，尚未实施。

## 初始化


```bash
pnpm create next-app@latest poe2-wiki
cd poe2-wiki
pnpm dlx shadcn@latest init
pnpm add zustand zod minisearch gray-matter react-markdown remark-gfm lucide-react
pnpm add -D vitest tsx @playwright/test prettier
pnpm dev
```

选择 TypeScript、ESLint、Tailwind CSS、src 目录、App Router、@/* 别名。手机局域网测试可运行 `pnpm dev --hostname 0.0.0.0`，在同一网络访问开发机 IP:3000。命令尚未执行验证。

## 功能开发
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

## GitHub 管理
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

## 文档维护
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

## 事实来源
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
