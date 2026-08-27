export const REVIEW_VARIANT_NAME = "IVD_REVIEW_SESSION";

function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value)));
}

function linearToSrgb(value) {
  const channel = clamp01(value);
  return channel <= 0.0031308
    ? channel * 12.92
    : 1.055 * channel ** (1 / 2.4) - 0.055;
}

function srgbToLinear(value) {
  const channel = clamp01(value);
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

export function linearRgbaToHex(rgba) {
  return `#${rgba
    .slice(0, 3)
    .map((channel) => Math.round(linearToSrgb(channel) * 255).toString(16).padStart(2, "0"))
    .join("")}`;
}

export function hexToLinearRgba(hex, alpha = 1) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!match) throw new Error("颜色必须是六位十六进制值");

  const rgb = [0, 2, 4].map((offset) =>
    srgbToLinear(Number.parseInt(match[1].slice(offset, offset + 2), 16) / 255),
  );
  return [...rgb, clamp01(alpha)];
}

function snapshot(material) {
  const pbr = material.pbrMetallicRoughness;
  return {
    baseColorFactor: [...pbr.baseColorFactor],
    metallicFactor: pbr.metallicFactor,
    roughnessFactor: pbr.roughnessFactor,
    hasBaseColorTexture: Boolean(pbr.baseColorTexture?.texture),
  };
}

export class MaterialReviewSession {
  constructor(viewer) {
    this.viewer = viewer;
    this.originals = [];
    this.defaults = new Map();
    this.reviewMaterials = new Map();
  }

  initialize() {
    this.viewer.variantName = null;
    this.originals = this.viewer.model.materials.filter((material) => material.isActive);
    this.defaults.clear();
    this.reviewMaterials.clear();

    for (const material of this.originals) {
      this.defaults.set(material.index, snapshot(material));
    }

    return this.originals;
  }

  getOriginal(index) {
    return this.originals.find((material) => material.index === Number(index)) || null;
  }

  getEditable(index) {
    return this.reviewMaterials.get(Number(index)) || null;
  }

  getDisplayState(index) {
    const numericIndex = Number(index);
    const material = this.getEditable(numericIndex) || this.getOriginal(numericIndex);
    const initial = this.defaults.get(numericIndex);
    if (!material || !initial) return null;

    const current = snapshot(material);
    return {
      material,
      initial,
      colorHex: linearRgbaToHex(current.baseColorFactor),
      metallicFactor: current.metallicFactor,
      roughnessFactor: current.roughnessFactor,
      hasBaseColorTexture: initial.hasBaseColorTexture,
      isReviewMaterial: this.reviewMaterials.has(numericIndex),
    };
  }

  createReviewMaterial(index, name) {
    const numericIndex = Number(index);
    const existing = this.getEditable(numericIndex);
    if (existing) return existing;

    const original = this.getOriginal(numericIndex);
    if (!original) throw new Error("未找到要复制的原始材质");

    const safeName = name.trim() || `${original.name || `Material_${numericIndex}`}_Review`;
    const reviewMaterial = this.viewer.model.createMaterialInstanceForVariant(
      original.index,
      safeName,
      REVIEW_VARIANT_NAME,
      true,
    );

    if (!reviewMaterial) throw new Error("当前材质未关联可编辑的模型区域");
    this.reviewMaterials.set(numericIndex, reviewMaterial);
    this.viewer.variantName = REVIEW_VARIANT_NAME;
    return reviewMaterial;
  }

  activate() {
    if (this.reviewMaterials.size > 0) this.viewer.variantName = REVIEW_VARIANT_NAME;
  }

  setColor(index, hex) {
    const material = this.requireEditable(index);
    const alpha = material.pbrMetallicRoughness.baseColorFactor[3] ?? 1;
    material.pbrMetallicRoughness.setBaseColorFactor(hexToLinearRgba(hex, alpha));
    this.activate();
  }

  setRoughness(index, value) {
    const material = this.requireEditable(index);
    material.pbrMetallicRoughness.setRoughnessFactor(clamp01(value));
    this.activate();
  }

  setMetallic(index, value) {
    const material = this.requireEditable(index);
    material.pbrMetallicRoughness.setMetallicFactor(clamp01(value));
    this.activate();
  }

  restoreMaterial(index) {
    const numericIndex = Number(index);
    const material = this.getEditable(numericIndex);
    const initial = this.defaults.get(numericIndex);
    if (!material || !initial) return false;

    material.pbrMetallicRoughness.setBaseColorFactor(initial.baseColorFactor);
    material.pbrMetallicRoughness.setRoughnessFactor(initial.roughnessFactor);
    material.pbrMetallicRoughness.setMetallicFactor(initial.metallicFactor);
    this.activate();
    return true;
  }

  restoreAll() {
    for (const index of this.reviewMaterials.keys()) this.restoreMaterial(index);
    this.viewer.variantName = null;
  }

  requireEditable(index) {
    const material = this.getEditable(index);
    if (!material) throw new Error("请先新增临时评审材质");
    return material;
  }
}
