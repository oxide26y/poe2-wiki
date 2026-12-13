# 系统架构

> 基线：项目规划 V2.0（2026-12-13）；规划状态，尚未实施。

## 技术基线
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



## 分层与边界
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

## 演进
当 Web 与小程序确实需要共享业务时，再评估 pnpm Workspace，将 `apps/web`、`apps/miniapp` 与 `packages/domain`、`packages/wiki-core`、`packages/search-engine`、`packages/passive-tree` 等按实际需求拆分。不要为了未来需求提前创建空包。复杂天赋树渲染优先在 Web 实现，算法与 UI 分离。

建议首个 ADR：`ADR-001-web-first.md`。背景：原方案小程序优先；决策：首发响应式 Next.js Web，Taro 延后；收益：浏览器直接访问、SEO、便于调试与发布；代价：需要独立处理响应式体验，未来小程序 UI 不保证直接复用。旧 ADR 如已存在，应保留并新增下一可用编号，而不是覆盖历史。
