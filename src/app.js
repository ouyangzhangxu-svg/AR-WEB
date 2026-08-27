import { MaterialReviewSession } from "./material-review.js";

const CATALOG_URL = "./api/models";
const LEGACY_CONFIG_URL = "./config/projects.json";

const viewer = document.querySelector("#reviewModel");
const projectSelect = document.querySelector("#projectSelect");
const title = document.querySelector("#modelTitle");
const description = document.querySelector("#modelDescription");
const dimensions = document.querySelector("#modelDimensions");
const status = document.querySelector("#viewerStatus");
const progressBar = document.querySelector("#loadProgressBar");

const materialRegionSelect = document.querySelector("#materialRegionSelect");
const materialCount = document.querySelector("#materialCount");
const materialSourceName = document.querySelector("#materialSourceName");
const reviewMaterialName = document.querySelector("#reviewMaterialName");
const createReviewMaterialButton = document.querySelector("#createReviewMaterial");
const materialControls = document.querySelector("#materialControls");
const materialColor = document.querySelector("#materialColor");
const materialColorValue = document.querySelector("#materialColorValue");
const materialRoughness = document.querySelector("#materialRoughness");
const materialRoughnessValue = document.querySelector("#materialRoughnessValue");
const materialMetallic = document.querySelector("#materialMetallic");
const materialMetallicValue = document.querySelector("#materialMetallicValue");
const textureWarning = document.querySelector("#textureWarning");
const restoreMaterialButton = document.querySelector("#restoreMaterial");
const restoreAllMaterialsButton = document.querySelector("#restoreAllMaterials");
const materialReviewStatus = document.querySelector("#materialReviewStatus");

let config;
let materialReviewSession;

function setStatus(message, state = "loading") {
  status.textContent = message;
  status.dataset.state = state;
}

function setMaterialStatus(message, state = "idle") {
  materialReviewStatus.textContent = message;
  materialReviewStatus.dataset.state = state;
}

function validateConfig(value) {
  if (!value || !Array.isArray(value.projects) || value.projects.length === 0) {
    throw new Error("配置中没有可用模型");
  }

  for (const project of value.projects) {
    if (!project.id || !project.name || !project.glb) {
      throw new Error("模型配置缺少 id、name 或 glb");
    }
    if (project.arScale !== "fixed" || project.unit !== "m") {
      throw new Error(`模型 ${project.id} 未按米制 1:1 固定比例配置`);
    }
  }

  return value;
}

function formatConfiguredDimensions(value) {
  if (!value) return "模型加载后自动测量…";
  const { width, depth, height } = value;
  if (![width, depth, height].every(Number.isFinite)) return "模型加载后自动测量…";
  return `${width} × ${depth} × ${height} m（宽 × 深 × 高）`;
}

function formatLength(value) {
  const fractionDigits = value >= 10 ? 2 : value >= 1 ? 3 : 4;
  return Number(value.toFixed(fractionDigits)).toString();
}

function measuredDimensionsLabel(value) {
  const { x, y, z } = value || {};
  if (![x, y, z].every((item) => Number.isFinite(item) && item > 0)) {
    throw new Error("模型没有可用的三维包围盒");
  }
  return `${formatLength(x)} × ${formatLength(z)} × ${formatLength(y)} m（宽 × 深 × 高，GLB自动测量）`;
}

function selectProjectId() {
  const requested = new URLSearchParams(window.location.search).get("model");
  const exists = config.projects.some((project) => project.id === requested);
  return exists ? requested : config.defaultProject || config.projects[0].id;
}

function updateUrl(projectId) {
  const url = new URL(window.location.href);
  url.searchParams.set("model", projectId);
  window.history.replaceState({}, "", url);
}

function resetMaterialPanel() {
  materialReviewSession = null;
  materialRegionSelect.disabled = true;
  materialRegionSelect.replaceChildren(new Option("模型载入后显示", ""));
  materialCount.textContent = "0 个区域";
  materialSourceName.textContent = "—";
  reviewMaterialName.value = "";
  reviewMaterialName.disabled = true;
  createReviewMaterialButton.disabled = true;
  materialControls.disabled = true;
  restoreMaterialButton.disabled = true;
  restoreAllMaterialsButton.disabled = true;
  textureWarning.hidden = true;
  setMaterialStatus("调整仅在当前网页会话生效，不会写回Rhino或模型文件。");
}

function applyProject(projectId) {
  const project = config.projects.find((item) => item.id === projectId);
  if (!project) return;

  resetMaterialPanel();
  projectSelect.value = project.id;
  title.textContent = project.name;
  description.textContent = project.description || "静态外观与空间尺度评审";
  dimensions.textContent = formatConfiguredDimensions(project.dimensionsM);
  document.title = `${project.name} · IVD AR Review`;

  viewer.alt = `${project.name} 三维评审模型`;
  viewer.setAttribute("ar-scale", "fixed");
  viewer.setAttribute("scale", "1 1 1");
  viewer.setAttribute("src", project.glb);

  if (project.usdz) {
    viewer.setAttribute("ios-src", project.usdz);
  } else {
    viewer.removeAttribute("ios-src");
  }

  progressBar.style.transform = "scaleX(0)";
  setStatus("正在加载模型…");
  updateUrl(project.id);
}

function populateProjectSelect() {
  projectSelect.replaceChildren(
    ...config.projects.map((project) => {
      const option = document.createElement("option");
      option.value = project.id;
      option.textContent = project.name;
      return option;
    }),
  );
}

function materialLabel(material) {
  return material.name?.trim() || `未命名材质 #${material.index}`;
}

function selectedMaterialIndex() {
  return Number(materialRegionSelect.value);
}

function suggestedReviewName(material) {
  return `${materialLabel(material)}_Review_01`;
}

function syncMaterialControls() {
  if (!materialReviewSession) return;

  const index = selectedMaterialIndex();
  const original = materialReviewSession.getOriginal(index);
  const state = materialReviewSession.getDisplayState(index);
  if (!original || !state) return;

  materialSourceName.textContent = materialLabel(original);
  materialColor.value = state.colorHex;
  materialColorValue.value = state.colorHex.toUpperCase();
  materialRoughness.value = state.roughnessFactor;
  materialRoughnessValue.value = Number(state.roughnessFactor).toFixed(2);
  materialMetallic.value = state.metallicFactor;
  materialMetallicValue.value = Number(state.metallicFactor).toFixed(2);
  textureWarning.hidden = !state.hasBaseColorTexture;

  if (state.isReviewMaterial) {
    reviewMaterialName.value = state.material.name || suggestedReviewName(original);
    reviewMaterialName.disabled = true;
    createReviewMaterialButton.disabled = true;
    createReviewMaterialButton.textContent = "已新增临时材质";
    materialControls.disabled = false;
    restoreMaterialButton.disabled = false;
  } else {
    reviewMaterialName.value = suggestedReviewName(original);
    reviewMaterialName.disabled = false;
    createReviewMaterialButton.disabled = false;
    createReviewMaterialButton.textContent = "基于原材质新增";
    materialControls.disabled = true;
    restoreMaterialButton.disabled = true;
  }

  restoreAllMaterialsButton.disabled = materialReviewSession.reviewMaterials.size === 0;
}

function initializeMaterialPanel() {
  materialReviewSession = new MaterialReviewSession(viewer);
  const materials = materialReviewSession.initialize();

  if (materials.length === 0) {
    resetMaterialPanel();
    setMaterialStatus("当前模型没有可调整的活动材质区域。", "error");
    return;
  }

  materialRegionSelect.replaceChildren(
    ...materials.map((material) => {
      const option = document.createElement("option");
      option.value = material.index;
      option.textContent = materialLabel(material);
      return option;
    }),
  );
  materialRegionSelect.disabled = false;
  materialCount.textContent = `${materials.length} 个区域`;
  setMaterialStatus("选择区域并基于原材质新增；所有调整只保存在当前网页会话。", "ready");
  syncMaterialControls();
}

function updateReviewMaterial(update) {
  if (!materialReviewSession) return;
  try {
    update(selectedMaterialIndex());
    setMaterialStatus("临时材质已更新；刷新页面或点击还原即可清除。", "ready");
  } catch (error) {
    setMaterialStatus(error.message, "error");
  }
}

viewer.addEventListener("progress", (event) => {
  const progress = Math.max(0, Math.min(1, event.detail.totalProgress || 0));
  progressBar.style.transform = `scaleX(${progress})`;
  setStatus(`模型加载中 ${Math.round(progress * 100)}%…`);
});

viewer.addEventListener("load", () => {
  progressBar.style.transform = "scaleX(1)";
  setStatus("模型已就绪：可旋转查看，或进入 1:1 AR。", "ready");
  try {
    dimensions.textContent = measuredDimensionsLabel(viewer.getDimensions());
  } catch (error) {
    dimensions.textContent = "自动测量失败";
    console.error(error);
  }
  initializeMaterialPanel();
});

viewer.addEventListener("error", () => {
  setStatus("模型加载失败，请检查 models 目录及局域网连接。", "error");
  resetMaterialPanel();
});

viewer.addEventListener("ar-status", (event) => {
  const messages = {
    "session-started": "AR 已启动，请缓慢扫描地面。",
    "object-placed": "模型已按 1:1 放置，可开始空间评审。",
    failed: "此设备或浏览器未能启动 AR，请检查兼容性。",
    "not-presenting": "已退出 AR，可继续 360° 查看。",
  };
  const message = messages[event.detail.status];
  if (message) setStatus(message, event.detail.status === "failed" ? "error" : "ready");
});

projectSelect.addEventListener("change", () => applyProject(projectSelect.value));

materialRegionSelect.addEventListener("change", () => {
  syncMaterialControls();
  setMaterialStatus("已切换材质区域。", "ready");
});

createReviewMaterialButton.addEventListener("click", () => {
  try {
    materialReviewSession.createReviewMaterial(
      selectedMaterialIndex(),
      reviewMaterialName.value,
    );
    syncMaterialControls();
    setMaterialStatus("已从原材质复制临时材质，现在可以调整参数。", "ready");
  } catch (error) {
    setMaterialStatus(error.message, "error");
  }
});

materialColor.addEventListener("input", () => {
  materialColorValue.value = materialColor.value.toUpperCase();
  updateReviewMaterial((index) => materialReviewSession.setColor(index, materialColor.value));
});

materialRoughness.addEventListener("input", () => {
  materialRoughnessValue.value = Number(materialRoughness.value).toFixed(2);
  updateReviewMaterial((index) =>
    materialReviewSession.setRoughness(index, materialRoughness.value),
  );
});

materialMetallic.addEventListener("input", () => {
  materialMetallicValue.value = Number(materialMetallic.value).toFixed(2);
  updateReviewMaterial((index) =>
    materialReviewSession.setMetallic(index, materialMetallic.value),
  );
});

restoreMaterialButton.addEventListener("click", () => {
  if (!materialReviewSession?.restoreMaterial(selectedMaterialIndex())) return;
  syncMaterialControls();
  setMaterialStatus("当前区域已恢复原始颜色、粗糙度和金属度。", "ready");
});

restoreAllMaterialsButton.addEventListener("click", () => {
  materialReviewSession?.restoreAll();
  syncMaterialControls();
  setMaterialStatus("全部区域已切回模型默认材质。", "ready");
});

window.addEventListener("offline", () => {
  setStatus("网络已断开；已加载内容仍可查看，AR 重新载入可能失败。", "error");
});

async function initialize() {
  try {
    let response = await fetch(CATALOG_URL, { cache: "no-store" });
    if (!response.ok) {
      response = await fetch(LEGACY_CONFIG_URL, { cache: "no-store" });
    }
    if (!response.ok) throw new Error(`模型清单请求失败：${response.status}`);
    config = validateConfig(await response.json());
    populateProjectSelect();
    applyProject(selectProjectId());
  } catch (error) {
    console.error(error);
    title.textContent = "无法读取评审方案";
    setStatus(`初始化失败：${error.message}`, "error");
  }
}

initialize();
