# 开发记录：model-viewer 静态 360°/1:1 AR 评审

- 日期：2026-08-26
- 作者：Codex
- 分支：`feature/model-viewer-static-review`
- 关联 Issue：无
- 关联 PR：待创建

## 目标与验收标准

- [x] iPhone 与 Android 共用一个静态评审入口。
- [x] 网页支持触控/鼠标 360° 查看。
- [x] AR 使用真实单位，固定为 1:1，不允许在 AR 中手势缩放。
- [x] 模型可通过配置重复切换，实际产品模型不提交公开仓库。
- [x] 手机可通过电脑局域网 IP 访问。

## 范围

### 包含

- `<model-viewer>` 静态页面、响应式界面、加载/错误状态。
- GLB、USDZ 双格式配置。
- 零依赖局域网静态服务器。
- 配置契约与静态 AR 契约测试。

### 不包含

- 模块操作交互、账号、数据库、云端上传、多人同步、Unity/OpenXR。
- 公网部署与应用商店发布。

## 调研与参考

| 来源 | 许可证/版本 | 采用内容 | 未采用原因或风险 |
| --- | --- | --- | --- |
| https://github.com/google/model-viewer | BSD-3-Clause | GLB 显示与跨平台 AR 桥接 | 平台 AR 能力存在差异 |
| Apple Quick Look | 系统组件 | iPhone USDZ 查看 | 需要单独维护 USDZ |
| Android Scene Viewer/WebXR | 系统/浏览器组件 | Android GLB AR | 依赖设备 ARCore/浏览器兼容性 |

## 实现摘要

- 模型与尺寸元数据移动到 `projects.json`，更换方案无需改页面结构。
- AR 通过 `ar-scale="fixed"` 与 `scale="1 1 1"` 双重约束。
- `<model-viewer>` 本地化，降低局域网演示对外网与 Google CDN 的依赖。
- `serve-lan.mjs` 绑定全部网卡并为 GLB/USDZ 设置正确 MIME。

## 验证

| 检查 | 命令/方式 | 结果 |
| --- | --- | --- |
| 静态检查 | 使用 Node.js 逐项执行 `node --check` | 通过 |
| 自动测试 | `node --test tests/*.test.mjs` | 6/6 通过 |
| HTTP 冒烟 | HEAD 请求 HTML、配置、库、GLB、USDZ及局域网地址 | 6/6 返回 HTTP 200，MIME 正确 |
| npm 脚本复核 | `pnpm run check`（Codex 本地 pnpm 包缺失） | 未运行；已用同一 Node.js 命令逐项替代 |
| 空白检查 | `git diff --check` | 通过 |

## 决策与取舍

- 见 [ADR-0001](../decisions/ADR-0001-model-viewer-static-ar.md)。
- 本阶段不引入前端框架或 npm 运行时依赖，降低重复演示和局域网故障点。

## 风险与后续事项

- [ ] 在目标 iPhone 与至少一台 ARCore Android 真机完成尺寸和流畅度测试。
- [ ] 后续模型继续执行移动端面数、图元、纹理与文件体积预算。
- [ ] 静态阶段验收通过后，再规划 Unity 交互版本。
