import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [comp, ...times] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { browserExecutable: "/usr/bin/google-chrome", chromiumOptions: { gl: "angle" } };
const composition = await selectComposition({ serveUrl, id: comp, ...opts });
for (const t of times) {
  const frame = Math.round(parseFloat(t) * composition.fps);
  const out = path.resolve(`out/${comp}_${t}.png`);
  await renderStill({ composition, serveUrl, output: out, frame, ...opts });
  console.log("ok", t, out);
}
