import React from "react";
import { THEME } from "../../config/theme";
import { oswald } from "../../config/fonts";

// Episode title as a clean white rounded card (reference style), kept on screen for late joiners.
export const TitleCard: React.FC<{ text: string; top?: number; scale?: number; opacity?: number; size?: number }> = ({
  text,
  top = THEME.layout.titleTop,
  scale = 1,
  opacity = 1,
  size = THEME.typography.fontSizeTitle,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
      opacity,
      scale: String(scale),
    }}
  >
    <div
      style={{
        backgroundColor: THEME.colors.titleBubble,
        color: THEME.colors.titleText,
        fontFamily: oswald.fontFamily,
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.08,
        padding: `${size * 0.22}px ${size * 0.48}px ${size * 0.27}px`,
        borderRadius: size * 0.36,
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.22)",
        textAlign: "center",
        maxWidth: 860,
      }}
    >
      {text}
    </div>
  </div>
);
