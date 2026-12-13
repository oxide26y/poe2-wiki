## 变更摘要

- 说明本 PR 的核心目标、改动范围与关联 Issue。

## 检查清单

- [ ] 本地执行 `pnpm validate:data && pnpm validate:content` 通过，未将未审核草稿发布至公开页面。
- [ ] 所有游戏机制数值与天赋数据均记录真实来源与适用版本，未编造数值。
- [ ] `src/domain/` 保持纯 TypeScript，不依赖 React、Next.js 或 `node:fs` / 浏览器 DOM。
- [ ] 已执行 `pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build`。
- [ ] 已执行多视口 `pnpm test:e2e`（`360 / 390 / 768 / 1280 / 1440px` 无横向溢出）。
