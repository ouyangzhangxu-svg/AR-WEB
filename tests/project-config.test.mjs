import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const config = JSON.parse(
  await readFile(new URL("../src/config/projects.json", import.meta.url), "utf8"),
);

test("模型配置包含有效的默认项目", () => {
  assert.equal(config.schemaVersion, 1);
  assert.ok(Array.isArray(config.projects));
  assert.ok(config.projects.length > 0);
  assert.ok(config.projects.some((project) => project.id === config.defaultProject));
});

test("每个模型都保持米制 1:1 固定比例", () => {
  for (const project of config.projects) {
    assert.match(project.id, /^[a-z0-9][a-z0-9-]*$/);
    assert.ok(project.name);
    assert.equal(project.unit, "m");
    assert.equal(project.arScale, "fixed");
    assert.deepEqual(project.scale, [1, 1, 1]);
    assert.match(project.glb, /^\.\/models\/.+\.glb$/i);
    if (project.usdz) assert.match(project.usdz, /^\.\/models\/.+\.usdz$/i);
  }
});

test("标注尺寸均为正数", () => {
  for (const project of config.projects) {
    assert.ok(project.dimensionsM);
    for (const key of ["width", "depth", "height"]) {
      assert.ok(Number.isFinite(project.dimensionsM[key]));
      assert.ok(project.dimensionsM[key] > 0);
    }
  }
});
