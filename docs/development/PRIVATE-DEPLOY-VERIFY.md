# 私有部署与访问控制验证方案（W03 实测报告）

> 基线：项目规划 V2.0（2026-12-13）；任务 ID：`W03`（P0）。  
> 实测日期：2026-12-14  
> 当前状态：**已完成 Vercel 私有部署与未授权拒绝实测；默认 `*.vercel.app` 域名在本地直连（无代理）下超时，中国大陆直连体验须绑定自定义域名或切换部署方案后再测真机蜂窝网络**

## 1. 候选私有部署平台对比

| 平台方案 | 私有访问鉴权机制 | 回滚方式 | 目标地区访问需验证项 |
|---|---|---|---|
| **Vercel（本次已实测）** | Vercel Authentication（`All Deployments` / `Require Log In`） | 控制台 `Deployments → ... → Instant Rollback / Promote / Redeploy` | 已实测：`*.vercel.app` 默认域名无代理直连超时，国内用户直连需评估自定义域名或替代平台 |
| **Cloudflare Pages + Access** | Cloudflare Zero Trust / Access（邮箱 OTP 白名单拦截未授权流量） | Pages `Rollback to this deployment` | 验证 CDN 边缘节点延迟与 Access 登录页在手机端浏览器兼容性 |
| **自有 VPS + Nginx + Basic Auth / Tailscale** | HTTP Basic Auth 或 Tailscale 私有内网访问 | Git 检出上一个标签重新 `pnpm build` 并重启进程，或切换软链 | 完全可控但需自维护证书与进程守护 |

## 2. 本次 Vercel 私有部署实测证据（2026-12-14）

### 2.1 部署元数据
- **Vercel 团队 / 项目名**：`oxide26y's projects` / `poe2-wiki`（Hobby 计划）
- **仓库与分支**：`oxide26y/poe2-wiki`（`main`）
- **部署状态**：`Ready`（构建耗时 `34s`）
- **部署 Commit SHA**：`9e11e8db4bc70064ffd5e586496498b7445c8efd`
- **Deployment ID**：`dpl_5wkgyVAk3ZrUTHDjGjo8qV46DWDW`
- **Production URL**：`https://poe2-wiki-six.vercel.app`
- **Deployment-specific URL**：`https://poe2-wiki-dyjkchplu-oxide26y.vercel.app`
- **Deployment Protection 配置**：已开启 **Vercel Authentication**（`Require Log In`），Scope 设为 **`All Deployments`**（无需 Pro 升级即可同时保护 Production 与 Preview/Deployment URL；`Password Protection` 仍为 Pro 选项未启用）。
- *说明*：此前因 2FA 验证中断留下两个空壳占位项目 `poe2-wiki-em8l`、`poe2-wiki-r6rq`，有效部署位于 `poe2-wiki`。

### 2.2 未授权访问拒绝与延迟实测（`curl.exe`，无 Cookie）

1. **经本地代理（`127.0.0.1:8406`）访问受保护地址**：
   - `https://poe2-wiki-six.vercel.app/`：`HTTP 302 Found` → `Location: https://vercel.com/sso-api?...`，`Size=263B`，`TTFB=1.847s`，`Total=3.000s`（节点 `sfo1`）。
   - `https://poe2-wiki-six.vercel.app/passive-tree`：`HTTP 302 Found` → `Location: https://vercel.com/sso-api?...`，`TTFB=0.738s`，`Total=0.738s`；响应体长度 `3` 字节，**未泄露任何应用 HTML 或 `天赋树规划器` 内容**。
   - `https://poe2-wiki-dyjkchplu-oxide26y.vercel.app/passive-tree`：`HTTP 302 Found` → `Location: https://vercel.com/sso-api?...`，`TTFB=0.749s`，`Total=0.751s`。
2. **本地直连（无代理 `--noproxy "*"`）访问测试**：
   - `https://poe2-wiki-six.vercel.app/passive-tree`：`DIRECT HTTP=000`（6 秒超时，此前 28.67 秒同样连接超时）。
   - **结论**：`*.vercel.app` 默认域名在当前本地网络环境下无法直连；如需面向国内手机直连使用，须绑定自定义域名并重测延迟，或选用 Cloudflare / 自有 VPS 方案。

### 2.3 已授权浏览器实测与回滚入口确认
- **已授权访问 `/passive-tree`**：在已登录 Vercel 的内置浏览器打开 `https://poe2-wiki-six.vercel.app/passive-tree`，返回 `HTTP 200`，页面正常渲染 **`天赋树规划器（S1 示例原型）`**、**`示例数据（非真实游戏数据）`**、**`Zod 图数据校验通过`** 及 Canvas 2D 画布与侧栏交互组件。
- **回滚能力确认**：在 Vercel 项目 `Deployments` 列表菜单中确认存在 **`Instant Rollback`**、**`Promote`** 与 **`Redeploy`** 控件（当前仅有一条 Production 部署，因此 `Instant Rollback` 与 `Promote` 处于禁用态，后续新部署上线后可直接执行回滚）。

## 3. 仍待真机补充的验证项

1. 若后续绑定自定义域名或切换 VPS/Cloudflare，须用真实手机分别在 Wi-Fi 与蜂窝（4G/5G）网络下实测未授权拦截与加载速度。
2. 第二次发布上线后，实际点击一次 `Instant Rollback` 完成生产回滚演练并记录耗时。
