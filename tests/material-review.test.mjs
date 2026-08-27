import assert from "node:assert/strict";
import test from "node:test";

import {
  MaterialReviewSession,
  REVIEW_VARIANT_NAME,
  hexToLinearRgba,
  linearRgbaToHex,
} from "../src/material-review.js";

function makePbr({ color = [0.25, 0.25, 0.25, 1], metallic = 0, roughness = 0.5 } = {}) {
  return {
    baseColorFactor: [...color],
    metallicFactor: metallic,
    roughnessFactor: roughness,
    baseColorTexture: null,
    setBaseColorFactor(value) {
      this.baseColorFactor = [...value];
    },
    setMetallicFactor(value) {
      this.metallicFactor = Number(value);
    },
    setRoughnessFactor(value) {
      this.roughnessFactor = Number(value);
    },
  };
}

function makeMaterial(index, name, settings) {
  return {
    index,
    name,
    isActive: true,
    pbrMetallicRoughness: makePbr(settings),
  };
}

function makeViewer() {
  const materials = [
    makeMaterial(0, "White", { color: [0.5, 0.5, 0.5, 0.7], roughness: 0.6 }),
    makeMaterial(1, "Metal", { metallic: 1, roughness: 0.3 }),
  ];
  const calls = [];

  const viewer = {
    variantName: null,
    model: {
      materials,
      createMaterialInstanceForVariant(index, name, variant, activate) {
        calls.push({ index, name, variant, activate });
        const original = materials.find((material) => material.index === index);
        return makeMaterial(100 + index, name, {
          color: original.pbrMetallicRoughness.baseColorFactor,
          metallic: original.pbrMetallicRoughness.metallicFactor,
          roughness: original.pbrMetallicRoughness.roughnessFactor,
        });
      },
    },
  };

  return { viewer, calls };
}

test("sRGB十六进制颜色与线性PBR颜色可以往返转换", () => {
  const linear = hexToLinearRgba("#808080", 0.4);
  assert.ok(Math.abs(linear[0] - 0.21586) < 0.0001);
  assert.equal(linear[3], 0.4);
  assert.equal(linearRgbaToHex(linear), "#808080");
});

test("基于原材质创建同一评审变体中的临时材质", () => {
  const { viewer, calls } = makeViewer();
  const session = new MaterialReviewSession(viewer);
  assert.equal(session.initialize().length, 2);

  const review = session.createReviewMaterial(0, "White_Review_01");
  assert.equal(review.name, "White_Review_01");
  assert.deepEqual(calls[0], {
    index: 0,
    name: "White_Review_01",
    variant: REVIEW_VARIANT_NAME,
    activate: true,
  });
  assert.equal(viewer.variantName, REVIEW_VARIANT_NAME);
});

test("临时调色保留透明度，并可按区域或全部还原", () => {
  const { viewer } = makeViewer();
  const session = new MaterialReviewSession(viewer);
  session.initialize();
  const review = session.createReviewMaterial(0, "White_Review_01");

  session.setColor(0, "#ffffff");
  session.setRoughness(0, 0.2);
  session.setMetallic(0, 0.4);
  assert.deepEqual(review.pbrMetallicRoughness.baseColorFactor, [1, 1, 1, 0.7]);
  assert.equal(review.pbrMetallicRoughness.roughnessFactor, 0.2);
  assert.equal(review.pbrMetallicRoughness.metallicFactor, 0.4);

  assert.equal(session.restoreMaterial(0), true);
  assert.deepEqual(review.pbrMetallicRoughness.baseColorFactor, [0.5, 0.5, 0.5, 0.7]);
  assert.equal(review.pbrMetallicRoughness.roughnessFactor, 0.6);
  assert.equal(review.pbrMetallicRoughness.metallicFactor, 0);

  session.restoreAll();
  assert.equal(viewer.variantName, null);
});
