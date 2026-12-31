import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Leo, LeoLook } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { CameraRig } from "../../components/scenes/CameraRig";
import { CinematicFX, SoftboxKey, fxOn } from "../../components/scenes/Cinematic";
import { Lights } from "../../dev/LookSetup";
import { PartyRoom, Cactus, Dog, FallingConfetti, LongHair, Tiara2027 } from "../../components/scenes/PartySets";
import { PartyHat } from "../../components/scenes/CafeSet";
import { Beard, Moustache } from "../../components/scenes/LiftSets";
import { TitleCard } from "../../components/ui/TitleCard";
import { TimedCaptions } from "../../components/ui/TimedCaptions";
import { oswald } from "../../config/fonts";
import { V3 } from "../../components/characters/rig";
import { LeoExpression, BrainExpression } from "../../config/characters";
import { LINES, SCENES, T, COUNT } from "./script";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeIn = (x: number) => x * x * x;
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const backOut = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
const lerp3 = (a: V3, b: V3, x: number): V3 => [lerp(a[0], b[0], x), lerp(a[1], b[1], x), lerp(a[2], b[2], x)];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const inScene = (t: number, s: readonly [number, number]) => t >= s[0] && t < s[1];
const talking = (t: number, id: string, pad = 0) => {
  const L = LINES.find((l) => l.id === id)!;
  return t >= L.start - pad && t < L.start + L.dur + pad;
};
const toWorld = (pos: V3, rotY: number, l: V3): V3 => [
  pos[0] + l[0] * Math.cos(rotY) + l[2] * Math.sin(rotY),
  pos[1] + l[1],
  pos[2] - l[0] * Math.sin(rotY) + l[2] * Math.cos(rotY),
];

// ---------- cast ----------
const WOMAN_L: Partial<LeoLook> = { outfit: "shirt", top: "#E0457B", topShade: "#C23A69", skin: "#E8B48C", hair: "#2A1A14", hairStyle: "bun", pants: "#2B2B3A", shoe: "#C23A69" };
const MAN_L: Partial<LeoLook> = { outfit: "shirt", top: "#2E3A59", topShade: "#232D47", tie: "#E8B923", skin: "#C98E62", hair: "#3B2416", hairStyle: "slick", pants: "#2E3A59", shoe: "#1C1C1C" };
const GRAN: Partial<LeoLook> = { outfit: "shirt", top: "#8E5BA8", topShade: "#784A90", skin: "#F0C29A", hair: "#E9E6E1", hairStyle: "bun", glasses: "#6B4E3D", pants: "#5A4A6A", shoe: "#5A3A2A" };
const GRAMPS: Partial<LeoLook> = { outfit: "sweater", top: "#3F7A5A", topShade: "#33664A", knit: "#F2E6C8", skin: "#E2AE84", hair: "#D8D8DE", hairStyle: "bald", pants: "#4A4A55", shoe: "#2A2A2A" };
const OWNER: Partial<LeoLook> = { outfit: "shirt", top: "#F2B33D", topShade: "#D99B28", skin: "#8D5A3B", hair: "#1C1410", hairStyle: "slick", pants: "#3A4A5A", shoe: "#2A2A2A" };
const LONER: Partial<LeoLook> = { outfit: "shirt", top: "#2BB3A3", topShade: "#21968A", skin: "#F3C7A2", hair: "#B5562A", hairStyle: "bun", glasses: "#222222", pants: "#1E1E26", shoe: "#B5562A" };
const HOST: Partial<LeoLook> = { outfit: "shirt", top: "#3A7BD5", topShade: "#2F66B3", skin: "#E2AE84", hair: "#1C1C1C", hairStyle: "slick", glasses: "#E8B923", pants: "#2B2B3A", shoe: "#1C1C1C" };

type Cam = { pos: V3; target: V3; fov: number };
type Hands = { left: V3; right: V3; curl?: number; twist?: number };
type PersonState = {
  look?: Partial<LeoLook>;
  pos: V3;
  rotY: number;
  expr: LeoExpression;
  hands: Hands;
  headTurn?: number;
  headTilt?: number;
  blush?: number;
  stride?: number;
  strideAmp?: number;
  extra?: React.ReactNode;
};
const Person: React.FC<{ s: PersonState }> = ({ s }) => (
  <Leo
    position={s.pos}
    rotationY={s.rotY}
    look={s.look}
    pose="stand"
    holdingPhone={false}
    expression={s.expr}
    headTurn={s.headTurn ?? 0}
    headTilt={s.headTilt ?? 0}
    handTargets={s.hands}
    blush={s.blush ?? 0}
    stride={s.stride}
    strideAmp={s.strideAmp}
    headChildren={s.extra}
  />
);

const SIDES: Hands = { left: [-0.6, -0.12, 0.08], right: [0.6, -0.12, 0.08], curl: 0.45, twist: -Math.PI / 2 };
const PANIC: Hands = { left: [-0.75, 1.8, 0.3], right: [0.75, 1.8, 0.3], curl: 0.2 };
const HOLD_HANDS: Hands = { left: [-0.16, 0.62, 0.5], right: [0.16, 0.62, 0.5], curl: 0.85 };
const SWAY = (t: number): Hands => ({ left: [-0.42, 1.05 + Math.sin(t * 2.4) * 0.03, 0.55], right: [0.42, 1.05 + Math.sin(t * 2.4) * 0.03, 0.55], curl: 0.6 });
const REACH_DOWN: Hands = { left: [-0.62, 0.35, 0.75], right: [0.8, 0.3, 0.72], curl: 0.15, twist: 0 };
const ARMS_OPEN = (k: number): Hands => ({ left: [lerp(-0.6, -0.85, k), lerp(-0.12, 0.85, k), lerp(0.08, 0.45, k)], right: [lerp(0.6, 0.85, k), lerp(-0.12, 0.85, k), lerp(0.08, 0.45, k)], curl: 0.2, twist: 0 });
const RUN_ARMS = (ph: number): Hands => ({
  left: [-0.55, 0.45 + Math.sin(ph) * 0.2, 0.22 + Math.sin(ph) * 0.38],
  right: [0.55, 0.45 - Math.sin(ph) * 0.2, 0.22 - Math.sin(ph) * 0.38],
  curl: 0.75,
  twist: 0,
});
const HUG: Hands = { left: [-0.3, 0.55, 1.0], right: [0.3, 0.55, 1.0], curl: 0.6, twist: 0 };
const CATCH: Hands = { left: [-0.42, 0.75, 0.62], right: [0.42, 0.75, 0.62], curl: 0.5 };

const BR_SCALE = 1.1;
type BrainState = { pos: V3; expr: BrainExpression; alarm?: number; look?: V3; arms?: { left: V3; right: V3 }; armsUp?: boolean; shake?: number };
const BrainAt: React.FC<{ b: BrainState; t: number }> = ({ b, t }) => (
  <Brain
    position={[b.pos[0] + Math.sin(t * 63) * 0.03 * (b.shake ?? 0), b.pos[1] + Math.abs(Math.sin(t * 51)) * 0.03 * (b.shake ?? 0), b.pos[2]]}
    expression={b.expr}
    alarm={b.alarm ?? 0}
    look={b.look ?? [0, 0, 0]}
    arms={b.arms}
    armsUp={b.armsUp}
    scale={BR_SCALE}
  />
);
const ALARM_ARMS = (t: number) => ({ left: [-0.4, 0.5 + Math.sin(t * 30) * 0.05, 0.3] as V3, right: [0.4, 0.5 + Math.sin(t * 30 + 1) * 0.05, 0.3] as V3 });
const POINT_L = (t: number) => ({ left: [-0.68, 0.35 + Math.sin(t * 14) * 0.1, 0.35] as V3, right: [0.5, -0.3, 0.25] as V3 });
const POINT_DOWN = (t: number) => ({ left: [-0.5, -0.3, 0.25] as V3, right: [0.55, -0.45 + Math.sin(t * 14) * 0.08, 0.45] as V3 });

const Canvas3D: React.FC<{ cam: Cam; dof?: number; children: React.ReactNode }> = ({ cam, dof = 0, children }) => (
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 3, 12], fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, alpha: true }} flat shadows>
    {fxOn() ? <SoftboxKey /> : <Lights />}
    <CameraRig position={cam.pos} target={cam.target} fov={cam.fov} />
    {children}
    <CinematicFX focus={cam.target} dof={dof} />
  </ThreeCanvas>
);
const shakeCam = (cam: Cam, t: number, k: number): Cam =>
  k > 0 ? { ...cam, pos: add3(cam.pos, [Math.sin(t * 70) * 0.07 * k, Math.cos(t * 53) * 0.05 * k, 0]) } : cam;
const camLerp = (a: Cam, b: Cam, x: number): Cam => ({ pos: lerp3(a.pos, b.pos, x), target: lerp3(a.target, b.target, x), fov: lerp(a.fov, b.fov, x) });

// ---------- positions ----------
const LEO_C: V3 = [0, 1.8, 0.4];
const WL: V3 = [-2.32, 1.8, -0.7];
const ML: V3 = [-1.12, 1.8, -0.7];
const GR: V3 = [1.12, 1.8, -0.7];
const GP: V3 = [2.32, 1.8, -0.7];
const DOG0: V3 = [0.85, 0, 1.65];
const OWNER_P: V3 = [-2.6, 1.8, 1.1];
const CACTUS_P: V3 = [2.25, 0, 2.0];
const LEO_HUG: V3 = [2.2, 1.8, 1.38];
const LEO_HUG_ROT = -0.1;
const LONER_P: V3 = [-3.6, 1.8, -1.05];
const HOST_P: V3 = [3.75, 1.8, -1.6];
const RUN_Z = 1.9;
const LEO_MEET: V3 = [-0.25, 1.8, RUN_Z];
const LONER_MEET: V3 = [-1.75, 1.8, RUN_Z];
const BRAIN_C: V3 = [-0.78, 4.95, 0.9];

const CAM_COLD: Cam = { pos: [0, 3.75, 14.2], target: [0, 3.4, 0], fov: 30 };
const CAM_COLD_IN: Cam = { pos: [0, 3.75, 13.4], target: [0, 3.4, 0], fov: 30 };
const CAM_T1: Cam = { pos: [-1.72, 3.6, 8.8], target: [-1.72, 3.4, -0.7], fov: 30 };
const CAM_T2: Cam = { pos: [1.72, 3.6, 8.8], target: [1.72, 3.4, -0.7], fov: 30 };
const CAM_DOG: Cam = { pos: [0.1, 3.4, 11.2], target: [0.1, 3.1, 0.9], fov: 30 };
const CAM_RUN_DOG: Cam = { pos: [-1.15, 3.45, 14.6], target: [-1.15, 3.15, 1.0], fov: 30 };
const CAM_ANY: Cam = { pos: [0.1, 3.7, 9.8], target: [0.1, 3.45, 0.4], fov: 30 };
const CAM_CACTUS: Cam = { pos: [1.75, 3.45, 9.6], target: [1.85, 3.05, 1.6], fov: 30 };
const CAM_LONER: Cam = { pos: [-3.3, 3.55, 8.6], target: [-3.3, 3.3, -1.05], fov: 30 };
const CAM_LOCK: Cam = { pos: [2.0, 3.75, 7.6], target: [2.1, 3.55, 1.38], fov: 30 };
const CAM_RUN: Cam = { pos: [-1.0, 3.45, 14.4], target: [-1.0, 3.05, RUN_Z], fov: 30 };
const CAM_MEET: Cam = { pos: [-1.0, 3.6, 11.2], target: [-1.0, 3.3, RUN_Z], fov: 30 };
const CAM_SHAKE: Cam = { pos: [-0.6, 3.75, 10.3], target: [-0.6, 3.5, RUN_Z], fov: 30 };
const CAM_HOST: Cam = { pos: [3.25, 3.95, 8.6], target: [3.25, 3.85, -1.7], fov: 30 };

// ---------- the TV clock text ----------
const countAt = (t: number): string => {
  let n = "10";
  for (const [ct, c] of COUNT) if (t >= ct) n = c;
  return n;
};
const tvText = (t: number): { text: string; sub: string; flash: number } => {
  if (t >= T.tvBack) return { text: "10", sub: "COUNTDOWN", flash: Math.exp(-(t - T.tvBack) * 6) };
  if (t >= T.hny) return { text: "00:00", sub: "HAPPY 2027!", flash: Math.exp(-(t - T.hny) * 4) };
  return { text: countAt(t), sub: "COUNTDOWN", flash: 0 };
};

// ---------- the whole party, so every shot shows the same room ----------
type PartyOpts = {
  t: number;
  leo: PersonState;
  brain?: BrainState | null;
  dog?: { pos: V3; rotY: number; mode: "stand" | "run" | "held"; headTurn?: number; lean?: number } | null;
  owner?: PersonState | null;
  loner?: PersonState | null;
  host?: PersonState | null;
  couples?: boolean;
  confetti?: boolean;
  cactusSquash?: number;
  cactus?: boolean;
};
const LeoHat = () => <PartyHat />;
const Party: React.FC<{ o: PartyOpts }> = ({ o }) => {
  const { t } = o;
  const tv = tvText(t);
  const kiss = t >= T.hny ? 1 : 0;
  return (
    <>
      <PartyRoom t={t} tv={tv.text} tvSub={tv.sub} tvFlash={tv.flash} />
      {o.cactus !== false ? <Cactus position={CACTUS_P} squash={o.cactusSquash ?? 0} /> : null}
      {o.couples !== false ? (
        <>
          <Person s={{ look: WOMAN_L, pos: WL, rotY: 1.25, expr: "calm", hands: HOLD_HANDS, headTilt: -0.08, headTurn: 0, blush: 0.45, extra: <LongHair color="#2A1A14" /> }} />
          <Person s={{ look: MAN_L, pos: ML, rotY: -1.25, expr: "calm", hands: HOLD_HANDS, headTilt: -0.08, blush: 0.3 + kiss * 0.2 }} />
          <Person s={{ look: GRAN, pos: add3(GR, [Math.sin(t * 2.4) * 0.04, 0, 0]), rotY: 1.3, expr: "calm", hands: SWAY(t), headTilt: 0.05, blush: 0.3 }} />
          <Person s={{ look: GRAMPS, pos: add3(GP, [Math.sin(t * 2.4) * 0.04, 0, 0]), rotY: -1.3, expr: "calm", hands: SWAY(t + 0.4), headTilt: 0.05, extra: <Moustache color="#D8D8DE" /> }} />
        </>
      ) : null}
      {o.dog !== null ? <Dog t={t} position={o.dog?.pos ?? DOG0} rotY={o.dog?.rotY ?? -0.35} mode={o.dog?.mode ?? "stand"} headTurn={o.dog?.headTurn ?? 0} lean={o.dog?.lean ?? 0} /> : null}
      {o.owner ? <Person s={o.owner} /> : null}
      {o.loner ? <Person s={o.loner} /> : null}
      {o.host ? <Person s={o.host} /> : null}
      <Person s={o.leo} />
      {o.brain ? <BrainAt t={t} b={o.brain} /> : null}
      {o.confetti ? (
        <>
          <FallingConfetti t={t} t0={T.hny} center={[-0.6, 0, 1.4]} size={[7, 5]} n={170} seed={1} />
          <FallingConfetti t={t} t0={T.hny + 0.15} center={[-1.0, 0, 2.3]} size={[3.2, 1.6]} n={90} seed={2} y0={6.4} />
        </>
      ) : null}
    </>
  );
};

const ownerAt = (t: number): PersonState => ({ look: OWNER, pos: OWNER_P, rotY: 0.55, expr: "calm", hands: SIDES, extra: <Beard color="#1C1410" /> });
const lonerAt = (s: Partial<PersonState>): PersonState => ({
  look: LONER,
  pos: LONER_P,
  rotY: 0.3,
  expr: "calm",
  hands: { left: [-0.6, -0.12, 0.08], right: [0.22, 0.62, 0.55], curl: 0.85, twist: -Math.PI / 2 },
  blush: 0.3,
  extra: (
    <>
      <LongHair color="#B5562A" />
      <PartyHat />
    </>
  ),
  ...s,
});
const hostAt = (s: Partial<PersonState>): PersonState => ({ look: HOST, pos: HOST_P, rotY: -0.35, expr: "calm", hands: SIDES, extra: <Tiara2027 />, ...s });

// ---------- 2D overlays ----------
const BG = "#1E2A5A";

const Pop: React.FC<{ t: number; t0: number; t1?: number; x: number; y: number; text: string; size?: number; color?: string; bg?: string; rot?: number; wobble?: number }> = ({
  t,
  t0,
  t1 = 99,
  x,
  y,
  text,
  size = 80,
  color = "#111111",
  bg = "#FFFFFF",
  rot = -4,
  wobble = 0,
}) => {
  const g = t - t0;
  if (g < 0 || t > t1) return null;
  const s = backOut(clamp(g / 0.2));
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s), rotate: `${rot + Math.sin(g * 40) * wobble}deg` }}>
      <div
        style={{
          backgroundColor: bg,
          color,
          borderRadius: 40,
          padding: "14px 30px 18px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1,
          boxShadow: bg === "transparent" ? "none" : "0 10px 26px rgba(0,0,0,0.25)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// floating hearts over a couple
const Hearts: React.FC<{ t: number; t0: number; x: number; y: number; n?: number }> = ({ t, t0, x, y, n = 4 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const g = t - t0 - i * 0.14;
      if (g < 0) return null;
      const yy = y - g * 140;
      const xx = x + Math.sin(g * 5 + i * 2) * 40 + (i - (n - 1) / 2) * 48;
      return (
        <div key={i} style={{ position: "absolute", left: xx, top: yy, translate: "-50% -50%", fontSize: 64 + (i % 2) * 18, opacity: clamp(1.4 - g * 0.9), scale: String(backOut(clamp(g / 0.2))) }}>
          {i % 2 ? "💕" : "❤️"}
        </div>
      );
    })}
  </>
);

// the crowd's countdown: a big gold number that pops on every count
const CountBadge: React.FC<{ t: number; tStart?: number; value?: string; x?: number; y?: number }> = ({ t, tStart, value, x = 880, y = 500 }) => {
  let ct = 0;
  let v = "10";
  for (const [c, n] of COUNT) if (t >= c) { ct = c; v = n; }
  if (value !== undefined) { v = value; ct = tStart ?? 0; }
  const g = t - ct;
  const s = 1 + 0.55 * Math.exp(-g * 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s) }}>
      <div
        style={{
          width: 190,
          height: 190,
          borderRadius: 95,
          background: "radial-gradient(circle at 40% 35%, #FFF0A0 0%, #F2C230 45%, #C9900F 100%)",
          border: "8px solid #FFFFFF",
          boxShadow: "0 12px 30px rgba(0,0,0,0.35), 0 0 40px rgba(255,210,80,0.55)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 118,
          lineHeight: 1,
          color: "#1E1E26",
          paddingBottom: 10,
        }}
      >
        {v}
      </div>
    </div>
  );
};

const HnyBurst: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  if (t < t0 || t >= t1) return null;
  const g = t - t0;
  const s = backOut(clamp(g / 0.25));
  const out = 1 - easeIn(clamp((t - (t1 - 0.2)) / 0.2));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center", scale: String(s * out), rotate: `${-3 + Math.sin(g * 9) * 1.5}deg` }}>
      <div
        style={{
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 112,
          lineHeight: 1,
          color: "#FFD84D",
          textShadow: "0 0 26px rgba(255,200,60,0.9), 0 8px 0 #8A5A00, 0 12px 30px rgba(0,0,0,0.5)",
          whiteSpace: "nowrap",
        }}
      >
        🎉 HAPPY NEW YEAR! 🎉
      </div>
    </div>
  );
};

const RedPulse: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,0,0,0) 40%, rgba(220,20,20,0.55) 100%)", opacity: o }} />;

// the share card, near the turn
const ShareCard: React.FC<{ t: number; t0: number; t1: number; top?: number }> = ({ t, t0, t1, top = 1085 }) => {
  if (t < t0 || t >= t1) return null;
  const gIn = backOut(clamp((t - t0) / 0.25));
  const gOut = 1 - easeIn(clamp((t - (t1 - 0.18)) / 0.18));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", scale: String(gIn * gOut) }}>
      <div
        style={{
          backgroundColor: "#FFE14D",
          color: "#111111",
          borderRadius: 30,
          padding: "18px 38px 22px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 54,
          lineHeight: 1.12,
          textAlign: "center",
          rotate: `${-2 + Math.sin((t - t0) * 6) * 0.8}deg`,
          boxShadow: "0 12px 0 rgba(0,0,0,0.2), 0 18px 40px rgba(0,0,0,0.3)",
          maxWidth: 900,
        }}
      >
        📲 Send this to the friend
        <br />
        who'd hug a cactus at midnight 🌵
      </div>
    </div>
  );
};

// slow-motion bars during the run
const SlowMo: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  if (t < t0 || t >= t1) return null;
  const k = easeOut(clamp((t - t0) / 0.2)) * (1 - easeIn(clamp((t - (t1 - 0.15)) / 0.15)));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(255,220,240,0) 45%, rgba(255,160,200,0.45) 100%)", opacity: k }} />
    </AbsoluteFill>
  );
};

export const Episode11: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <EpisodeAt t={frame / fps} />;
};

// the cold-open frame (also the final shot and the cover): Leo alone between the two couples, TV on 10
const ColdFrame: React.FC<{ t: number; cam: Cam; brain: BrainState; leoExpr?: LeoExpression }> = ({ t, cam, brain, leoExpr = "frozen" }) => (
  <Canvas3D cam={cam}>
    <Party o={{ t, leo: { pos: LEO_C, rotY: 0, expr: leoExpr, hands: SIDES, headTilt: 0.02, extra: <LeoHat /> }, brain }} />
  </Canvas3D>
);

export const EpisodeAt: React.FC<{ t: number }> = ({ t }) => {
  let scene: React.ReactNode = null;
  const overlays: React.ReactNode[] = [];
  let showCount = t < T.hny;
  let badgeX = 880;

  if (inScene(t, SCENES.cold)) {
    const cam = camLerp(CAM_COLD, CAM_COLD_IN, easeInOut(seg(t, 0.0, 2.4)));
    scene = <ColdFrame t={t} cam={cam} brain={{ pos: BRAIN_C, expr: "alarm", alarm: 0.95, shake: 1, look: [0.3, -0.4, 0], arms: ALARM_ARMS(t) }} />;
    overlays.push(<RedPulse key="rp" o={0.16 + 0.12 * Math.sin(t * Math.PI * 4)} />);
  } else if (inScene(t, SCENES.taken1) || inScene(t, SCENES.taken2)) {
    const first = inScene(t, SCENES.taken1);
    const t0 = first ? SCENES.taken1[0] : SCENES.taken2[0];
    const from: Cam = first ? { pos: [-0.6, 3.65, 12.5], target: [-0.6, 3.4, 0] } as Cam : { pos: [0.6, 3.65, 12.5], target: [0.6, 3.4, 0] } as Cam;
    const to = first ? CAM_T1 : CAM_T2;
    const whip = easeOut(seg(t, t0, t0 + 0.22));
    const drift = seg(t, t0 + 0.22, t0 + 1.0);
    const cam = camLerp({ ...from, fov: 30 }, { ...to, pos: add3(to.pos, [0, 0, -0.3 * drift]) }, whip);
    scene = (
      <Canvas3D cam={cam}>
        <Party o={{ t, leo: { pos: LEO_C, rotY: first ? -0.5 : 0.5, expr: "frozen", hands: SIDES, headTurn: first ? -0.5 : 0.5, extra: <LeoHat /> }, dog: null, cactus: first }} />
      </Canvas3D>
    );
    overlays.push(<Hearts key="h" t={t} t0={t0 + 0.2} x={540} y={640} />);
  } else if (inScene(t, SCENES.dog)) {
    const g = easeOut(seg(t, 4.45, 6.75));
    const cam = camLerp(CAM_DOG, { ...CAM_DOG, pos: add3(CAM_DOG.pos, [0, 0, -0.6]) }, g);
    const reach = easeOut(seg(t, 5.0, 5.5));
    const leoHands: Hands = { left: lerp3(SIDES.left, REACH_DOWN.left, reach), right: lerp3(SIDES.right, REACH_DOWN.right, reach), curl: 0.2, twist: 0 };
    scene = (
      <Canvas3D cam={cam}>
        <Party
          o={{
            t,
            leo: { pos: LEO_C, rotY: 0.4 * reach, expr: talking(t, "b03_dog") && t > 5.5 ? "awkward_smile" : "frozen", hands: leoHands, headTilt: 0.32 * reach, headTurn: 0.15, extra: <LeoHat /> },
            brain: { pos: [-0.95, 3.95, 1.1], expr: "alarm", alarm: 0.55, shake: 0.6, look: [0.6, -0.6, 0], arms: POINT_DOWN(t) },
            dog: { pos: DOG0, rotY: -0.45, mode: "stand", headTurn: -0.2 },
            couples: true,
          }}
        />
      </Canvas3D>
    );
    overlays.push(<Pop key="dogq" t={t} t0={5.1} t1={6.7} x={880} y={960} text="🐶?" size={78} bg="transparent" rot={6} />);
  } else if (inScene(t, SCENES.dogrun)) {
    badgeX = 200;
    // the dog runs past Leo and leaps into its owner's arms
    const run = seg(t, T.dogGo, T.dogLeap);
    const leap = easeInOut(seg(t, T.dogLeap, T.dogLeap + 0.32));
    const held: V3 = toWorld(OWNER_P, 0.55, [0.05, -0.55, 0.6]);
    let dogPos: V3;
    let dogMode: "stand" | "run" | "held" = "run";
    let dogRot = -Math.PI / 2 - 0.15;
    if (t < T.dogGo) {
      dogPos = DOG0;
      dogMode = "stand";
      dogRot = -0.45;
    } else if (t < T.dogLeap) {
      dogPos = lerp3(DOG0, [-1.95, 0, 2.15], run);
      dogPos = [dogPos[0], 0, DOG0[2] + Math.sin(run * Math.PI) * 0.6];
    } else {
      const a: V3 = [-1.95, 0, 2.15];
      dogPos = lerp3(a, held, leap);
      dogPos = [dogPos[0], dogPos[1] + Math.sin(leap * Math.PI) * 0.8, dogPos[2]];
      dogMode = leap > 0.6 ? "held" : "run";
      dogRot = lerp(-Math.PI / 2 - 0.15, 0.55 + Math.PI - 1.3, leap);
    }
    const caught = t >= T.dogLeap + 0.25;
    const ownerHands: Hands = t >= T.dogGo + 0.15 ? CATCH : SIDES;
    const cam = camLerp(CAM_RUN_DOG, { ...CAM_RUN_DOG, pos: add3(CAM_RUN_DOG.pos, [0, 0, -0.5]) }, easeOut(seg(t, 6.75, 8.75)));
    const sad = t >= 7.65;
    scene = (
      <Canvas3D cam={cam}>
        <Party
          o={{
            t,
            leo: { pos: LEO_C, rotY: 0.4, expr: sad ? "sad" : "frozen", hands: REACH_DOWN, headTilt: sad ? 0.25 : 0.2, headTurn: t >= T.dogGo ? lerp(0.15, -0.6, seg(t, T.dogGo, 7.45)) : 0.15, extra: <LeoHat /> },
            brain: { pos: [-0.8, 4.6, 0.9], expr: sad ? "sad" : "alarm", alarm: sad ? 0 : 0.5, shake: sad ? 0 : 0.5, look: [-0.6, -0.4, 0], arms: sad ? undefined : POINT_L(t) },
            dog: { pos: dogPos, rotY: dogRot, mode: dogMode, headTurn: caught ? Math.sin(t * 12) * 0.15 : 0 },
            owner: { ...ownerAt(t), hands: ownerHands, expr: caught ? "calm" : "awkward_smile", blush: caught ? 0.4 : 0, headTilt: caught ? 0.1 : 0 },
          }}
        />
      </Canvas3D>
    );
    if (caught) overlays.push(<Hearts key="hd" t={t} t0={T.dogLeap + 0.3} x={250} y={760} n={4} />);
  } else if (inScene(t, SCENES.anything)) {
    const spin = easeInOut(seg(t, 8.8, 9.9));
    const rot = 0.4 + spin * (Math.PI * 2 + 0.35);
    scene = (
      <Canvas3D cam={shakeCam(CAM_ANY, t, 0.25)}>
        <Party
          o={{
            t,
            leo: { pos: LEO_C, rotY: rot, expr: "panic", hands: PANIC, headTurn: 0.1, extra: <LeoHat /> },
            brain: { pos: [-0.75, 4.15, 1.3], expr: "alarm", alarm: 0.9, shake: 1, look: [0.5, -0.3, 0], arms: ALARM_ARMS(t) },
            dog: null,
          }}
        />
      </Canvas3D>
    );
    overlays.push(<RedPulse key="rp" o={0.14 + 0.1 * Math.sin(t * Math.PI * 4)} />);
  } else if (inScene(t, SCENES.cactus) || (inScene(t, SCENES.loner) && t < 11.95)) {
    // he lunges and hugs the cactus
    const lunge = easeOut(seg(t, 10.05, T.hug));
    const ouch = t >= 10.55;
    const k = Math.exp(-(t - 10.55) * 7) * (ouch ? 1 : 0);
    const pos = lerp3([1.0, 1.8, 0.8], LEO_HUG, lunge);
    const leoPos = add3(pos, [Math.sin(t * 60) * 0.03 * k, 0, 0]);
    const lonerPhase = t >= SCENES.loner[0];
    const cam = lonerPhase ? camLerp(CAM_CACTUS, { ...CAM_CACTUS, pos: add3(CAM_CACTUS.pos, [0, 0, 0.6]) }, easeOut(seg(t, 11.15, 11.95))) : shakeCam(CAM_CACTUS, t, k * 0.8);
    scene = (
      <Canvas3D cam={cam}>
        <Party
          o={{
            t,
            leo: {
              pos: leoPos,
              rotY: LEO_HUG_ROT,
              expr: ouch ? (t < 11.15 ? "shout" : "frozen") : "awkward_smile",
              hands: HUG,
              headTurn: lonerPhase ? -0.6 * easeOut(seg(t, 11.2, 11.55)) : 0,
              headTilt: 0.05,
              extra: <LeoHat />,
            },
            brain: lonerPhase
              ? { pos: [1.05, 3.9, 1.7], expr: "alarm", alarm: 0.6, shake: 0.7, look: [-0.7, -0.2, 0], arms: POINT_L(t) }
              : { pos: [1.05, 3.9, 1.7], expr: "alarm", alarm: ouch ? 0.85 : 0.35, shake: ouch ? 1 : 0.3, look: [0.6, -0.5, 0], arms: ALARM_ARMS(t) },
            dog: null,
            cactusSquash: ouch ? k : lunge,
          }}
        />
      </Canvas3D>
    );
    if (ouch && t < 11.15) overlays.push(<Pop key="ouch" t={t} t0={10.57} t1={11.15} x={760} y={700} text="🌵 OUCH!" size={78} bg="#2E9E5B" color="#FFFFFF" rot={8} wobble={0.6} />);
  } else if (inScene(t, SCENES.loner)) {
    if (t < T.lock) {
      // she is alone by the snack table, looking round, then sees him
      const look = t < 12.15 ? Math.sin((t - 11.95) * 9) * 0.45 : 0.55;
      const cam = camLerp(CAM_LONER, { ...CAM_LONER, pos: add3(CAM_LONER.pos, [0, 0, -0.7]) }, easeOut(seg(t, 11.95, T.lock)));
      scene = (
        <Canvas3D cam={cam} dof={0.5}>
          <Party o={{ t, leo: { pos: LEO_HUG, rotY: LEO_HUG_ROT, expr: "frozen", hands: HUG, extra: <LeoHat /> }, couples: false, loner: lonerAt({ headTurn: look, expr: t < 12.15 ? "calm" : "frozen" }), dog: null }} />
          <group position={toWorld(LONER_P, 0.3, [0.24, 0.62, 0.62])}>
            <mesh castShadow>
              <cylinderGeometry args={[0.1, 0.075, 0.26, 10]} />
              <meshStandardMaterial color="#E3262E" roughness={0.7} flatShading />
            </mesh>
          </group>
        </Canvas3D>
      );
    } else {
      // eye lock: Leo's close-up
      const cam = camLerp(CAM_LOCK, { ...CAM_LOCK, pos: add3(CAM_LOCK.pos, [0, 0, -0.6]) }, easeOut(seg(t, T.lock, 13.0)));
      scene = (
        <Canvas3D cam={cam} dof={0.6}>
          <Party o={{ t, leo: { pos: LEO_HUG, rotY: LEO_HUG_ROT, expr: "frozen", hands: HUG, headTurn: -0.55, extra: <LeoHat /> }, dog: null }} />
        </Canvas3D>
      );
      overlays.push(<Pop key="eyes" t={t} t0={T.lock + 0.05} t1={13.0} x={280} y={720} text="👀" size={110} bg="transparent" rot={-6} />);
    }
  } else if (inScene(t, SCENES.run)) {
    const g = 1 - Math.pow(1 - seg(t, 13.0, 14.9), 1.7);
    const leoP = lerp3([2.1, 1.8, RUN_Z], LEO_MEET, g);
    const lonP = lerp3([-4.1, 1.8, RUN_Z], LONER_MEET, g);
    const ph = t * 5.2;
    const cam = camLerp(CAM_RUN, { ...CAM_RUN, pos: add3(CAM_RUN.pos, [0, 0, -1.2]) }, easeInOut(seg(t, 13.0, 15.0)));
    const running = g < 0.97;
    scene = (
      <Canvas3D cam={cam}>
        <Party
          o={{
            t,
            leo: { pos: add3(leoP, [0, Math.abs(Math.sin(ph)) * 0.08, 0]), rotY: -1.35, expr: "awkward_smile", hands: running ? RUN_ARMS(ph) : SIDES, stride: running ? ph : undefined, strideAmp: 1.4, headTurn: 0.3, extra: <LeoHat /> },
            loner: lonerAt({ pos: add3(lonP, [0, Math.abs(Math.sin(ph + 1)) * 0.08, 0]), rotY: 1.35, expr: "calm", hands: running ? RUN_ARMS(ph + 1) : SIDES, stride: running ? ph + 1 : undefined, strideAmp: 1.4, headTurn: -0.3 }),
            dog: null,
            couples: false,
          }}
        />
      </Canvas3D>
    );
    overlays.push(<SlowMo key="sm" t={t} t0={13.0} t1={15.0} />);
  } else if (inScene(t, SCENES.meet) || inScene(t, SCENES.shake)) {
    const inShake = inScene(t, SCENES.shake);
    // ONE: arms come up for a hug; HAPPY NEW YEAR: confetti; then a firm handshake instead
    const open = easeOut(seg(t, 15.05, 15.45)) * (1 - easeInOut(seg(t, 15.95, T.shake0 + 0.1)));
    const shaking = t >= T.shake0 + 0.12;
    const sh = shaking ? Math.sin((t - T.shake0) * 15) * 0.07 : 0;
    const hs = easeOut(seg(t, T.shake0, T.shake0 + 0.2));
    const leoHands: Hands = t >= T.shake0
      ? { left: SIDES.left, right: lerp3(SIDES.right, [0.09, 0.9 + sh, 0.8], hs), curl: 0.7, twist: 0 }
      : ARMS_OPEN(open);
    const lonHands: Hands = t >= T.shake0
      ? { left: lerp3(SIDES.left, [-0.09, 0.9 + sh, 0.8], hs), right: SIDES.right, curl: 0.7, twist: 0 }
      : ARMS_OPEN(open);
    const cam = inShake
      ? shakeCam(CAM_SHAKE, t, t < 17.85 ? 0.35 : 0)
      : camLerp(CAM_MEET, { ...CAM_MEET, pos: add3(CAM_MEET.pos, [0, 0, -0.6]) }, easeOut(seg(t, 15.0, 17.55)));
    const leoExpr: LeoExpression = t < T.hny ? "awkward_smile" : t < T.shake0 ? "frozen" : inShake ? "frozen" : "awkward_smile";
    scene = (
      <Canvas3D cam={cam}>
        <Party
          o={{
            t,
            leo: { pos: LEO_MEET, rotY: -1.3, expr: leoExpr, hands: leoHands, headTurn: 0.35, extra: <LeoHat /> },
            loner: lonerAt({ pos: LONER_MEET, rotY: 1.3, expr: talking(t, "g01_hny", 0.05) ? "calm" : t < T.shake0 ? "frozen" : "calm", hands: lonHands, headTurn: -0.35 }),
            brain: inShake ? { pos: [0.3, 4.45, 2.2], expr: "alarm", alarm: 0.95, shake: 1, look: [-0.6, -0.5, 0], arms: ALARM_ARMS(t) } : null,
            dog: null,
            couples: false,
            confetti: t >= T.hny,
          }}
        />
      </Canvas3D>
    );
    overlays.push(<HnyBurst key="hny" t={t} t0={T.hny} t1={16.6} />);
    if (inShake) overlays.push(<RedPulse key="rp" o={0.14 + 0.1 * Math.sin(t * Math.PI * 4)} />);
  } else if (inScene(t, SCENES.host)) {
    const back = t >= T.tvBack;
    scene = (
      <Canvas3D cam={camLerp(CAM_HOST, { ...CAM_HOST, pos: add3(CAM_HOST.pos, [0, 0, -0.7]) }, easeOut(seg(t, 18.7, 20.35)))}>
        <Party
          o={{
            t,
            leo: { pos: LEO_MEET, rotY: -1.3, expr: "frozen", hands: SIDES, extra: <LeoHat /> },
            couples: false,
            cactus: false,
            dog: null,
            confetti: true,
            host: hostAt({
              expr: talking(t, "h01a_oops", 0.05) ? "awkward_smile" : back ? "calm" : "awkward_smile",
              hands: back
                ? { left: [-0.62, 1.2, 0.45], right: [0.6, -0.12, 0.08], curl: 0.85, twist: 0 }
                : { left: [-0.62, 1.2, 0.45], right: [0.28, 1.95, 0.35], curl: 0.6, twist: 0 },
              headTurn: back ? 0.1 : -0.25,
            }),
          }}
        />
        {/* the remote in his hand */}
        <group position={toWorld(HOST_P, -0.35, [-0.66, 1.22, 0.55])} rotation={[0.3, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.1, 0.06, 0.34]} />
            <meshStandardMaterial color="#1A1A1E" roughness={0.5} />
          </mesh>
        </group>
      </Canvas3D>
    );
    showCount = back;
    if (back) overlays.push(<Pop key="10" t={t} t0={T.tvBack} x={300} y={760} text="⏪ 10" size={86} bg="#1E1E26" color="#FFD84D" rot={-6} />);
  } else if (inScene(t, SCENES.final)) {
    const yell = t >= 20.43;
    scene = <ColdFrame t={t} cam={CAM_COLD} leoExpr={yell ? "panic" : "frozen"} brain={{ pos: BRAIN_C, expr: "alarm", alarm: 0.95, shake: 1, look: [0.3, -0.4, 0], arms: ALARM_ARMS(t) }} />;
    overlays.push(<RedPulse key="rp" o={0.18 + 0.14 * Math.sin(t * Math.PI * 4)} />);
    showCount = true;
  }

  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill>{scene}</AbsoluteFill>
      {overlays}
      {showCount ? (t >= T.tvBack ? <CountBadge t={t} value="10" tStart={T.tvBack} x={badgeX} /> : <CountBadge t={t} x={badgeX} />) : null}
      <ShareCard t={t} t0={T.share0} t1={T.share1} />
      <TitleCard text="New Year's Eve: the midnight hug" top={265} size={50} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Reel cover: the cold-open frame, title in the 3:4 grid-safe centre.
const COVER_T = 1.05;
export const Cover11: React.FC = () => (
  <AbsoluteFill style={{ background: BG }}>
    <AbsoluteFill>
      <ColdFrame t={COVER_T} cam={{ pos: [0, 3.7, 15.2], target: [0, 3.3, 0], fov: 30 }} brain={{ pos: BRAIN_C, expr: "alarm", alarm: 1, shake: 1, look: [0.3, -0.4, 0], arms: ALARM_ARMS(COVER_T) }} />
    </AbsoluteFill>
    <RedPulse o={0.2} />
    <CountBadge t={5} value="10" tStart={0} x={880} y={560} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1215, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 36,
          padding: "22px 46px 28px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 80,
          lineHeight: 1.06,
          color: "#111111",
          textAlign: "center",
          boxShadow: "0 14px 36px rgba(0,0,0,0.25)",
        }}
      >
        <span style={{ color: "#C9900F" }}>10 seconds to midnight</span>
        <br />
        and <span style={{ color: "#D7262E" }}>NOBODY</span> to hug
      </div>
    </div>
  </AbsoluteFill>
);
