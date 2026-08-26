const CONFIG_URL = "./config/projects.json";

const viewer = document.querySelector("#reviewModel");
const projectSelect = document.querySelector("#projectSelect");
const title = document.querySelector("#modelTitle");
const description = document.querySelector("#modelDescription");
const dimensions = document.querySelector("#modelDimensions");
const status = document.querySelector("#viewerStatus");
const progressBar = document.querySelector("#loadProgressBar");

let config;

function setStatus(message, state = "loading") {
  status.textContent = message;
  status.dataset.state = state;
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

function formatDimensions(value) {
  if (!value) return "未标注";
  const { width, depth, height } = value;
  if (![width, depth, height].every(Number.isFinite)) return "未标注";
  return `${width} × ${depth} × ${height} m（宽 × 深 × 高）`;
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

function applyProject(projectId) {
  const project = config.projects.find((item) => item.id === projectId);
  if (!project) return;

  projectSelect.value = project.id;
  title.textContent = project.name;
  description.textContent = project.description || "静态外观与空间尺度评审";
  dimensions.textContent = formatDimensions(project.dimensionsM);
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

viewer.addEventListener("progress", (event) => {
  const progress = Math.max(0, Math.min(1, event.detail.totalProgress || 0));
  progressBar.style.transform = `scaleX(${progress})`;
  setStatus(`模型加载中 ${Math.round(progress * 100)}%…`);
});

viewer.addEventListener("load", () => {
  progressBar.style.transform = "scaleX(1)";
  setStatus("模型已就绪：可旋转查看，或进入 1:1 AR。", "ready");
});

viewer.addEventListener("error", () => {
  setStatus("模型加载失败，请检查 models 目录及局域网连接。", "error");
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

window.addEventListener("offline", () => {
  setStatus("网络已断开；已加载内容仍可查看，AR 重新载入可能失败。", "error");
});

async function initialize() {
  try {
    const response = await fetch(CONFIG_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`配置请求失败：${response.status}`);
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
