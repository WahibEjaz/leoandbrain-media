import React from "react";
import { oswald } from "../../config/fonts";

export type Card = { x: number; y: number; w: number; h: number; rot: number; text: string; sub?: string; appear: number; big?: boolean; swamp?: boolean };
export type Str = { from: [number, number]; to: [number, number]; progress: number };

const Pin: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: 14, background: "radial-gradient(circle at 35% 35%, #FF8A80, #D32F2F 60%, #8E1B1B)", boxShadow: "0 4px 6px rgba(0,0,0,0.35)" }} />
);

const SwampDoodle: React.FC = () => (
  <svg width="170" height="110" viewBox="0 0 170 110">
    <ellipse cx="85" cy="80" rx="78" ry="22" fill="#4E7D3A" />
    <ellipse cx="85" cy="78" rx="60" ry="14" fill="#6FA24F" />
    {[20, 34, 140, 152].map((x) => (
      <rect key={x} x={x} y={30} width={5} height={48} rx={2} fill="#3B5E2B" />
    ))}
    {[22, 36, 142, 154].map((x) => (
      <ellipse key={x} cx={x} cy={30} rx={6} ry={12} fill="#7A4E2D" />
    ))}
    <text x="85" y="58" textAnchor="middle" fontSize="34">🐸</text>
  </svg>
);

// Conspiracy board (screen-space, drawn under the 3D layer).
export const Corkboard: React.FC<{ top: number; height: number; cards: Card[]; strings: Str[]; slide: number }> = ({
  top,
  height,
  cards,
  strings,
  slide,
}) => (
  <div style={{ position: "absolute", left: 60, right: 60, top, height, translate: `0 ${(1 - slide) * -1400}px` }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 22,
        border: "22px solid #8B5A2B",
        background: "radial-gradient(circle at 30% 20%, #D9A066 0%, #C68B52 45%, #B67A44 100%)",
        boxShadow: "0 24px 40px rgba(0,0,0,0.35), inset 0 0 40px rgba(0,0,0,0.25)",
      }}
    />
    <svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%">
      {strings.map((s, i) => {
        const p = Math.max(0, Math.min(1, s.progress));
        if (p <= 0) return null;
        const x2 = s.from[0] + (s.to[0] - s.from[0]) * p;
        const y2 = s.from[1] + (s.to[1] - s.from[1]) * p;
        return <line key={i} x1={s.from[0]} y1={s.from[1]} x2={x2} y2={y2} stroke="#E11D2E" strokeWidth={7} strokeLinecap="round" />;
      })}
    </svg>
    {cards.map((c, i) => {
      const a = Math.max(0, Math.min(1, c.appear));
      if (a <= 0) return null;
      const s = a < 1 ? 1.6 - 0.6 * a : 1;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: c.x - c.w / 2,
            top: c.y - c.h / 2,
            width: c.w,
            height: c.h,
            rotate: `${c.rot}deg`,
            scale: String(s),
            opacity: Math.min(1, a * 1.5),
            backgroundColor: c.swamp ? "#FFF8E1" : "#FFFFFF",
            boxShadow: "0 10px 18px rgba(0,0,0,0.3)",
            borderRadius: 6,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: oswald.fontFamily,
            fontWeight: 600,
            color: "#1F2937",
            textAlign: "center",
            padding: 10,
            boxSizing: "border-box",
          }}
        >
          {c.swamp ? <SwampDoodle /> : null}
          <div style={{ fontSize: c.big ? 92 : 40, lineHeight: 1.05 }}>{c.text}</div>
          {c.sub ? <div style={{ fontSize: 28, color: "#6B7280", marginTop: 6 }}>{c.sub}</div> : null}
          <Pin x={c.w / 2} y={6} />
        </div>
      );
    })}
  </div>
);
