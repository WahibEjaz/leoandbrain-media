import React from "react";
import { THEME } from "../../config/theme";
import { montserrat } from "../../config/fonts";

// A big text-message bubble shown on screen. "theirs" = grey, left tail; "mine" = teal, right tail.
export const ChatBubble: React.FC<{
  text: string;
  from: "theirs" | "mine";
  x: number;
  y: number;
  fontSize?: number;
  scale?: number;
  opacity?: number;
  label?: string;
}> = ({ text, from, x, y, fontSize = 110, scale = 1, opacity = 1, label }) => {
  const theirs = from === "theirs";
  const bg = theirs ? THEME.colors.chatTheirs : THEME.colors.chatMine;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        scale: String(scale),
        transformOrigin: theirs ? "0% 100%" : "100% 100%",
      }}
    >
      {label ? (
        <div
          style={{
            fontFamily: montserrat.fontFamily,
            fontWeight: 800,
            fontSize: 30,
            color: "#4A5568",
            marginBottom: 10,
            marginLeft: theirs ? 18 : 0,
            textAlign: theirs ? "left" : "right",
          }}
        >
          {label}
        </div>
      ) : null}
      <div style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            bottom: -6,
            [theirs ? "left" : "right"]: -10,
            width: fontSize * 0.42,
            height: fontSize * 0.42,
            backgroundColor: bg,
            borderRadius: theirs ? "0 0 0 60%" : "0 0 60% 0",
          }}
        />
        <div
          style={{
            position: "relative",
            backgroundColor: bg,
            color: theirs ? "#1A202C" : "#FFFFFF",
            fontFamily: montserrat.fontFamily,
            fontWeight: 800,
            fontSize,
            lineHeight: 1,
            padding: `${fontSize * 0.28}px ${fontSize * 0.46}px ${fontSize * 0.34}px`,
            borderRadius: fontSize * 0.5,
            boxShadow: "0 12px 0 rgba(26, 32, 44, 0.14)",
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};
