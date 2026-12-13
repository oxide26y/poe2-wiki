# 私有部署与访问控制验证方案（W03 准备手册）

> 基线：项目规划 V2.0（2026-12-13）；任务 ID：`W03`（P0 · 待授权与待验证）。  
> 状态：**未部署（阻塞于人工云平台账号授权与目标地区网络实测）**。依据 `AGENTS.md` 规范，未经项目负责人明确授权，AI 不得擅自触发云端部署或公开预览链接。

## 1. 候选私有部署平台对比

| 平台方案 | 私有访问鉴权机制 | 回滚方式 | 目标地区访问需验证项 |
|---|---|---|---|
| **Vercel（候选首选）** | Vercel Authentication（团队登录限制）或 Deployment Protection Password（需对应计划） | 控制台 `Deployments → Promote to Production` 秒级回滚至上一个已验证构建 | 验证中国大陆/目标地区移动网络（4G/5G）首屏加载速度与 TLS 握手稳定性。 |
| **Cloudflare Pages + Access** | Cloudflare Zero Trust / Access（邮箱 OTP 白名单拦截未授权流量） | Pages `Rollback to this deployment` | 验证 CDN 边缘节点延迟与 Access 登录页在手机端浏览器兼容性。 |
| **自有 VPS + Nginx + Basic Auth / Tailscale** | HTTP Basic Auth 或 Tailscale 私有内网访问 | Git 检出上一个标签重新 `pnpm build` 并重启进程，或切换软链 | 完全可控但需自维护证书与进程守护。 |

## 2. 人工部署后的验收步骤（待授权后执行）

1. **配置环境变量与访问限制**：确保仓库无任何明文密钥；开启私有保护开关（禁止匿名公网访问）。
2. **未授权访问拒绝测试**（预期返回 `401` 或 `403` 或跳转至受保护鉴权页，不得返回 `200` 页面正文）：
   ```powershell
   curl.exe -I https://<private-preview-url>/
   curl.exe -I https://<private-preview-url>/passive-tree
   ```
3. **授权后真机手机访问验证**：使用真实手机分别在 Wi-Fi 与蜂窝网络下登录访问 `/passive-tree`，确认静态资源加载完整、Canvas 2D 与触控缩放正常。
4. **回滚演练**：记录当前部署 ID 与上一个基线提交 SHA，执行一次回滚操作并验证 `/passive-tree` 正常响应。
