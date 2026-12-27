import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [comp, ...times] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { browserExecutable: "/usr/bin/google-chrome", chromiumOptions: { gl: "angle" } };
for (const fx of [false, true]) {
  const inputProps = { fx };
  const composition = await selectComposition({ serveUrl, id: comp, inputProps, ...opts });
  for (const t of times) {
    const frame = Math.round(parseFloat(t) * composition.fps);
    const out = path.resolve(`out/ab/${comp}_${t}_${fx ? "fx" : "plain"}.png`);
    const t0 = Date.now();
    await renderStill({ composition, serveUrl, output: out, frame, inputProps, ...opts });
    console.log("ok", fx ? "fx" : "plain", t, ((Date.now() - t0) / 1000).toFixed(1) + "s");
  }
}
