# ADR-0001：使用 `<model-viewer>` 建立静态跨平台 AR

- 状态：已接受
- 日期：2026-08-26

## 背景

第一阶段需要尽快重复测试 IVD 仪器组合的材质、尺寸与空间关系，同时覆盖 iPhone 和 Android。此时不需要 Unity 交互系统，也不希望每次更换模型都重新由 AI 生成整套网页。

## 决策

采用 Google `<model-viewer>` 的本地构建文件作为静态查看器：

- 浏览器内使用 GLB 完成 360° 查看；
- Android 使用 Scene Viewer/WebXR；
- iPhone 使用预生成 USDZ 与 Quick Look；
- 模型配置集中在 JSON；
- 通过 `ar-scale="fixed"` 和单位缩放 1 锁定 1:1；
- 实际产品模型不进入公开 Git 仓库。

## 取舍

优点是实现简单、跨平台、模型更换成本低，且本地 vendoring 后不依赖演示现场访问 CDN。限制是各系统 AR 功能并不完全一致，无法提供 Unity 级别的部件交互、空间锚点管理和多人协作。

## 后果

静态评审先在本项目内迭代。需要稳定操作交互、多人同步或眼镜端 OpenXR 时，再迁移/重建到 Unity 项目，而不是继续扩张此网页的职责。
