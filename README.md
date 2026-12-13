# POE2 Wiki

> 基线：项目规划 V2.0（2026-12-13）；规划状态，尚未实施。

响应式游戏知识库与资料查询工具。Web First + Mobile First，首发支持手机、平板、桌面浏览器。

## 技术与启动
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

## 文档入口
- [产品定位](docs/product/PRODUCT.md)
- [MVP](docs/product/MVP.md)
- [路线图](docs/product/ROADMAP.md)
- [架构](docs/architecture/OVERVIEW.md)
- [数据规范](docs/architecture/DATA-SPEC.md)
- [开发流程](docs/development/DEVELOPMENT.md)
- [AI 协作](AGENTS.md)
- [决策记录](docs/decisions/README.md)

## 当前状态
本 ZIP 仅包含文档，尚未初始化代码、安装依赖或配置 CI。
