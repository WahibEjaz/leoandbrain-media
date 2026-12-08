import React from "react";
import { montserrat } from "../../config/fonts";

export type ChatMsg = {
  from: "me" | "them";
  text?: string; // plain text
  lines?: number; // fake long text: number of grey bars
  dots?: number; // typing indicator, 0..1 animation phase
  appear: number; // 0..1 pop-in progress
  emphasizePeriod?: number; // 0..1 pulse on the final period
};

const bubbleBase: React.CSSProperties = {
  borderRadius: 34,
  padding: "18px 26px",
  fontFamily: montserrat.fontFamily,
  fontWeight: 800,
  boxShadow: "0 8px 0 rgba(0,0,0,0.12)",
};

// A floating phone-style message thread (right side of the frame).
export const ChatThread: React.FC<{ msgs: ChatMsg[]; x: number; y: number; width: number; scroll?: number }> = ({
  msgs,
  x,
  y,
  width,
  scroll = 0,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width, display: "flex", flexDirection: "column", gap: 18, translate: `0 ${-scroll}px` }}>
    {msgs.map((m, i) => {
      const me = m.from === "me";
      const a = Math.max(0, Math.min(1, m.appear));
      if (a <= 0) return null;
      const pop = a < 1 ? 0.6 + 0.55 * a - 0.15 * Math.sin(a * Math.PI) : 1;
      const style: React.CSSProperties = {
        ...bubbleBase,
        alignSelf: me ? "flex-end" : "flex-start",
        backgroundColor: me ? "#3B82F6" : "#E5E7EB",
        color: me ? "#FFFFFF" : "#111827",
        opacity: Math.min(1, a * 2),
        scale: String(pop),
        transformOrigin: me ? "100% 100%" : "0% 100%",
        maxWidth: width * 0.86,
      };
      if (m.lines) {
        return (
          <div key={i} style={{ ...style, display: "flex", flexDirection: "column", gap: 10, width: width * 0.8 }}>
            {Array.from({ length: m.lines }).map((_, k) => (
              <div key={k} style={{ height: 13, borderRadius: 7, backgroundColor: "rgba(255,255,255,0.55)", width: `${k % 3 === 2 ? 62 : k % 3 === 1 ? 88 : 96}%` }} />
            ))}
          </div>
        );
      }
      if (m.dots !== undefined) {
        return (
          <div key={i} style={{ ...style, display: "flex", gap: 12, padding: "26px 30px" }}>
            {[0, 1, 2].map((k) => (
              <div
                key={k}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: "#6B7280",
                  translate: `0 ${-10 * Math.max(0, Math.sin((m.dots! * 2 - k * 0.22) * Math.PI))}px`,
                }}
              />
            ))}
          </div>
        );
      }
      const txt = m.text ?? "";
      const ep = m.emphasizePeriod ?? 0;
      const endsWithPeriod = txt.endsWith(".") && ep > 0;
      const body = endsWithPeriod ? txt.slice(0, -1) : txt;
      const big = txt.length <= 4;
      return (
        <div key={i} style={{ ...style, fontSize: big ? 96 : 44, lineHeight: big ? 1 : 1.15, padding: big ? "22px 40px 30px" : style.padding }}>
          {body}
          {endsWithPeriod ? (
            <span style={{ display: "inline-block", scale: String(1 + ep * 0.8), color: ep > 0.3 ? "#B91C1C" : undefined }}>.</span>
          ) : null}
        </div>
      );
    })}
  </div>
);
