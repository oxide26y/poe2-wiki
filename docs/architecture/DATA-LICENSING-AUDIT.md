# PoE2 官方与社区数据源许可调查报告（D01 / D02）

> 核查日期：2026-12-14（初版 2026-12-13）  
> 任务 ID：`D01`（官方数据调查）、`D02`（社区数据许可）  
> 状态：**已获项目负责人审核批准非商业接入官方 `grindinggear/poe2-skilltree-export`（tag `1.0.0`，commit `73854d1d3484e99dac5a4f82f3b6e0ab9ee45c18`）；主数据集 `data/passive-tree/poe2-1.0.0.json` 与 `data/manifest.json` 已切换至 `status: "verified"` / `isSample: false`（`sample-graph.json` 保留用于测试）**

## 1. D01 · Grinding Gear Games（GGG）官方数据表面

| 数据表面 | 来源地址 | 支持范围 | 授权与限制结论 |
|---|---|---|---|
| **PoE 开发者文档** | `https://www.pathofexile.com/developer/docs` | 提供 `poe2` 域下基于 OAuth 的账号与角色数据接口 | 不提供通用的静态游戏数据库 REST API（如全量装备底材、词缀权重、宝石数值接口）；受 GGG 开发者条约与速率限制约束。 |
| **官方天赋树导出仓库** | `https://github.com/grindinggear/poe2-skilltree-export`（含 `data.json` 与图集资源） | 专用于《流放之路 2》天赋树节点、坐标、连线、职业起点与升华结构 | **仓库内未包含标准开源协议文件（无 `LICENSE` / `LICENSE.md`）**，`README.md` 仅指向 OAuth 文档。数据、文案与美术资源全部属于 GGG 专有知识产权，社区工具普遍遵循 GGG 允许的非商业工具生态惯例使用，但再分发前须确认署名与非商业声明。 |

## 2. D02 · 社区数据源许可与再分发核查

| 社区项目 | 来源地址 | 许可类型 | 署名与再分发限制 |
|---|---|---|---|
| **PoE2 Wiki（poe2wiki.net）** | `https://www.poe2wiki.net/` | 社区撰写的文本与条目采用 **CC BY-NC-SA 3.0**（署名-非商业性使用-相同方式共享）；游戏内原始文本、数值与美术资源归 GGG 所有 | 严禁商业化利用（NC）；再分发百科文本须保留明确署名（Attribution）并遵循相同方式共享（SA）。 |
| **Path of Building PoE2** | `https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2` | 应用程序代码与计算引擎采用 **MIT License** | 代码可依 MIT 复用；其随仓附带的 PoE2 游戏数据表与资源仍受 GGG 知识产权与使用条款约束，不可视为纯 MIT 公共领域数据。 |
| **RePoE（PoE2 分支）** | `https://github.com/brather1ng/RePoE`（及社区分支） | 解析脚本本身开源 | 输出的 JSON 为直接从游戏客户端包提取的结构化游戏数据，本质仍受 GGG 软件协议与版权约束，禁止用于商业变现或未经署名的直接镜像。 |
| **PoE2DB** | `https://poe2db.tw/` | 站点内容参考社区 **CC BY-NC-SA 3.0** 与数据挖掘结果；无正式公开开发者 API | 原始资产归 GGG 所有；站方不提供公开批量 JSON API，应避免高频自动化抓取，且不得用于商业用途或未署名再分发。 |

## 3. 核查结论与准入红线

1. **当前结论（2026-12-14 更新）**：
   - 已接入 GGG 官方导出仓库 `grindinggear/poe2-skilltree-export`（tag `1.0.0`，commit `73854d1d3484e99dac5a4f82f3b6e0ab9ee45c18`）用于主天赋树、升华分支与 12 职业图鉴。
   - 已按非商业社区参考与 MIT + GGG 归属声明接入 `PathOfBuildingCommunity/PathOfBuilding-PoE2`（commit `868135ae474ee4014a32e3bd6a4a1d7a6e1ad4e9`）`src/Data/Gems.lua` 生成 `data/skills/poe2-1.0.0.json`（1,248 颗主动技能与辅助宝石）。
   - 仍禁止直接抓取未获许可的社区站点页面或将 GGG 资产用于任何商业用途。
2. **强制执行规则**：
   - `data/passive-tree/poe2-1.0.0.json` 与 `data/manifest.json` 必须完整保留 Grinding Gear Games 官方来源 URL、非商业声明与 `accessedAt` 日期，并在 UI 展示非商业归属说明。
   - `data/passive-tree/sample-graph.json` 保留 `status: "sample"` 与 `isSample: true` 供 `?dataset=sample` 与确定性回归测试使用。
   - 任何后续新增或更新的真实数据文件，均须通过 `pnpm validate:data` 与 `pnpm diff:data` 校验。
