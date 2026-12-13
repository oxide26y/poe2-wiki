# 目录结构与职责

> 基线：项目规划 V2.0（2026-12-13）；规划状态，尚未实施。

## MVP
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

## 长期演进（非当前创建要求）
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
