# 本机模型目录

此目录中的产品模型不提交到公开 GitHub 仓库。

本阶段测试文件：

- `test-1-mobile.glb`：网页与 Android AR 使用。
- `test-1-mobile.usdz`：iPhone Safari Quick Look 使用。

添加模型时，同时在 `src/config/projects.json` 中增加一条配置。模型必须以米为单位导出，且配置保持 `arScale: "fixed"`、`scale: [1, 1, 1]`。
