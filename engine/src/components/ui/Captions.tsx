import React from "react";
import { THEME } from "../../config/theme";
import { barlowSemi } from "../../config/fonts";

export type CaptionWord = { text: string; highlight?: boolean; visible?: number; pop?: number };

// Burned-in captions in the reference style: heavy white italic caps with a soft dark edge,
// and a red box behind the key word.
export const Captions: React.FC<{ words: CaptionWord[]; top?: number }> = ({
  words,
  top = THEME.layout.captionTop,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left: THEME.layout.safeSide + 40,
      right: THEME.layout.safeSide + 40,
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      columnGap: 16,
      rowGap: 6,
    }}
  >
    {words.map((w, i) => (
      <span
        key={i}
        style={{
          fontFamily: barlowSemi.fontFamily,
          fontWeight: 800,
          fontStyle: "italic",
          fontSize: THEME.typography.fontSizeCaptions,
          lineHeight: 1.08,
          letterSpacing: 0.5,
          textTransform: "uppercase",
          color: THEME.colors.captionText,
          textShadow: "0 0 3px rgba(0,0,0,0.85), 0 3px 6px rgba(0,0,0,0.55)",
          backgroundColor: w.highlight ? THEME.colors.captionHighlight : "transparent",
          padding: w.highlight ? "0 10px" : 0,
          borderRadius: 6,
          opacity: w.visible ?? 1,
          scale: String(1 + (w.pop ?? 0)),
          display: "inline-block",
        }}
      >
        {w.text}
      </span>
    ))}
  </div>
);
