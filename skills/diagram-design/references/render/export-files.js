import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { findBrowser } from "./find-browser.js";
import { launchBrowser } from "./devtools.js";

// Each browser entry point exports renderDiagram and returns SVG and base64 PNG.
export async function exportFiles(page, renderArgs, outputBase) {
  const browserPath = findBrowser();
  const bundle = await build({
    entryPoints: [fileURLToPath(page)],
    bundle: true,
    format: "iife",
    globalName: "DiagramExport",
    platform: "browser",
    write: false,
    logLevel: "silent",
  });
  const browser = await launchBrowser(browserPath);
  let exported;
  try {
    exported = await browser.evaluate(
      `${bundle.outputFiles[0].text}\nDiagramExport.renderDiagram(...${JSON.stringify(renderArgs)});`,
    );
  } finally {
    await browser.close();
  }
  const svgPath = `${outputBase}.svg`;
  const pngPath = `${outputBase}.png`;
  await mkdir(dirname(outputBase), { recursive: true });
  await writeFile(svgPath, exported.svg);
  await writeFile(pngPath, Buffer.from(exported.pngBase64, "base64"));
  return { svgPath, pngPath };
}
