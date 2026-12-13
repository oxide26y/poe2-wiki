# 版本与发布管理

> 基线：项目规划 V2.0（2026-12-13）；规划状态，尚未实施。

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

## 发布门禁
构建、类型、Lint、测试、内容来源及版本检查通过；目标地区真实手机网络验证通过后确定部署平台。更新 CHANGELOG 并创建对应 GitHub Release。失败时停止发布，修复后重新验收。

数据校验、版本差异对比与数据回滚细则见 [DATA-MAINTENANCE-AND-RELEASE.md](DATA-MAINTENANCE-AND-RELEASE.md)；私有部署访问验证见 [PRIVATE-DEPLOY-VERIFY.md](PRIVATE-DEPLOY-VERIFY.md)。
