import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const html = await readFile(new URL("../src/index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../src/app.js", import.meta.url), "utf8");
const server = await readFile(new URL("../tools/serve-lan.mjs", import.meta.url), "utf8");

test("页面使用本地 model-viewer 并启用双平台 AR", () => {
  assert.match(html, /src="\.\/vendor\/model-viewer\.min\.js"/);
  assert.match(html, /ar-modes="webxr scene-viewer quick-look"/);
  assert.match(html, /ar-scale="fixed"/);
  assert.match(html, /scale="1 1 1"/);
  assert.match(html, /slot="ar-button"/);
});

test("运行时代码再次锁定 1:1 配置", () => {
  assert.match(app, /setAttribute\("ar-scale", "fixed"\)/);
  assert.match(app, /setAttribute\("scale", "1 1 1"\)/);
  assert.match(app, /setAttribute\("ios-src", project\.usdz\)/);
  assert.match(app, /viewer\.getDimensions\(\)/);
  assert.match(app, /GLB自动测量/);
});

test("页面提供临时材质区域选择、新增和还原控件", () => {
  for (const id of [
    "materialRegionSelect",
    "reviewMaterialName",
    "createReviewMaterial",
    "materialColor",
    "materialRoughness",
    "materialMetallic",
    "restoreMaterial",
    "restoreAllMaterials",
  ]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(app, /new MaterialReviewSession\(viewer\)/);
  assert.match(app, /createReviewMaterial\(/);
  assert.match(app, /restoreAll\(\)/);
});

test("局域网服务器绑定所有网卡并提供 AR 文件 MIME", () => {
  assert.match(server, /const HOST = "0\.0\.0\.0"/);
  assert.match(server, /"\.glb": "model\/gltf-binary"/);
  assert.match(server, /"\.usdz": "model\/vnd\.usdz\+zip"/);
  assert.match(server, /pathname === "\/api\/models"/);
  assert.match(server, /scanModelsDirectory\(MODELS_DIRECTORY\)/);
});
