import React from "react";
import { Captions, CaptionWord } from "./Captions";

type Line = { start: number; dur: number; chunks: string[][] };

const weight = (w: string) => {
  const clean = w.replace(/\*/g, "");
  let k = clean.length + 2;
  if (clean.endsWith("...")) k += 6;
  else if (/[.!?]$/.test(clean)) k += 3;
  else if (clean.endsWith(",")) k += 2;
  return k;
};

// Word-by-word captions: each line's words are spread over its audio by length,
// shown a chunk (2 to 4 words) at a time. *word* = highlighted.
export const TimedCaptions: React.FC<{ t: number; lines: Line[]; top?: number; hold?: number }> = ({ t, lines, top, hold = 0.35 }) => {
  for (let li = 0; li < lines.length; li++) {
    const L = lines[li];
    const words = L.chunks.flat();
    const total = words.reduce((a, w) => a + weight(w), 0);
    const starts: number[] = [];
    let acc = 0;
    for (const w of words) {
      starts.push(L.start + (acc / total) * L.dur);
      acc += weight(w);
    }
    const nextStart = li + 1 < lines.length ? lines[li + 1].start : Infinity;
    const end = Math.min(L.start + L.dur + hold, nextStart);
    if (t < L.start || t >= end) continue;
    let idx = 0;
    for (let c = 0; c < L.chunks.length; c++) {
      const cStart = starts[idx];
      const cEnd = c + 1 < L.chunks.length ? starts[idx + L.chunks[c].length] : end;
      if (t >= cStart && t < cEnd) {
        const cw: CaptionWord[] = L.chunks[c].map((w, k) => {
          const s = starts[idx + k];
          const vis = t >= s ? 1 : 0;
          const pop = vis ? 0.22 * Math.max(0, 1 - (t - s) / 0.12) : 0;
          const hl = w.startsWith("*") && w.endsWith("*");
          return { text: w.replace(/\*/g, ""), highlight: hl, visible: vis, pop };
        });
        // merge consecutive highlighted words into one red box
        const merged: CaptionWord[] = [];
        for (const w of cw) {
          const last = merged[merged.length - 1];
          if (last && last.highlight && w.highlight && w.visible) {
            last.text += " " + w.text;
            last.pop = Math.max(last.pop ?? 0, w.pop ?? 0);
          } else merged.push({ ...w });
        }
        return <Captions words={merged} top={top} />;
      }
      idx += L.chunks[c].length;
    }
  }
  return null;
};
