import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadPacifico } from "@remotion/google-fonts/Pacifico";
import { Leo, LeoLook, handFrame } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { CameraRig } from "../../components/scenes/CameraRig";
import { Lights } from "../../dev/LookSetup";
import { RoomScene } from "../../components/scenes/RoomScene";
import { ChristmasTree } from "../../components/scenes/XmasSets";
import {
  FrontPorch,
  DoorInside,
  LETTERBOX_Y,
  Cat,
  GiftBox,
  LumpyParcel,
  GiftBow,
  Potato,
  Remote,
  WrapTable,
  WRAP_TABLE_Y,
  PaperScraps,
  SantaHat,
} from "../../components/scenes/GiftSets";
import { TitleCard } from "../../components/ui/TitleCard";
import { TimedCaptions } from "../../components/ui/TimedCaptions";
import { oswald } from "../../config/fonts";
import { V3 } from "../../components/characters/rig";
import { LeoExpression, BrainExpression } from "../../config/characters";
import { LINES, SCENES, T } from "./script";

const pacifico = loadPacifico("normal", { weights: ["400"], subsets: ["latin"] });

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
// body space -> world for a character at pos turned by rotY
const toWorld = (pos: V3, rotY: number, l: V3): V3 => [
  pos[0] + l[0] * Math.cos(rotY) + l[2] * Math.sin(rotY),
  pos[1] + l[1],
  pos[2] - l[0] * Math.sin(rotY) + l[2] * Math.cos(rotY),
];

// ---------- cast ----------
const NORA: Partial<LeoLook> = {
  outfit: "sweater",
  top: "#2E7D4F",
  topShade: "#246A41",
  knit: "#F7F2E8",
  skin: "#E8B48A",
  hair: "#3B2418",
  hairStyle: "pony",
  pants: "#3A3F4B",
  shoe: "#7A4B32",
};
// shoulder-length hair (head space) so Nora reads clearly at phone size
const LongHair: React.FC<{ color: string }> = ({ color }) => (
  <group>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.56, -0.32, -0.08]} rotation={[0, 0, sd * -0.08]} scale={[0.5, 1.55, 0.9]} castShadow>
        <icosahedronGeometry args={[0.3, 1]} />
        <meshStandardMaterial color={color} flatShading roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[0, -0.3, -0.36]} scale={[1.55, 1.45, 0.7]} castShadow>
      <icosahedronGeometry args={[0.4, 1]} />
      <meshStandardMaterial color={color} flatShading roughness={0.8} />
    </mesh>
  </group>
);
const NoraHead: React.FC = () => (
  <group>
    <LongHair color={NORA.hair!} />
    <SantaHat />
  </group>
);
// what ends up on Leo's head after the wrapping frenzy: a bow and a strip of tape on his cheek
const LeoWrapped: React.FC = () => (
  <group>
    <group position={[0.18, 0.6, 0.12]} rotation={[0.25, 0, -0.3]}>
      <GiftBow scale={1.25} />
    </group>
    <mesh position={[0.3, -0.12, 0.515]} rotation={[0.1, 0.53, -0.5]}>
      <boxGeometry args={[0.34, 0.09, 0.015]} />
      <meshStandardMaterial color="#F3EEDD" transparent opacity={0.9} roughness={0.3} />
    </mesh>
  </group>
);

type Cam = { pos: V3; target: V3; fov: number };
type Hands = { left: V3; right: V3; curl?: number; twist?: number };
const SIDES: Hands = { left: [-0.6, -0.12, 0.08], right: [0.6, -0.12, 0.08], curl: 0.45, twist: -Math.PI / 2 };
const CLASP: Hands = { left: [-0.16, 0.28, 0.55], right: [0.16, 0.28, 0.55], curl: 0.75 };
const HOLD_GIFT: Hands = { left: [-0.3, 0.72, 0.66], right: [0.3, 0.72, 0.66], curl: 0.85 };
const HOLD_PARCEL: Hands = { left: [-0.55, 0.85, 0.78], right: [0.55, 0.85, 0.78], curl: 0.8 };
const GIFT_LOCAL: V3 = [0, 0.78, 0.8];
const PARCEL_LOCAL: V3 = [0, 0.98, 1.08];
const PANIC: Hands = { left: [-0.75, 1.8, 0.3], right: [0.75, 1.8, 0.3], curl: 0.2 };

type PersonState = {
  look?: Partial<LeoLook>;
  pos: V3;
  rotY: number;
  expr: LeoExpression;
  hands: Hands;
  headTurn?: number;
  headTilt?: number;
  blush?: number;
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
    headChildren={s.extra}
  />
);

const BR_SCALE = 1.15;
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
const POINT_ARMS = (t: number) => ({ left: [-0.68, -0.3, 0.25] as V3, right: [0.62, 0.35 + Math.sin(t * 14) * 0.1, 0.35] as V3 });
const EYES_ARMS = { left: [-0.2, 0.1, 0.58] as V3, right: [0.2, 0.1, 0.58] as V3 };

const Canvas3D: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 3, 12], fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, alpha: true }} flat shadows>
    <Lights />
    <CameraRig position={cam.pos} target={cam.target} fov={cam.fov} />
    {children}
  </ThreeCanvas>
);
const shakeCam = (cam: Cam, t: number, k: number): Cam =>
  k > 0 ? { ...cam, pos: add3(cam.pos, [Math.sin(t * 70) * 0.07 * k, Math.cos(t * 53) * 0.05 * k, 0]) } : cam;

// ---------- the doorstep ----------
const LEO_DOOR: V3 = [-0.8, 1.8, 0.05];
const LEO_ROT = 0.35;
const NORA_P: V3 = [0.95, 1.8, 0.95];
const NORA_ROT = -0.5;
const CAT_P: V3 = [0.12, 0, 1.85];
const BRAIN_DOOR: V3 = [-0.7, 5.1, 0.45];
const BRAIN_MINDS: V3 = [-1.85, 4.6, 0.7];
const CAM_TWO: Cam = { pos: [0.05, 3.75, 13.2], target: [0.05, 3.55, 0], fov: 30 };
const CAM_TWO_IN: Cam = { pos: [0.0, 3.8, 12.4], target: [0.0, 3.6, 0], fov: 30 };
const CAM_MINDS: Cam = { pos: [-0.9, 3.95, 10.6], target: [-0.95, 3.35, 0], fov: 30 };
const CAM_NORA: Cam = { pos: [2.2, 3.95, 10.8], target: [1.0, 3.35, 0.95], fov: 30 };
const CAM_CAT: Cam = { pos: [0.5, 1.0, 6.0], target: [0.15, 0.6, 1.85], fov: 30 };

type Holding = "gift" | "parcel" | null;
type PorchProps = {
  t: number;
  cam: Cam;
  open: number;
  swing?: number;
  leo: Omit<PersonState, "look" | "rotY"> & { rotY?: number; wrapped?: boolean };
  leoHolds?: Holding;
  nora: { expr: LeoExpression; hands: Hands; headTurn?: number; headTilt?: number };
  noraHolds?: Holding;
  floating?: { pos: V3; scale: number } | null; // the parcel in flight (world space)
  brain?: BrainState | null;
  cat: { headUp: number; gift: boolean; blink?: number };
  scraps?: { t0: number; t1: number; origin: V3 } | null;
};
const PorchShot: React.FC<PorchProps> = ({ t, cam, open, swing = 0, leo, leoHolds = null, nora, noraHolds = null, floating = null, brain = null, cat, scraps = null }) => {
  const leoRot = leo.rotY ?? LEO_ROT;
  return (
    <Canvas3D cam={cam}>
      <FrontPorch open={open} t={t} swing={swing} />
      <Person s={{ ...leo, rotY: leoRot, extra: leo.wrapped ? <LeoWrapped /> : undefined }} />
      {leoHolds === "gift" ? <GiftBox position={toWorld(leo.pos, leoRot, GIFT_LOCAL)} rotation={[0, leoRot, 0]} /> : null}
      {leoHolds === "parcel" ? <LumpyParcel position={toWorld(leo.pos, leoRot, PARCEL_LOCAL)} rotation={[0, leoRot, 0]} scale={0.72} /> : null}
      <Person s={{ look: NORA, pos: NORA_P, rotY: NORA_ROT, expr: nora.expr, hands: nora.hands, headTurn: nora.headTurn, headTilt: nora.headTilt, extra: <NoraHead /> }} />
      {noraHolds === "gift" ? <GiftBox position={toWorld(NORA_P, NORA_ROT, [0, 0.74, 0.76])} rotation={[0, NORA_ROT, 0]} /> : null}
      {noraHolds === "parcel" ? <LumpyParcel position={toWorld(NORA_P, NORA_ROT, PARCEL_LOCAL)} rotation={[0, NORA_ROT, 0]} scale={0.72} /> : null}
      {floating ? <LumpyParcel position={floating.pos} rotation={[0, lerp(LEO_ROT, NORA_ROT, 0.5), 0]} scale={floating.scale} /> : null}
      <Cat position={CAT_P} rotY={-0.15} headUp={cat.headUp} gift={cat.gift} blink={cat.blink ?? 0} t={t} />
      {scraps ? <PaperScraps origin={scraps.origin} t={t} t0={scraps.t0} t1={scraps.t1} n={24} spread={1.1} seed={7} lift={0.45} /> : null}
      {brain ? <BrainAt t={t} b={brain} /> : null}
    </Canvas3D>
  );
};

// ---------- inside Leo's flat ----------
const LEO_ROOM: V3 = [0, 1.8, 1.3];
const BRAIN_ROOM: V3 = [1.1, 4.85, 1.6];
const CAM_ROOM: Cam = { pos: [0.3, 4.1, 11.2], target: [0.3, 3.95, 1.3], fov: 30 };
const CAM_ITEM: Cam = { pos: [0.35, 4.15, 10.2], target: [0.3, 3.95, 1.3], fov: 30 };
const LEO_WRAP: V3 = [0, 1.8, 1.0];
const TABLE_P: V3 = [0, 0, 2.15];
const CAM_WRAP: Cam = { pos: [0.2, 4.2, 11.4], target: [0.2, 3.7, 1.4], fov: 30 };
const CAM_REPLY: Cam = { pos: [0.35, 4.3, 9.6], target: [0.3, 3.85, 1.0], fov: 30 };
const BRAIN_WRAP: V3 = [0.95, 4.75, 1.3];

const Room: React.FC<{ t: number; children: React.ReactNode; cam: Cam }> = ({ t, children, cam }) => (
  <Canvas3D cam={cam}>
    <RoomScene />
    <ChristmasTree position={[-1.45, 0, -0.5]} t={t} scale={0.75} />
    {children}
  </Canvas3D>
);

// ---------- 2D overlays ----------
const NIGHT_BG = "linear-gradient(180deg, #0B1530 0%, #1A2B52 60%, #22345A 100%)";
const ROOM_BG = "#4F8DEA";

const NightSky: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT_BG }}>
    {Array.from({ length: 26 }).map((_, i) => {
      const r = (k: number) => {
        const x = Math.sin((i + k) * 91.7 + 17.3) * 43758.5453;
        return x - Math.floor(x);
      };
      return <div key={i} style={{ position: "absolute", left: r(1) * 1080, top: r(2) * 240, width: 4 + r(3) * 4, height: 4 + r(3) * 4, borderRadius: "50%", backgroundColor: "#FFFFFF", opacity: 0.5 + r(4) * 0.5 }} />;
    })}
    <div style={{ position: "absolute", left: 860, top: 40, width: 110, height: 110, borderRadius: "50%", backgroundColor: "#FFF6D8", boxShadow: "0 0 60px rgba(255,246,216,0.6)" }} />
  </AbsoluteFill>
);

const Snowfall: React.FC<{ t: number; n?: number }> = ({ t, n = 30 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: n }).map((_, i) => {
      const r = (k: number) => {
        const x = Math.sin((i + k) * 127.1 + 311.7) * 43758.5453;
        return x - Math.floor(x);
      };
      const sp = 110 + r(1) * 140;
      const y = ((r(2) * 2100 + t * sp) % 2100) - 100;
      const x = r(3) * 1080 + Math.sin(t * 1.5 + i) * 20;
      const size = 7 + r(4) * 12;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", backgroundColor: "#FFFFFF", opacity: 0.8 }} />;
    })}
  </AbsoluteFill>
);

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

const RedPulse: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,0,0,0) 40%, rgba(220,20,20,0.55) 100%)", opacity: o }} />;

// the share card, near the turn
const ShareCard: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  if (t < t0 || t >= t1) return null;
  const gIn = backOut(clamp((t - t0) / 0.25));
  const gOut = 1 - easeIn(clamp((t - (t1 - 0.18)) / 0.18));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1085, display: "flex", justifyContent: "center", scale: String(gIn * gOut) }}>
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
        who'd wrap a potato 🥔
      </div>
    </div>
  );
};

// close-up of the gift tag: her own name on it
const TagInsert: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const g = t - t0;
  const s = lerp(0.86, 1, easeOut(clamp(g / 0.4)));
  const swing = Math.sin(g * 4.2) * 4 * Math.exp(-g * 1.2);
  const leoOn = clamp((g - 0.05) / 0.12);
  const noraOn = clamp((g - 0.75) / 0.12);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #5A1219 0%, #2A070B 75%)" }}>
      {/* bokeh fairy lights */}
      {[
        [130, 420, 90, "#FFD54F"],
        [960, 380, 110, "#4FC3F7"],
        [140, 1250, 120, "#F06292"],
        [950, 1220, 100, "#AED581"],
        [540, 1500, 130, "#FF7043"],
      ].map(([x, y, r, c], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: (x as number) - (r as number),
            top: (y as number) - (r as number),
            width: (r as number) * 2,
            height: (r as number) * 2,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${c} 0%, rgba(0,0,0,0) 70%)`,
            opacity: 0.4,
          }}
        />
      ))}
      {/* the box edge and the ribbon */}
      <div style={{ position: "absolute", left: 90, top: 380, width: 900, height: 300, backgroundColor: "#C62F3A", borderRadius: 24, scale: String(s), boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
        <div style={{ position: "absolute", left: 400, top: 0, width: 100, height: 300, backgroundColor: "#F6C343" }} />
      </div>
      {/* the tag on its string */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", scale: String(s) }}>
        <div style={{ position: "relative", width: 640, height: 470, rotate: `${-5 + swing}deg`, transformOrigin: "50% 0%" }}>
          <div style={{ position: "absolute", left: 312, top: -120, width: 14, height: 140, backgroundColor: "#F6C343", borderRadius: 7 }} />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 640,
              height: 470,
              backgroundColor: "#FFF8E7",
              borderRadius: 34,
              clipPath: "polygon(14% 0, 86% 0, 100% 14%, 100% 100%, 0 100%, 0 14%)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
            }}
          />
          <div style={{ position: "absolute", left: 296, top: 34, width: 46, height: 46, borderRadius: "50%", backgroundColor: "#2A070B", border: "8px solid #E0C48A" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: pacifico.fontFamily, fontSize: 104, color: "#2B2B2B", opacity: leoOn }}>
            To: Leo
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 285, textAlign: "center", fontFamily: pacifico.fontFamily, fontSize: 86, color: "#B71C2B", opacity: noraOn }}>
            love, Nora ♥
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// frenzy hands: a blur of wrapping
const frenzyHands = (t: number, k: number): Hands => ({
  left: [-0.35 + Math.sin(t * 31) * 0.22 * k, 0.32 + Math.cos(t * 27) * 0.16 * k, 0.82],
  right: [0.35 + Math.sin(t * 29 + 1) * 0.22 * k, 0.32 + Math.cos(t * 33) * 0.16 * k, 0.82],
  curl: 0.6,
});

export const Episode08: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <EpisodeAt t={frame / fps} />;
};

export const EpisodeAt: React.FC<{ t: number }> = ({ t }) => {
  let scene: React.ReactNode = null;
  let bg: string = NIGHT_BG;
  let sky = false;
  let snow = false;
  const overlays: React.ReactNode[] = [];

  if (inScene(t, SCENES.cold)) {
    // doorstep: Leo holds her gift, the brain glows red; he stalls, backs inside, slams the door
    sky = true;
    snow = true;
    const back = easeInOut(seg(t, T.stepBack, T.stepBack + 0.28));
    const open = 1 - easeIn(seg(t, T.slam - 0.17, T.slam));
    const slamG = t - T.slam;
    const swing = slamG > 0 ? Math.sin(slamG * 26) * 0.35 * Math.exp(-slamG * 5) : 0;
    const shake = slamG > 0 && slamG < 0.3 ? 1 - slamG / 0.3 : 0;
    const push = easeInOut(seg(t, 0.15, 4.3));
    const cam: Cam = { pos: lerp3(CAM_TWO.pos, CAM_TWO_IN.pos, push * 0.5), target: lerp3(CAM_TWO.target, CAM_TWO_IN.target, push * 0.5), fov: 30 };
    const talking = t < 2.4;
    const stall = t >= 2.42;
    const leoPos = lerp3(LEO_DOOR, [LEO_DOOR[0], LEO_DOOR[1], -1.5], back);
    scene = (
      <PorchShot
        t={t}
        cam={shakeCam(cam, t, shake)}
        open={open}
        swing={swing}
        leo={{ pos: leoPos, expr: stall ? (t >= 3.75 ? "panic" : "awkward_smile") : "frozen", hands: HOLD_GIFT, headTilt: stall ? 0 : 0.03, blush: stall ? 0.25 : 0 }}
        leoHolds="gift"
        nora={{ expr: "calm", hands: CLASP, headTilt: 0.04 }}
        cat={{ headUp: 0, gift: false, blink: t > 3.1 && t < 3.25 ? 1 : 0 }}
        brain={{
          pos: lerp3(BRAIN_DOOR, [BRAIN_DOOR[0], BRAIN_DOOR[1], -1.4], back),
          expr: "alarm",
          alarm: talking ? 0.85 : 0.55,
          shake: talking ? 1 : 0.5,
          look: [0.4, -0.3, 0],
          arms: talking ? ALARM_ARMS(t) : POINT_ARMS(t),
        }}
      />
    );
    if (talking) overlays.push(<RedPulse key="rp" o={0.18 + 0.14 * Math.sin(t * Math.PI * 4)} />);
    if (t >= T.slam) overlays.push(<Pop key="slam" t={t} t0={T.slam} x={330} y={760} text="SLAM!" size={96} bg="#FFFFFF" rot={-8} />);
  } else if (inScene(t, SCENES.search) || inScene(t, SCENES.potato) || inScene(t, SCENES.remote)) {
    bg = ROOM_BG;
    const search = inScene(t, SCENES.search);
    const potato = inScene(t, SCENES.potato);
    const s0 = search ? SCENES.search[0] : potato ? SCENES.potato[0] : SCENES.remote[0];
    const g = easeOut(seg(t, s0, s0 + 0.16));
    let hands: Hands = PANIC;
    let item: React.ReactNode = null;
    if (potato) {
      const R: V3 = [0.66, 1.66, 0.42];
      hands = { left: SIDES.left, right: lerp3(SIDES.right, R, g), curl: 0.9, twist: 0 };
      const f = handFrame(1, hands.right);
      item = <Potato position={add3(LEO_ROOM, add3(f.palm, [0.02, 0.1, 0.12]))} rotation={[0.2, 0.4, 0.3]} scale={1.15} />;
    } else if (!search) {
      const L: V3 = [-0.66, 1.42, 0.55];
      hands = { left: lerp3(SIDES.left, L, g), right: SIDES.right, curl: 0.9, twist: 0 };
      const f = handFrame(-1, hands.left);
      item = <Remote position={add3(LEO_ROOM, add3(f.palm, [-0.02, 0.18, 0.1]))} rotation={[0.1, 0, 0.25]} scale={1.15} />;
    }
    const look = search ? Math.sin(t * 9) * 0.9 : 0;
    const cam = search ? shakeCam(CAM_ROOM, t, 0.35) : CAM_ITEM;
    scene = (
      <Room t={t} cam={cam}>
        <Person s={{ pos: LEO_ROOM, rotY: 0, expr: search ? "panic" : "awkward_smile", hands, headTurn: look, headTilt: search ? -0.05 : 0.02 }} />
        {item}
        <BrainAt
          t={t}
          b={{
            pos: BRAIN_ROOM,
            expr: "alarm",
            alarm: 0.8,
            shake: 1,
            look: search ? [Math.sin(t * 7) * 0.7, -0.3, 0] : [-0.5, -0.4, 0],
            arms: search ? ALARM_ARMS(t) : POINT_ARMS(t),
          }}
        />
      </Room>
    );
    overlays.push(<RedPulse key="rp" o={0.14 + 0.1 * Math.sin(t * Math.PI * 4)} />);
    if (potato) overlays.push(<Pop key="no1" t={t} t0={6.98} x={760} y={830} text="❌" size={90} bg="transparent" rot={0} />);
    if (!search && !potato) overlays.push(<Pop key="no2" t={t} t0={7.85} x={170} y={880} text="❌" size={90} bg="transparent" rot={0} />);
  } else if (inScene(t, SCENES.wrap) || inScene(t, SCENES.reply)) {
    bg = ROOM_BG;
    const reply = inScene(t, SCENES.reply);
    const k = clamp((t - T.frenzy0) / 0.15) * (1 - clamp((t - T.frenzy1 + 0.1) / 0.1));
    const frenzy = t >= T.frenzy0 && t < T.frenzy1;
    const done = t >= T.frenzy1;
    const grow = easeOut(seg(t, T.frenzy0 + 0.25, T.frenzy1 - 0.1));
    const shake = frenzy ? 0.6 : 0;
    const hands: Hands = done ? { left: [-0.42, 0.42, 0.78], right: [0.42, 0.42, 0.78], curl: 0.6 } : frenzy ? frenzyHands(t, k) : PANIC;
    const cam = reply ? CAM_REPLY : shakeCam(CAM_WRAP, t, shake);
    scene = (
      <Room t={t} cam={cam}>
        <Person
          s={{
            pos: LEO_WRAP,
            rotY: 0,
            expr: done ? "awkward_smile" : "panic",
            hands,
            headTurn: reply ? -0.55 : frenzy ? Math.sin(t * 17) * 0.25 : 0,
            headTilt: done && !reply ? 0.1 : 0,
            blush: done ? 0.35 : 0,
            extra: done ? <LeoWrapped /> : undefined,
          }}
        />
        <WrapTable position={TABLE_P} roll={!done} />
        {t < T.frenzy0 + 0.25 ? <GiftBox position={[0.6, WRAP_TABLE_Y + 0.23, 2.05]} rotation={[0, -0.3, 0]} /> : null}
        {grow > 0 ? <LumpyParcel position={[0, WRAP_TABLE_Y + 0.45 * grow, 2.15]} rotation={[0, 0.15 + (frenzy ? Math.sin(t * 23) * 0.15 : 0), 0]} scale={lerp(0.3, 1.0, grow)} /> : null}
        <PaperScraps origin={[0, WRAP_TABLE_Y + 0.4, 2.15]} t={t} t0={T.frenzy0} t1={T.frenzy1 - 0.2} n={34} spread={1.1} />
        <BrainAt
          t={t}
          b={{
            pos: BRAIN_WRAP,
            expr: done ? "smug" : "alarm",
            alarm: done ? 0.1 : 0.8,
            shake: done ? 0 : 1,
            look: done ? [-0.4, -0.3, 0] : [-0.6, -0.5, 0],
            arms: done ? undefined : ALARM_ARMS(t),
            armsUp: done,
          }}
        />
      </Room>
    );
    if (!done) overlays.push(<RedPulse key="rp" o={0.14 + 0.1 * Math.sin(t * Math.PI * 4)} />);
    if (frenzy) {
      overlays.push(<Pop key="p1" t={t} t0={9.05} x={250} y={640} text="RRRIP!" size={78} rot={-8} />);
      overlays.push(<Pop key="p2" t={t} t0={9.5} x={820} y={560} text="SKRRRT!" size={74} rot={7} />);
      overlays.push(<Pop key="p3" t={t} t0={9.95} x={300} y={1080} text="MORE TAPE!" size={64} rot={-5} bg="#FFE14D" />);
    }
    if (done && !reply) overlays.push(<Pop key="dn" t={t} t0={T.frenzy1 + 0.05} x={800} y={1050} text="✨ DONE ✨" size={62} rot={5} bg="#FFE14D" />);
  } else if (inScene(t, SCENES.letterbox)) {
    bg = "#0B1530";
    const flap = easeOut(seg(t, T.flap, T.flap + 0.2));
    const blinkOn = t > 12.15 && t < 12.27;
    scene = (
      <Canvas3D cam={{ pos: [0, LETTERBOX_Y - 0.02, 4.4], target: [0, LETTERBOX_Y + 0.0, 0], fov: 30 }}>
        <DoorInside flap={flap}>
          <Person s={{ look: NORA, pos: [0, LETTERBOX_Y - 1.93 + 0.03, -0.78], rotY: 0, expr: blinkOn ? "blink" : "frozen", hands: SIDES, headTilt: -0.02, extra: <NoraHead /> }} />
        </DoorInside>
      </Canvas3D>
    );
    overlays.push(<Pop key="clank" t={t} t0={T.flap} t1={11.7} x={790} y={760} text="CLACK!" size={70} rot={8} />);
  } else if (inScene(t, SCENES.hand)) {
    // the hand-over: door flies open, Leo proudly hands over the parcel, she tears it open
    sky = true;
    snow = true;
    const open = easeOut(seg(t, T.doorOpen, T.doorOpen + 0.17));
    const pass = easeInOut(seg(t, T.pass, T.pass + 0.35));
    const passing = t >= T.pass && t < T.pass + 0.35;
    const tear = t >= T.tear + 0.25;
    const tearing = t >= T.tear && t < T.tear + 0.25;
    const from = toWorld(LEO_DOOR, LEO_ROT, PARCEL_LOCAL);
    const to = toWorld(NORA_P, NORA_ROT, PARCEL_LOCAL);
    const jig = tearing ? Math.sin(t * 60) * 0.04 : 0;
    const leoHands: Hands = t < T.pass ? HOLD_PARCEL : { left: lerp3(HOLD_PARCEL.left, [-0.5, 0.95, 0.95], pass), right: lerp3(HOLD_PARCEL.right, [0.5, 0.95, 0.95], pass), curl: lerp(0.8, 0.3, pass) };
    const noraHands: Hands =
      t < T.pass ? CLASP : tear ? HOLD_GIFT : { left: lerp3(CLASP.left, add3(HOLD_PARCEL.left, [0, jig, 0]), pass), right: lerp3(CLASP.right, add3(HOLD_PARCEL.right, [0, -jig, 0]), pass), curl: 0.8 };
    scene = (
      <PorchShot
        t={t}
        cam={CAM_TWO_IN}
        open={open}
        leo={{ pos: LEO_DOOR, expr: tear ? "frozen" : "awkward_smile", hands: t >= T.pass + 0.35 ? { left: [-0.5, 0.95, 0.95], right: [0.5, 0.95, 0.95], curl: 0.3 } : leoHands, blush: 0.3, wrapped: true }}
        leoHolds={t < T.pass ? "parcel" : null}
        nora={{ expr: tear ? (t > T.tear + 0.55 ? "frozen" : "calm") : "calm", hands: noraHands, headTilt: tear ? 0.18 : 0.04 }}
        noraHolds={tear ? "gift" : t >= T.pass + 0.35 ? "parcel" : null}
        floating={passing ? { pos: lerp3(from, to, pass), scale: 0.72 } : null}
        cat={{ headUp: 0, gift: false }}
        scraps={{ t0: T.tear + 0.2, t1: T.tear + 0.4, origin: to }}
        brain={{
          pos: BRAIN_DOOR,
          expr: tear ? "alarm" : "smug",
          alarm: tear ? 0.6 : 0.1,
          shake: tear ? 0.6 : 0,
          look: tear ? [0.6, -0.5, 0] : [0.4, -0.3, 0],
          armsUp: !tear,
          arms: tear ? ALARM_ARMS(t) : undefined,
        }}
      />
    );
  } else if (inScene(t, SCENES.tag)) {
    bg = "#2A070B";
    scene = <TagInsert t={t} t0={SCENES.tag[0]} />;
  } else if (inScene(t, SCENES.minds) || inScene(t, SCENES.deadpan)) {
    sky = true;
    snow = true;
    const minds = inScene(t, SCENES.minds);
    scene = (
      <PorchShot
        t={t}
        cam={minds ? CAM_MINDS : CAM_NORA}
        open={1}
        leo={{ pos: LEO_DOOR, expr: "awkward_smile", hands: SIDES, headTilt: 0.08, headTurn: 0.1, blush: 0.6, wrapped: true }}
        nora={{ expr: "deadpan", hands: HOLD_GIFT, headTurn: 0.05 }}
        noraHolds="gift"
        cat={{ headUp: 0, gift: false }}
        brain={minds ? { pos: BRAIN_MINDS, expr: "sad", alarm: 0, look: [0, -0.2, 0], arms: EYES_ARMS } : null}
      />
    );
  } else if (inScene(t, SCENES.cat) || inScene(t, SCENES.catClose) || inScene(t, SCENES.loop)) {
    sky = true;
    snow = true;
    const close = inScene(t, SCENES.catClose);
    const loop = inScene(t, SCENES.loop);
    const lift = easeOut(seg(t, T.catGift, T.catGift + 0.3));
    const look = easeInOut(seg(t, 20.2, 20.5));
    const brainTalk = t >= 21.5;
    scene = (
      <PorchShot
        t={t}
        cam={close ? CAM_CAT : CAM_TWO}
        open={1}
        leo={{ pos: LEO_DOOR, expr: loop ? "frozen" : "awkward_smile", hands: SIDES, blush: loop ? 0 : 0.3, wrapped: true }}
        nora={{ expr: "calm", hands: HOLD_GIFT, headTilt: lerp(0.04, 0.3, look), headTurn: lerp(0, -0.25, look) }}
        noraHolds="gift"
        cat={{ headUp: close || loop ? lift : 0, gift: t >= T.catGift, blink: t > 21.1 && t < 21.22 ? 1 : 0 }}
        brain={
          loop
            ? { pos: BRAIN_DOOR, expr: "alarm", alarm: brainTalk ? 0.9 : 0.4, shake: brainTalk ? 1 : 0.3, look: [0.4, -0.5, 0], arms: ALARM_ARMS(t) }
            : { pos: BRAIN_DOOR, expr: "calm", alarm: 0, look: [0.4, -0.4, 0] }
        }
      />
    );
    if (close && t >= T.catGift + 0.15) overlays.push(<Pop key="mrrp" t={t} t0={T.catGift + 0.2} x={845} y={520} text="mrrp 🎁" size={56} rot={6} />);
    if (loop && brainTalk) overlays.push(<RedPulse key="rp" o={0.2 + 0.14 * Math.sin(t * Math.PI * 4)} />);
  }

  return (
    <AbsoluteFill style={{ background: bg }}>
      {sky ? <NightSky /> : null}
      <AbsoluteFill>{scene}</AbsoluteFill>
      {snow ? <Snowfall t={t} /> : null}
      {overlays}
      <ShareCard t={t} t0={T.share0} t1={T.share1} />
      <TitleCard text="Christmas Eve: she brought a gift." top={265} size={54} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Reel cover: Leo frozen on the doorstep with her gift, the brain red; title in the 3:4 grid-safe centre.
export const Cover08: React.FC = () => (
  <AbsoluteFill style={{ background: NIGHT_BG }}>
    <NightSky />
    <AbsoluteFill>
      <PorchShot
        t={1.2}
        cam={{ pos: [0.05, 3.7, 11.4], target: [0.05, 3.5, 0], fov: 30 }}
        open={1}
        leo={{ pos: LEO_DOOR, expr: "panic", hands: HOLD_GIFT, headTilt: -0.03 }}
        leoHolds="gift"
        nora={{ expr: "calm", hands: CLASP, headTilt: 0.04 }}
        cat={{ headUp: 0, gift: false }}
        brain={{ pos: BRAIN_DOOR, expr: "alarm", alarm: 0.85, look: [0.4, -0.3, 0], arms: ALARM_ARMS(1.2) }}
      />
    </AbsoluteFill>
    <Snowfall t={3} n={22} />
    <RedPulse o={0.2} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1190, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 36,
          padding: "22px 50px 28px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 88,
          lineHeight: 1.06,
          color: "#111111",
          textAlign: "center",
          boxShadow: "0 14px 36px rgba(0,0,0,0.25)",
        }}
      >
        She got us a GIFT...
        <br />
        <span style={{ color: "#E3262E" }}>we got her NOTHING</span>
      </div>
    </div>
  </AbsoluteFill>
);
