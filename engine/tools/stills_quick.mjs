import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [comp, fxArg, ...times] = process.argv.slice(2);
const fx = fxArg === "fx";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { browserExecutable: "/usr/bin/google-chrome", chromiumOptions: { gl: "angle" } };
const inputProps = { fx };
const composition = await selectComposition({ serveUrl, id: comp, inputProps, ...opts });
for (const t of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(t) * composition.fps));
  const out = path.resolve(`out/ab/${comp}_${t}_${fx ? "fx" : "plain"}.png`);
  await renderStill({ composition, serveUrl, output: out, frame, inputProps, scale: 0.5, ...opts });
  console.log("ok", t);
}
