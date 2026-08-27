import assert from "node:assert/strict";
import test from "node:test";
import { createModelCatalog } from "../tools/model-catalog.mjs";

test("自动发现GLB并配对同名USDZ", () => {
  const catalog = createModelCatalog([
    "POCT1.usdz",
    "notes.txt",
    "test-1-mobile.glb",
    "POCT1.glb",
    "test-1-mobile.usdz",
  ]);

  assert.equal(catalog.schemaVersion, 2);
  assert.equal(catalog.source, "models-directory");
  assert.equal(catalog.projects.length, 2);
  assert.equal(catalog.defaultProject, "test-1");

  const poct = catalog.projects.find((project) => project.id === "poct1");
  assert.equal(poct.name, "POCT1");
  assert.equal(poct.glb, "./models/POCT1.glb");
  assert.equal(poct.usdz, "./models/POCT1.usdz");
  assert.equal(poct.unit, "m");
  assert.equal(poct.arScale, "fixed");
  assert.deepEqual(poct.scale, [1, 1, 1]);
  assert.equal(poct.dimensionsM, null);
});

test("中文文件名可作为名称和URL参数", () => {
  const catalog = createModelCatalog(["分子 POCT 方案.glb", "分子 POCT 方案.usdz"]);
  const [project] = catalog.projects;

  assert.equal(project.id, "分子-poct-方案");
  assert.equal(project.name, "分子 POCT 方案");
  assert.equal(project.glb, `./models/${encodeURIComponent("分子 POCT 方案.glb")}`);
  assert.equal(project.usdz, `./models/${encodeURIComponent("分子 POCT 方案.usdz")}`);
});

test("没有同名USDZ时仍提供网页GLB并标明iPhone限制", () => {
  const catalog = createModelCatalog(["analyzer.glb", "other.usdz"]);
  const [project] = catalog.projects;

  assert.equal(project.id, "analyzer");
  assert.equal(project.usdz, undefined);
  assert.match(project.description, /iPhone AR 不可用/);
});

test("忽略不受支持文件并为重名ID生成唯一后缀", () => {
  const catalog = createModelCatalog([
    "cabinet-mobile.glb",
    "cabinet-optimized.glb",
    "cabinet.usdz",
    "only-usdz.usdz",
    ".gitkeep",
  ]);

  assert.deepEqual(
    catalog.projects.map((project) => project.id),
    ["cabinet", "cabinet-2"],
  );
});
