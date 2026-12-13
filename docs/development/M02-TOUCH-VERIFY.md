# M02 触屏交互验证记录

> 记录日期：2026-12-13  
> 任务 ID：`M02`（P0 · 触屏交互）  
> 状态：**浏览器自动化触屏手势防冲突已验证通过；真机物理手机实测待人工执行**

## 1. Canvas 2D 手势隔离设计（`src/features/passive-tree/passive-tree-canvas.tsx`）

采用显式手势状态机 `gestureModeRef`（`"idle" | "tap-candidate" | "panning" | "pinching"`）配合 `touch-none`：
- **单指点击 vs 拖拽**：拖拽位移超过 `6px` 立即切换至 `panning`，松手时不触发节点命中选中。
- **双指捏合 vs 点击**：当第二根手指按下时立即锁定为 `pinching`，按双指中点为中心计算缩放比例，并在全部手指抬起前禁止触发节点选中。
- **工具栏触控尺寸**：`放大` / `缩小` / `重置视角` 按钮在移动端保留 `min-h-[40px]` 可点区域。

## 2. Playwright 五视口自动化验证（`tests/e2e/m02-touch-interactions.spec.ts`）

在 `mobile-360`（360×800）、`mobile-390`（390×844）、`tablet-768`（768×1024）、`desktop-1280`（1280×800）、`desktop-1440`（1440×900）全部通过：
- 单指拖拽平移后视口坐标变更，且 `inspected-node` 保持不变（未误触节点）。
- 合成双指 `PointerEvent`（`pointerId=1, 2`，`pointerType="touch"`）向外捏合后 `zoom` 变更，且 `inspected-node` 保持不变。
- 缩放工具栏按钮可点击且视口无横向溢出。

## 3. 待人工真机实测清单（尚未执行）

1. 在电脑运行 `pnpm dev --hostname 0.0.0.0 --port 3000`，同 Wi-Fi 下用真实 iOS/Android 手机访问 `http://<局域网IP>:3000/passive-tree`。
2. 切换至 `1600 节点合成` 数据源，实测真机双指捏合缩放与单指拖动流畅度，确认与系统边缘返回手势、底部导航栏无误触冲突。
3. 将真机机型、系统版本与实测结果补充至本文件后即可关闭 `M02`。
