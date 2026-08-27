# 开发记录：会话级材质评审面板

- 日期：2026-08-27
- 作者：Codex
- 分支：`feature/material-review-panel`
- 关联Issue：无
- 关联PR：待创建

## 目标与验收标准

- [x] 从当前模型选择可调整区域。
- [x] 根据区域的原始材质新增临时评审材质。
- [x] 临时调整颜色、粗糙度和金属度。
- [x] 支持还原当前区域和全部默认材质。
- [x] 不修改Rhino、GLB或USDZ文件。

## 范围

### 包含

- 按GLB活动材质显示“图层/材质区域”。
- 使用统一会话变体复制原材质，支持多个区域同时调整。
- sRGB颜色输入与glTF线性颜色转换，保留原透明度。
- 对包含Base Color贴图的区域显示染色风险提示。

### 不包含

- 读取Rhino原始图层层级或按GLB节点直接选择。
- 把调整写回Rhino、GLB、USDZ或服务器。
- 保证Android Scene Viewer及独立USDZ Quick Look继承网页内存修改。

## 调研与参考

| 来源 | 采用内容 | 风险/限制 |
| --- | --- | --- |
| https://modelviewer.dev/examples/scenegraph/ | Materials API、材质变体、颜色/粗糙度/金属度修改 | 高级API只暴露材质而非完整节点树；Scene Viewer会重新下载原模型 |
| 当前 `test-1-mobile.glb` 只读检查 | 识别15个已命名/未命名材质区域 | Rhino图层只剩一个根节点，不能据此恢复图层树 |

## 实现摘要

- 新增 `MaterialReviewSession`，把每个选中原始材质复制到同一个 `IVD_REVIEW_SESSION` 变体。
- 原始PBR参数在模型加载时快照保存；还原只操作浏览器内存。
- 颜色控件在sRGB与glTF线性色彩之间转换，并保留原材质Alpha。
- 面板明确区分“原始材质”和“临时材质”，调整前必须执行复制操作。

## 验证

| 检查 | 命令/方式 | 结果 |
| --- | --- | --- |
| 静态检查 | `node --check src/app.js`、`node --check src/material-review.js` | 通过 |
| 自动测试 | `node --test tests/*.test.mjs` | 10/10通过 |
| HTTP冒烟 | 页面、两个脚本、GLB、USDZ及局域网地址 | 6/6返回HTTP 200，MIME正确 |
| 空白检查 | `git diff --check` | 通过 |

## 决策与取舍

- 面板沿用用户熟悉的“图层”表述，但同时标注“材质区域”，避免声称可以读取GLB中不存在的Rhino图层树。
- 不使用localStorage；刷新页面即清空，确保临时评审不会误当成正式材质版本。

## 风险与后续事项

- [ ] 使用带标准 `IVD_*` 材质名称的新Rhino导出模型进行真机评审。
- [ ] 若未来需要点击零件选材质，再评估 `materialFromPoint` 与移动端手势冲突。
