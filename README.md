# IVD AR Web Review

面向实验室仪器组合方案的 Web 端静态评审程序。第一阶段基于 `<model-viewer>`，支持电脑/手机 360° 查看，以及 iPhone、Android 上的固定比例 1:1 AR 放置。

本阶段刻意不包含账号、数据库、模型在线上传、模块编排或操作交互；模型清单由本机服务自动扫描生成，便于后续重复使用。

## 功能范围

- 鼠标或触控旋转、缩放模型，进行 360° 外观检查。
- iPhone Safari 通过 Quick Look 加载 USDZ。
- Android Chrome 通过 Scene Viewer 或 WebXR 加载 GLB。
- `ar-scale="fixed"` 与 `scale="1 1 1"` 双重锁定，避免 AR 中误缩放。
- 通过 `?model=<id>` 打开指定测试方案。
- 自动扫描 `src/models/`，刷新页面即可切换新模型，无需编辑 JSON 或重新生成网页。
- GLB 加载完成后自动读取三维包围盒，显示宽、深、高尺寸。
- 局域网静态服务器绑定 `0.0.0.0`，手机连接同一 Wi-Fi 后可访问。
- 按GLB材质区域复制临时评审材质，调整颜色、粗糙度和金属度，并一键还原。

## 临时材质评审

模型载入后，右侧面板会列出GLB当前使用的材质区域。选择一个区域后：

1. 输入临时材质名称并点击“基于原材质新增”。
2. 调整颜色、粗糙度和金属度；同一原始材质覆盖的零件会一起变化。
3. 使用“还原当前区域”或“全部还原”恢复GLB默认材质。

调整只存在于当前网页内存，刷新页面、重新选择模型或重新启动页面后自动清除，不会修改Rhino、GLB或USDZ文件。

`<model-viewer>`无法直接提供Rhino图层树。本项目用GLB材质区域作为可操作“图层”：如果两个Rhino图层需要分别调节，应在导出前为它们分配不同且稳定的材质名称。

含Base Color贴图的标签、铭牌和屏幕在调色时会整体染色，面板会显示警告。临时调整可用于电脑和手机网页360°评审；当前使用独立USDZ的iPhone Quick Look以及重新下载原始GLB的Android Scene Viewer不会可靠继承这些修改。

## 快速开始

### 1. 准备模型

将同名的 GLB 和 USDZ 放到 `src/models/`，例如：

```text
src/models/分子POCT方案.glb
src/models/分子POCT方案.usdz
```

模型文件会被 Git 忽略，不会提交到公开仓库。文件名会直接作为模型下拉框中的名称；GLB 与 USDZ 必须使用相同文件名、原点、方向和真实尺寸，建模/导出单位统一为米。

只提供 GLB 时仍可进行电脑/手机 360° 查看和 Android AR，但不能进入 iPhone Quick Look。复制文件后刷新网页，服务器会实时重新扫描目录，不需要重启，也不需要通过 AI 生成场景。

`src/config/projects.json` 仅作为不支持扫描接口的旧式静态托管后备配置，本机局域网运行时无需编辑。

### 2. 启动

需要 Node.js 20 或更高版本，无需安装 npm 依赖。

```powershell
powershell -ExecutionPolicy Bypass -File .\start-lan.ps1
```

默认端口为 `3001`。也可指定端口：

```powershell
powershell -ExecutionPolicy Bypass -File .\start-lan.ps1 -Port 3002
```

终端会同时显示电脑地址和手机局域网地址。Windows 防火墙首次提示时允许“专用网络”访问。

## 手机测试

1. 手机和电脑连接同一局域网 Wi-Fi。
2. 关闭可能隔离局域网的手机 VPN/代理。
3. 手机浏览器输入终端显示的地址，例如 `http://10.18.67.41:3001/`。
4. 先确认 360° 模型加载完成，再点击“进入 1:1 AR”。

iPhone 推荐 Safari；Android 推荐 Chrome。设备与系统是否支持 ARKit/ARCore，仍决定 AR 按钮能否真正启动。

## 开发与验证

```bash
npm run check
npm test
git diff --check
```

源代码直接从 `src/` 提供，无需打包构建。主要结构：

```text
src/
├── index.html
├── app.js
├── styles.css
├── config/projects.json    # 仅作旧式静态托管后备
├── models/                 # 本地模型，Git 忽略
└── vendor/model-viewer.min.js
tools/model-catalog.mjs     # 自动发现同名 GLB/USDZ
tools/serve-lan.mjs
tests/
```

## 第三方组件

`src/vendor/model-viewer.min.js` 来自 Google `<model-viewer>` 项目，以 BSD-3-Clause 许可证发布；详见 `THIRD_PARTY_NOTICES.md`。选择本地副本是为了降低局域网演示对外部 CDN/Google 服务的依赖。

## 当前限制

- 目前只评审静态模型，不支持部件选择、开门、抽屉、标注或多人同步。
- 材质面板按GLB材质区域工作，不能恢复Rhino中未导出的图层层级。
- 网页的 1:1 取决于源模型单位、导出缩放、设备平面识别与 SLAM 误差。
- 自动尺寸是 GLB 场景包围盒结果，不等同于 Rhino 标注尺寸；隐藏在 GLB 中但仍参与场景的几何也可能被计算。
- 大型组合模型需要继续控制三角面、图元、纹理尺寸和文件体积，避免移动端卡顿。
