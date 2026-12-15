# Architecture Decision Records（ADR）总索引

> **治理规则**：现有 V2.0 历史 ADR 保留在 [docs/decisions/README.md](../decisions/README.md)（严禁覆盖或删除）；Desktop V1.0 新增决策从 `ADR-007` 起递增编号存放于本目录。

## 历史基线 ADR（`docs/decisions/`，不可覆盖）

| 编号 | 标题 | 当前状态 | 文件 |
| :--- | :--- | :--- | :--- |
| `ADR-001` | Web First 首发技术路线 | 已实施 | [ADR-001-web-first.md](../decisions/ADR-001-web-first.md) |
| `ADR-002` | Markdown 内容存储与 Frontmatter 门禁 | 已实施 | [ADR-002-content-storage.md](../decisions/ADR-002-content-storage.md) |
| `ADR-003` | 客户端 MiniSearch 与双语分词检索 | 已实施 | [ADR-003-search-engine.md](../decisions/ADR-003-search-engine.md) |
| `ADR-004` | 游戏数据版本化与许可核验 | 已实施 | [ADR-004-data-versioning.md](../decisions/ADR-004-data-versioning.md) |
| `ADR-005` | 天赋树渲染选型（Canvas 2D vs SVG/PixiJS） | 已验证并实施 | [ADR-005-passive-tree-renderer.md](../decisions/ADR-005-passive-tree-renderer.md) |
| `ADR-006` | 天赋树路径优化算法（Dijkstra + MST 2-近似 + 精确 DP） | 已验证并实施 | [ADR-006-passive-tree-pathfinding.md](../decisions/ADR-006-passive-tree-pathfinding.md) |

## Desktop V1.0 ADR（`docs/adr/`）

| 编号 | 标题 | 当前状态 | 文件 |
| :--- | :--- | :--- | :--- |
| `ADR-007` | Desktop V1.0 设计系统与现行架构对齐边界 | **已批准（2026-12-15）** | [ADR-007-desktop-v1-architecture-alignment.md](ADR-007-desktop-v1-architecture-alignment.md) |
