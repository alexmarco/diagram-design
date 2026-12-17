import path from "node:path";
import { readExcalidraw } from "../../scripts/read_excalidraw.js";
import { exportFiles } from "./export-files.js";

const exportPage = new URL("./export-page.js", import.meta.url);

/**
 * Renders an .excalidraw file to a PNG and an SVG with a local Chrome.
 * The SVG is written beside the PNG with the same base name.
 */
export async function renderExcalidrawFile(inputPath, { outputPath, scale, maxWidth }) {
  const diagram = readExcalidraw(inputPath);
  if (diagram.elements.length === 0) throw new Error("The elements array is empty — nothing to render");
  const { dir, name } = path.parse(inputPath);
  const outputBase = outputPath ? outputPath.replace(/\.(png|svg)$/i, "") : path.join(dir, name);
  return exportFiles(exportPage, [diagram, { scale, maxWidth }], outputBase);
}
