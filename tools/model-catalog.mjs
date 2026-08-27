import { readdir } from "node:fs/promises";
import { extname } from "node:path";

function modelStem(fileName) {
  return fileName.slice(0, -extname(fileName).length);
}

function normalizedProjectId(stem, fallbackIndex) {
  const withoutExportSuffix = stem.replace(/(?:[-_\s]+(?:mobile|optimized))$/i, "");
  const normalized = withoutExportSuffix
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[\s_.]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return normalized || `model-${fallbackIndex + 1}`;
}

function uniqueProjectId(stem, index, usedIds) {
  const baseId = normalizedProjectId(stem, index);
  let id = baseId;
  let suffix = 2;

  while (usedIds.has(id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  usedIds.add(id);
  return id;
}

function modelUrl(fileName) {
  return `./models/${encodeURIComponent(fileName)}`;
}

export function createModelCatalog(fileNames) {
  const files = fileNames
    .filter((fileName) => typeof fileName === "string")
    .sort((left, right) => left.localeCompare(right, "zh-CN", { sensitivity: "base" }));
  const usdzByStem = new Map(
    files
      .filter((fileName) => extname(fileName).toLowerCase() === ".usdz")
      .map((fileName) => [modelStem(fileName).toLocaleLowerCase("en-US"), fileName]),
  );
  const usedIds = new Set();
  const projects = files
    .filter((fileName) => extname(fileName).toLowerCase() === ".glb")
    .map((glbFileName, index) => {
      const stem = modelStem(glbFileName);
      const usdzFileName = usdzByStem.get(stem.toLocaleLowerCase("en-US"));

      return {
        id: uniqueProjectId(stem, index, usedIds),
        name: stem.replace(/(?:[-_\s]+(?:mobile|optimized))$/i, ""),
        description: usdzFileName
          ? "从本机 models 目录自动发现，支持网页查看与双平台 AR。"
          : "从本机 models 目录自动发现；尚未找到同名 USDZ，iPhone AR 不可用。",
        glb: modelUrl(glbFileName),
        ...(usdzFileName ? { usdz: modelUrl(usdzFileName) } : {}),
        unit: "m",
        arScale: "fixed",
        scale: [1, 1, 1],
        dimensionsM: null,
        autoDiscovered: true,
      };
    });

  return {
    schemaVersion: 2,
    source: "models-directory",
    defaultProject: projects.find((project) => project.id === "test-1")?.id || projects[0]?.id || null,
    projects,
  };
}

export async function scanModelsDirectory(modelsDirectory) {
  const entries = await readdir(modelsDirectory, { withFileTypes: true });
  return createModelCatalog(entries.filter((entry) => entry.isFile()).map((entry) => entry.name));
}
