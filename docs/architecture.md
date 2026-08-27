# 架构说明

## 背景与目标

本项目用于实验室仪器组合方案的 360°/1:1 AR 评审。当前阶段优先验证静态模型的材质、尺度、空间占用和移动端性能，不解决操作交互、多人联机、账号权限或云端模型管理。

## 系统上下文

```mermaid
flowchart LR
  Models[src/models目录] --> Scanner[模型目录扫描接口]
  Scanner --> Web[静态评审网页]
  GLB[GLB 模型] --> Web
  USDZ[同名USDZ] --> Web
  Web --> Desktop[电脑 360° 查看]
  Web --> Android[Android Scene Viewer / WebXR]
  Web --> iPhone[iPhone Quick Look]
```

网页与模型由电脑上的零依赖 Node.js 静态服务器提供。手机通过同一局域网的电脑 IPv4 地址访问；运行时不需要后端数据库。

## 组件

| 组件 | 职责 | 输入 | 输出 |
| --- | --- | --- | --- |
| `src/index.html` | 评审页面结构与 `<model-viewer>` AR 参数 | 页面访问 | 移动端/桌面 UI |
| `src/app.js` | 读取自动清单、切换模型、自动测量尺寸、报告加载与 AR 状态 | `/api/models` | `<model-viewer>` 属性 |
| `src/material-review.js` | 基于原材质创建会话级变体、转换颜色并执行还原 | GLB活动材质 | 临时评审材质 |
| `src/config/projects.json` | 旧式静态托管的后备清单 | 人工维护 | 后备模型清单 |
| `src/models/` | 保存本机机密 GLB/USDZ | Rhino/Blender 导出 | 评审资产 |
| `tools/model-catalog.mjs` | 扫描 GLB 并按同名文件配对 USDZ | `src/models/` | 动态模型清单 |
| `tools/serve-lan.mjs` | 提供动态清单、正确 MIME 与局域网访问 | HTTP 请求 | JSON/静态文件响应 |

## 数据与接口

- 本机模型清单接口为 `/api/models`，`schemaVersion` 为 `2`；每次请求实时扫描目录。
- 网页仅在扫描接口不可用时回退读取 `projects.json`。
- 模型单位必须为米，`scale` 必须为 `[1, 1, 1]`，`arScale` 必须为 `fixed`。
- URL 参数 `?model=<id>` 选择项目；无效 ID 回退到 `defaultProject`。
- 产品模型只存在于本机 `src/models/`，由 `.gitignore` 排除。
- 临时材质使用统一的 `IVD_REVIEW_SESSION` 变体，仅保存在浏览器内存；不写回源资产。
- 网页不读取Rhino图层树；材质区域由GLB中活动材质的索引和名称定义。
- GLB加载后通过 `<model-viewer>.getDimensions()` 取得场景包围盒；按 glTF 的 Y 轴向上规则显示为 X宽 × Z深 × Y高。

## 质量属性

- 安全与保密：不提交实际 IVD 产品模型；服务器拒绝目录穿越，只提供 `src/` 内文件。
- 可用性：`model-viewer` 使用本地副本，不依赖演示时访问 CDN。
- 性能：移动端模型需单独优化；当前测试资产约 7.6 MB GLB。
- 兼容性：iOS 走 USDZ/Quick Look，Android 走 GLB/Scene Viewer 或 WebXR。
- 可测试性：Node 内置测试验证目录发现/配对、1:1 AR 契约、自动尺寸调用和服务器 MIME。

## 部署与回滚

当前只做本机/局域网演示，不发布公网。启动 `start-lan.ps1` 即可；回滚时切回上一个 Git 提交。若未来部署 HTTPS，仍需确保 GLB/USDZ 可跨设备访问且返回正确 MIME。

## 相关决策

- [ADR-0001：使用 model-viewer 建立静态跨平台 AR](decisions/ADR-0001-model-viewer-static-ar.md)
