# 自动模型清单与GLB尺寸测量

日期：2026-08-27

## 目标

- [x] 复制模型到 `src/models/` 后刷新页面即可出现，不再要求手工编辑 JSON。
- [x] GLB 与同名 USDZ 自动配对。
- [x] 保持现有 `?model=<id>` 链接、固定 1:1 AR 和材质评审功能。
- [x] GLB 加载后自动显示场景包围盒尺寸。

## 实现

- `tools/model-catalog.mjs` 扫描模型目录，仅把 GLB 作为可选评审模型，并按不区分大小写的同名主文件名匹配 USDZ。
- `tools/serve-lan.mjs` 提供无缓存的 `/api/models` JSON 接口；每次刷新都会重新扫描，无需重启服务。
- 文件名生成模型显示名和稳定 URL 参数；`-mobile`、`-optimized` 后缀会从显示名和 ID 中移除。
- `src/app.js` 优先读取动态清单，接口不可用时才回退旧 `projects.json`。
- `<model-viewer>` 触发 `load` 后调用 `getDimensions()`，按 X宽、Z深、Y高显示米制尺寸。

## 使用规则

1. 把 `方案名称.glb` 放入 `src/models/`。
2. iPhone 需要 AR 时，再放入同名的 `方案名称.usdz`。
3. 刷新网页，从模型下拉框选择新方案。

模型源文件仍由 `.gitignore` 排除，避免实际产品模型进入公开 GitHub 仓库。

## 验证

- Node 语法检查。
- 自动目录清单单元测试：文件过滤、GLB/USDZ 配对、中文文件名、重名 ID。
- 静态契约测试：1:1 AR、自动测量调用、动态接口。
- 本机接口验证：实际目录应发现 `test-1-mobile` 与 `POCT1` 两组模型。

## 限制

- 自动尺寸是整个 GLB 场景的轴对齐包围盒，不是 Rhino 工程尺寸标注。
- 若模型包含远离主体、不可见状态不正确或多余的几何，包围盒可能偏大。
- GLB 与 USDZ 的几何一致性无法由文件名配对自动保证，仍需导出流程控制。
