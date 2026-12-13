# ADR-004：数据版本管理

> 基线：项目规划 V2.0（2026-12-13）；规划状态，尚未实施。

状态：规划基线，未实施。

## 背景
游戏补丁与应用发布周期不同。

## 决策
区分应用版本、游戏版本、Wiki 内容版本；Manifest 记录 gameVersion、schemaVersion、updatedAt、dataRevision。MVP 不保存所有历史快照。

## 影响
来源与版本可追踪；需要历史查询时再引入 snapshots。详见 [数据规范](../architecture/DATA-SPEC.md)。
