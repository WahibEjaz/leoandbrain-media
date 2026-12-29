import React from "react";
import { Quaternion, Vector3 } from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Leo, LeoLook } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { CameraRig } from "../../components/scenes/CameraRig";
import { CinematicFX, SoftboxKey, fxOn } from "../../components/scenes/Cinematic";
import { Lights } from "../../dev/LookSetup";
import { LiftInside, Lobby, LOBBY, DoormanDesk, DeadTree, Beanie, Beard, Moustache, Scarf, NeedlesInHair } from "../../components/scenes/LiftSets";
import { TitleCard } from "../../components/ui/TitleCard";
import { TimedCaptions } from "../../components/ui/TimedCaptions";
import { oswald } from "../../config/fonts";
import { V3 } from "../../components/characters/rig";
import { LeoExpression, BrainExpression } from "../../config/characters";
import { LINES, SCENES, T } from "./script";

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
// the neighbour: auburn bun, plum coat, mustard scarf
const LADY: Partial<LeoLook> = {
  outfit: "shirt",
  top: "#7B4BA0",
  topShade: "#653A88",
  skin: "#F0C29A",
  hair: "#A0522D",
  hairStyle: "bun",
  pants: "#3A3F55",
  shoe: "#6B3F2A",
};
// the man with the dead tree: bald under a green beanie, beard, red check shirt
const TREEMAN: Partial<LeoLook> = {
  outfit: "shirt",
  top: "#B23A3A",
  topShade: "#8E2B2B",
  skin: "#E2AE84",
  hair: "#5A3A26",
  hairStyle: "bald",
  pants: "#3A4A5A",
  shoe: "#4A3A2E",
};
// the doorman: navy jacket and cap, gold tie, grey hair, white moustache
const DOORMAN: Partial<LeoLook> = {
  outfit: "shirt",
  top: "#1F2E5A",
  topShade: "#18244A",
  tie: "#D4A017",
  cap: "#1F2E5A",
  skin: "#D9A47C",
  hair: "#B9B9C3",
  hairStyle: "slick",
  pants: "#1F2E5A",
  shoe: "#222222",
};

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
  extra?: React.ReactNode;
};
const Earrings: React.FC = () => (
  <group>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.6, -0.2, 0.02]}>
        <icosahedronGeometry args={[0.06, 0]} />
        <meshStandardMaterial color="#F2C94C" roughness={0.3} />
      </mesh>
    ))}
  </group>
);
const LadyHead: React.FC = () => (
  <>
    <Scarf />
    <Earrings />
  </>
);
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
    blush={s.blush ?? (s.look === LADY ? 0.35 : 0)}
    stride={s.stride}
    headChildren={s.extra}
  />
);

const SIDES: Hands = { left: [-0.6, -0.12, 0.08], right: [0.6, -0.12, 0.08], curl: 0.45, twist: -Math.PI / 2 };
const CLASP: Hands = { left: [-0.16, 0.3, 0.55], right: [0.16, 0.3, 0.55], curl: 0.8 };
const WAVE = (t: number): Hands => ({ left: [-0.6, -0.12, 0.08], right: [0.62 + Math.sin(t * 16) * 0.12, 1.55, 0.35], curl: 0.15, twist: 0 });
const JAZZ = (t: number): Hands => ({ left: [-0.7 - Math.sin(t * 20) * 0.05, 1.3, 0.45], right: [0.7 + Math.sin(t * 20) * 0.05, 1.3, 0.45], curl: 0.05, twist: 0 });
const PANIC: Hands = { left: [-0.75, 1.8, 0.3], right: [0.75, 1.8, 0.3], curl: 0.2 };
const FACEPALM: Hands = { left: [-0.6, -0.12, 0.08], right: [0.12, 1.95, 0.62], curl: 0.3, twist: 0 };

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
const POINT_ARMS = (t: number) => ({ left: [-0.62, 0.35 + Math.sin(t * 14) * 0.1, 0.35] as V3, right: [0.68, -0.3, 0.25] as V3 });
const COVER_EYES = { left: [-0.18, 0.05, 0.62] as V3, right: [0.18, 0.05, 0.62] as V3 };

const Canvas3D: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 3, 12], fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, alpha: true }} flat shadows>
    {fxOn() ? <SoftboxKey /> : <Lights />}
    <CameraRig position={cam.pos} target={cam.target} fov={cam.fov} />
    {children}
    <CinematicFX focus={cam.target} />
  </ThreeCanvas>
);
const shakeCam = (cam: Cam, t: number, k: number): Cam =>
  k > 0 ? { ...cam, pos: add3(cam.pos, [Math.sin(t * 70) * 0.07 * k, Math.cos(t * 53) * 0.05 * k, 0]) } : cam;
const camLerp = (a: Cam, b: Cam, x: number): Cam => ({ pos: lerp3(a.pos, b.pos, x), target: lerp3(a.target, b.target, x), fov: lerp(a.fov, b.fov, x) });

// ---------- lift positions ----------
const LEO_L: V3 = [-0.85, 1.8, -0.3];
const LEO_ROT = 0.12;
const LADY_L: V3 = [0.85, 1.8, -0.3];
const LADY_ROT = -0.38;
const BRAIN_2: V3 = [-0.55, 5.05, 0.3];
const CAM_2: Cam = { pos: [0, 3.75, 13.2], target: [0, 3.55, -0.3], fov: 30 };
const CAM_2_IN: Cam = { pos: [-0.1, 3.75, 11.9], target: [-0.1, 3.55, -0.3], fov: 30 };
const CAM_LADY: Cam = { pos: [0.75, 3.75, 7.2], target: [0.75, 3.3, -0.3], fov: 30 };
const CAM_LB: Cam = { pos: [-0.95, 3.9, 8.6], target: [-0.95, 3.5, -0.3], fov: 30 };
const BRAIN_LB: V3 = [-0.05, 4.35, 0.5];
// with the tree man: the neighbour is squeezed to the back
const LADY_T: V3 = [0.3, 1.8, -0.95];
const TM_L: V3 = [1.65, 1.8, 0.55];
const TM_ROT = -1.15;
const CAM_3: Cam = { pos: [0.35, 3.8, 14.2], target: [0.35, 3.45, -0.2], fov: 30 };
const CAM_3_IN: Cam = { pos: [-0.45, 3.85, 9.6], target: [-0.45, 3.5, -0.2], fov: 30 };
const CAM_TM: Cam = { pos: [0.9, 3.85, 8.4], target: [1.25, 3.3, 0.4], fov: 30 };
const BRAIN_3: V3 = [-0.6, 5.05, 0.3];

// the tree from the tree man's hands to Leo's face
const treeQuat = (base: V3, tip: V3): [number, number, number, number] => {
  const d = new Vector3(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]).normalize();
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d);
  return [q.x, q.y, q.z, q.w];
};
const TreeAlong: React.FC<{ base: V3; tip: V3; scale?: number }> = ({ base, tip, scale = 0.86 }) => (
  <group position={base} quaternion={treeQuat(base, tip)}>
    <DeadTree scale={scale} />
  </group>
);

// ---------- 2D overlays ----------
const LIFT_BG = "#2A2E36";
const LOBBY_BG = "#EFE2C9";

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

// a rubber-stamp verdict that slams down
const Stamp: React.FC<{ t: number; t0: number; t1: number; x: number; y: number; text: string; color: string; rot?: number }> = ({ t, t0, t1, x, y, text, color, rot = -12 }) => {
  if (t < t0 || t >= t1) return null;
  const g = clamp((t - t0) / 0.1);
  const s = lerp(2.4, 1, easeIn(g)) + (g >= 1 ? Math.exp(-(t - t0 - 0.1) * 30) * 0.06 : 0);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s), rotate: `${rot}deg`, opacity: 0.35 + 0.6 * g }}>
      <div
        style={{
          border: `10px solid ${color}`,
          color,
          borderRadius: 18,
          padding: "6px 30px 12px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 104,
          letterSpacing: 6,
          lineHeight: 1,
          background: "rgba(255,255,255,0.86)",
          whiteSpace: "nowrap",
          boxShadow: "0 10px 26px rgba(0,0,0,0.25)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const RedPulse: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,0,0,0) 40%, rgba(220,20,20,0.55) 100%)", opacity: o }} />;

// the lift's floor display, as a small LED panel under the title card
const LiftDisplay: React.FC<{ t: number }> = ({ t }) => {
  let floor = "9";
  for (const [ft, f] of T.floors) if (t >= ft) floor = f;
  return (
    <div style={{ position: "absolute", right: 56, top: 392, display: "flex", alignItems: "center", gap: 18, background: "#121418", borderRadius: 20, padding: "12px 24px 14px", boxShadow: "0 8px 20px rgba(0,0,0,0.35)", border: "3px solid #3A3F48" }}>
      <div style={{ fontFamily: oswald.fontFamily, fontWeight: 600, fontSize: 66, lineHeight: 1, color: "#FF6A3D", textShadow: "0 0 14px rgba(255,90,40,0.8)", minWidth: 92, textAlign: "center" }}>▼ {floor}</div>
      <div style={{ fontFamily: oswald.fontFamily, fontWeight: 600, fontSize: 30, lineHeight: 1.05, color: "#FFB089", letterSpacing: 2 }}>
        TUE
        <br />
        29 DEC
      </div>
    </div>
  );
};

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
        📲 Send this to your
        <br />
        Merry-Christmas-in-March friend 🎄
      </div>
    </div>
  );
};

export const Episode10: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <EpisodeAt t={frame / fps} />;
};

// the cold-open frame (also the final shot and the cover): Leo and the neighbour side by side in the lift
const LiftTwoShot: React.FC<{ t: number; cam: Cam; leoExpr: LeoExpression; leoHands?: Hands; ladyExpr: LeoExpression; ladyHands?: Hands; ladyRot?: number; brain: BrainState; leoTilt?: number }> = ({
  t,
  cam,
  leoExpr,
  leoHands = SIDES,
  ladyExpr,
  ladyHands = CLASP,
  ladyRot = LADY_ROT,
  brain,
  leoTilt = 0.02,
}) => (
  <Canvas3D cam={cam}>
    <LiftInside />
    <Person s={{ pos: LEO_L, rotY: LEO_ROT, expr: leoExpr, hands: leoHands, headTilt: leoTilt, headTurn: 0.12 }} />
    <Person s={{ look: LADY, pos: LADY_L, rotY: ladyRot, expr: ladyExpr, hands: ladyHands, headTilt: 0.02, extra: <LadyHead /> }} />
    <BrainAt t={t} b={brain} />
  </Canvas3D>
);

export const EpisodeAt: React.FC<{ t: number }> = ({ t }) => {
  let scene: React.ReactNode = null;
  let bg: string = LIFT_BG;
  const overlays: React.ReactNode[] = [];
  let showDisplay = true;

  if (inScene(t, SCENES.cold)) {
    const push = easeInOut(seg(t, 0.0, 2.3));
    const cam = camLerp(CAM_2, { ...CAM_2, pos: add3(CAM_2.pos, [0, 0, -0.7]) }, push);
    scene = <LiftTwoShot t={t} cam={cam} leoExpr="frozen" ladyExpr="calm" brain={{ pos: BRAIN_2, expr: "alarm", alarm: 0.95, shake: 1, look: [0.6, -0.4, 0], arms: ALARM_ARMS(t) }} />;
    overlays.push(<RedPulse key="rp" o={0.18 + 0.14 * Math.sin(t * Math.PI * 4)} />);
  } else if (inScene(t, SCENES.try1) || inScene(t, SCENES.try2)) {
    // each try: Leo says it (two-shot), she answers deadpan (her close-up), the brain reacts (Leo + brain close)
    const first = inScene(t, SCENES.try1);
    const leoLine = first ? "l02_leo" : "l05_leo";
    const ladyLine = first ? "l03_lady" : "l06_lady";
    const L = LINES.find((l) => l.id === ladyLine)!;
    const ladyCut = L.start - 0.08;
    const brainCut = first ? 4.83 : 99;
    if (t < ladyCut) {
      const g = easeOut(seg(t, first ? 2.3 : 5.5, ladyCut));
      const cam = camLerp(CAM_2_IN, { ...CAM_2_IN, pos: add3(CAM_2_IN.pos, [0, 0, -0.5]) }, g);
      const tl = talking(t, leoLine, 0.05);
      scene = (
        <LiftTwoShot
          t={t}
          cam={cam}
          leoExpr={tl ? "awkward_smile" : "frozen"}
          leoHands={first ? WAVE(t) : t >= 6.1 ? JAZZ(t) : SIDES}
          ladyExpr="calm"
          brain={{ pos: BRAIN_2, expr: "alarm", alarm: 0.35, shake: 0.4, look: [0.6, -0.4, 0], arms: POINT_ARMS(t) }}
        />
      );
    } else if (t < brainCut) {
      // her deadpan single
      showDisplay = false;
      const g = easeOut(seg(t, ladyCut, ladyCut + 1.6));
      const cam = camLerp(CAM_LADY, { ...CAM_LADY, pos: add3(CAM_LADY.pos, [0, 0, -0.45]) }, g);
      scene = (
        <Canvas3D cam={cam}>
          <LiftInside />
          <Person s={{ pos: LEO_L, rotY: LEO_ROT, expr: "frozen", hands: first ? WAVE(ladyCut) : JAZZ(ladyCut), headTurn: 0.12 }} />
          <Person s={{ look: LADY, pos: LADY_L, rotY: LADY_ROT, expr: "deadpan", hands: CLASP, headTilt: -0.04, extra: <LadyHead /> }} />
        </Canvas3D>
      );
      if (first) overlays.push(<Stamp key="st1" t={t} t0={T.stamp1 - 0.2} t1={brainCut} x={560} y={1150} text="EXPIRED 🎄" color="#D7262E" rot={-11} />);
      else overlays.push(<Stamp key="st2" t={t} t0={T.stamp2 - 0.05} t1={SCENES.try2[1]} x={560} y={1150} text="TOO SOON 🎆" color="#E07A10" rot={9} />);
    } else {
      // "Too LATE!": Leo and the brain, close
      showDisplay = false;
      scene = (
        <Canvas3D cam={shakeCam(CAM_LB, t, t < 5.2 ? 0.35 : 0)}>
          <LiftInside />
          <Person s={{ pos: LEO_L, rotY: LEO_ROT, expr: "panic", hands: PANIC, headTurn: 0.1 }} />
          <Person s={{ look: LADY, pos: LADY_L, rotY: LADY_ROT, expr: "deadpan", hands: CLASP, extra: <LadyHead /> }} />
          <BrainAt t={t} b={{ pos: BRAIN_LB, expr: "alarm", alarm: 0.9, shake: 1, look: [0.5, -0.3, 0], arms: ALARM_ARMS(t) }} />
        </Canvas3D>
      );
      overlays.push(<Stamp key="st1b" t={t} t0={T.stamp1 - 0.2} t1={5.25} x={560} y={1150} text="EXPIRED 🎄" color="#D7262E" rot={-11} />);
      overlays.push(<RedPulse key="rp" o={0.14 + 0.1 * Math.sin(t * Math.PI * 4)} />);
    }
  } else if (inScene(t, SCENES.both)) {
    if (t < 9.4) {
      // "Too EARLY! Say BOTH!"
      showDisplay = false;
      scene = (
        <Canvas3D cam={shakeCam(CAM_LB, t, t < 8.4 ? 0.3 : 0)}>
          <LiftInside />
          <Person s={{ pos: LEO_L, rotY: LEO_ROT, expr: t < 8.6 ? "panic" : "frozen", hands: t < 8.6 ? PANIC : SIDES, headTurn: 0.1 }} />
          <Person s={{ look: LADY, pos: LADY_L, rotY: LADY_ROT, expr: "deadpan", hands: CLASP, extra: <LadyHead /> }} />
          <BrainAt t={t} b={{ pos: BRAIN_LB, expr: "alarm", alarm: t < 8.6 ? 0.8 : 0.5, shake: 1, look: [0.5, -0.3, 0], arms: t < 8.6 ? ALARM_ARMS(t) : POINT_ARMS(t) }} />
        </Canvas3D>
      );
      if (t < 8.6) overlays.push(<RedPulse key="rp" o={0.12} />);
    } else {
      // the long greeting, the ding, the tree swings in and hits him mid-sentence
      const g = easeInOut(seg(t, 9.4, T.treeHit));
      const cam = camLerp(CAM_2, CAM_2_IN, g);
      const swing = easeIn(seg(t, T.treeIn, T.treeHit));
      const tm: V3 = lerp3([3.9, 1.8, 3.4], TM_L, easeOut(seg(t, T.treeIn - 0.1, T.treeHit + 0.3)));
      const leoFace: V3 = add3(LEO_L, [0.15, 1.93, 0.55]);
      const base: V3 = lerp3([3.3, 2.5, 3.2], toWorld(TM_L, TM_ROT, [0, 0.85, 0.62]), swing);
      const tip: V3 = lerp3([2.2, 3.6, 3.4], leoFace, swing);
      scene = (
        <Canvas3D cam={cam}>
          <LiftInside />
          <Person s={{ pos: LEO_L, rotY: LEO_ROT, expr: "awkward_smile", hands: JAZZ(t), headTurn: 0.12, headTilt: -0.04 }} />
          <Person s={{ look: LADY, pos: LADY_L, rotY: LADY_ROT, expr: t >= T.ding1 ? "frozen" : "deadpan", hands: CLASP, extra: <LadyHead />, headTurn: t >= T.ding1 ? -0.5 : 0 }} />
          {t >= T.treeIn - 0.1 ? <Person s={{ look: TREEMAN, pos: tm, rotY: TM_ROT, expr: "deadpan", hands: { left: [-0.1, 0.8, 0.6], right: [0.12, 0.92, 0.66], curl: 1 }, extra: <><Beanie /><Beard /></> }} /> : null}
          {t >= T.treeIn ? <TreeAlong base={base} tip={tip} /> : null}
          <BrainAt t={t} b={{ pos: BRAIN_2, expr: "alarm", alarm: 0.3, shake: 0.5, look: [0.6, -0.4, 0], arms: POINT_ARMS(t) }} />
        </Canvas3D>
      );
      if (t >= T.ding1) overlays.push(<Pop key="ding" t={t} t0={T.ding1} t1={T.ding1 + 0.6} x={740} y={590} text="DING! 🛎️" size={62} rot={6} />);
    }
  } else if (inScene(t, SCENES.tree)) {
    const hitK = Math.exp(-(t - T.treeHit) * 6);
    const leoFace: V3 = add3(LEO_L, [0.15 - 0.12 * hitK, 1.93, 0.55]);
    const base: V3 = toWorld(TM_L, TM_ROT, [0, 0.85, 0.62]);
    const wob: V3 = [0, Math.sin(t * 22) * 0.04 * hitK, 0];
    const tip = add3(leoFace, wob);
    let cam: Cam = shakeCam(CAM_3, t, t < T.treeHit + 0.3 ? 0.7 : 0);
    let brain: BrainState = { pos: BRAIN_3, expr: "alarm", alarm: 0.7, shake: 1, look: [0.6, -0.4, 0], arms: ALARM_ARMS(t) };
    let leoExpr: LeoExpression = "frozen";
    let leoHands: Hands = SIDES;
    let tmExpr: LeoExpression = "deadpan";
    const chris = talking(t, "l10_leo", 0.05);
    if (t >= 12.88 && t < 14.22) {
      cam = camLerp(CAM_3_IN, { ...CAM_3_IN, pos: add3(CAM_3_IN.pos, [0, 0, -0.6]) }, easeOut(seg(t, 12.88, 14.2)));
      brain = { pos: [-1.95, 4.4, 0.4], expr: "alarm", alarm: 0.4, shake: 0.6, look: [0.4, -0.3, 0], arms: POINT_ARMS(t) };
      leoExpr = chris ? "awkward_smile" : "frozen";
      leoHands = t >= 13.3 ? JAZZ(t) : SIDES;
      showDisplay = false;
    } else if (t >= 14.22 && t < 15.0) {
      cam = CAM_TM;
      showDisplay = false;
    } else if (t >= 15.0) {
      cam = camLerp(CAM_3, { ...CAM_3, pos: add3(CAM_3.pos, [0, 0, -0.6]) }, easeOut(seg(t, 15.0, 16.25)));
      brain = { pos: BRAIN_3, expr: "sad", alarm: 0, shake: 0, look: [0.3, -0.5, 0], arms: COVER_EYES };
      leoExpr = "sad";
      leoHands = FACEPALM;
      tmExpr = "deadpan";
    }
    if (t >= 11.75 && t < 12.88) leoExpr = "panic";
    scene = (
      <Canvas3D cam={cam}>
        <LiftInside needles={clamp((t - T.treeHit) / 0.6)} />
        <Person s={{ pos: add3(LEO_L, [-0.08 * hitK, 0, 0]), rotY: LEO_ROT, expr: leoExpr, hands: leoHands, headTurn: 0.12, headTilt: -0.22 * hitK, extra: <NeedlesInHair /> }} />
        <Person s={{ look: LADY, pos: LADY_T, rotY: -0.1, expr: t >= 14.4 && t < 15.0 ? "awkward_smile" : "frozen", hands: CLASP, extra: <LadyHead />, headTurn: -0.35 }} />
        <Person s={{ look: TREEMAN, pos: TM_L, rotY: TM_ROT, expr: tmExpr, hands: { left: [-0.1, 0.8, 0.6], right: [0.12, 0.92, 0.66], curl: 1 }, headTurn: t >= 14.22 && t < 15.0 ? 0.55 : -0.2, extra: <><Beanie /><Beard /></> }} />
        <TreeAlong base={base} tip={tip} />
        {(t >= 14.22 && t < 15.0) || (t >= 12.88 && t < 14.22) ? null : <BrainAt t={t} b={brain} />}
      </Canvas3D>
    );
    if (t < T.treeHit + 0.5) overlays.push(<Pop key="fwump" t={t} t0={T.treeHit} t1={T.treeHit + 0.5} x={330} y={760} text="FWUMP!" size={72} bg="#2E7D4F" color="#FFFFFF" rot={-8} wobble={0.5} />);
    if (t >= 11.75 && t < 12.88) overlays.push(<RedPulse key="rp" o={0.1 + 0.08 * Math.sin(t * Math.PI * 4)} />);
    if (t >= 14.45 && t < 15.0) overlays.push(<Pop key="sneeze" t={t} t0={14.45} x={330} y={760} text="🤧?" size={84} bg="transparent" rot={-6} />);
    if (t >= 15.15) overlays.push(<Pop key="dict" t={t} t0={15.15} t1={16.25} x={790} y={560} text="📖💥" size={90} bg="transparent" rot={8} />);
  } else if (inScene(t, SCENES.lobby)) {
    bg = LOBBY_BG;
    showDisplay = false;
    const { doorX: dx, deskX, deskZ } = LOBBY;
    const open = easeInOut(seg(t, T.doorsOpen - 0.05, T.doorsOpen + 0.4));
    // the tree man steps out and turns to the desk
    const walk = easeInOut(seg(t, 16.35, 17.5));
    const tmPos: V3 = lerp3([dx + 0.85, 1.8, 0.6], [0.05, 1.8, 3.9], walk);
    const tmRot = lerp(-0.3, -1.25, easeInOut(seg(t, 16.8, 17.5)));
    const stride = walk > 0 && walk < 1 ? t * 9 : undefined;
    const tmBase = toWorld(tmPos, tmRot, [-0.62, 0.72, 0.28]);
    const tmTip = toWorld(tmPos, tmRot, [-1.0, -1.55, -1.7]);
    const doorman: V3 = [deskX - 0.05, 1.8, deskZ - 0.8];
    const dmTalk = talking(t, "l14_door", 0.1);
    const trend = t >= 19.8;
    let cam: Cam = { pos: [0.15, 3.85, 19.6], target: [0.15, 3.05, 2.5], fov: 30 };
    if (t >= 18.2 && t < 19.78) cam = { pos: [-1.0, 3.9, 11.0], target: [-1.15, 3.35, 4.2], fov: 30 };
    else if (t >= 19.78) cam = camLerp({ pos: [0.15, 3.85, 19.6], target: [0.15, 3.05, 2.5], fov: 30 }, { pos: [0.4, 3.85, 18.2], target: [0.4, 3.1, 2.2], fov: 30 }, easeOut(seg(t, 19.78, 20.95)));
    scene = (
      <Canvas3D cam={cam}>
        <Lobby t={t} open={open}>
          <Person s={{ pos: [-0.55, 1.8, -0.4], rotY: 0.1, expr: trend ? "awkward_smile" : "frozen", hands: SIDES, headTurn: -0.3 }} />
          <Person s={{ look: LADY, pos: [0.55, 1.8, -0.4], rotY: -0.15, expr: trend ? "calm" : "frozen", hands: CLASP, headTurn: -0.25, extra: <LadyHead /> }} />
        </Lobby>
        <DoormanDesk position={[deskX, 0, deskZ]} t={t} mug={!dmTalk && t < 18.2} />
        <Person
          s={{
            look: DOORMAN,
            pos: doorman,
            rotY: 0.75,
            expr: dmTalk || t >= 19.8 ? "calm" : "frozen",
            hands: t >= 18.2 ? { left: [-0.45, 0.5, 0.55], right: [0.55, 1.35 + Math.sin(t * 7) * 0.05, 0.5], curl: 0.9, twist: 0 } : { left: [-0.45, 0.5, 0.55], right: [0.45, 0.5, 0.55], curl: 0.8 },
            headTurn: 0.1,
            extra: <Moustache />,
          }}
        />
        {/* the doorman raises his mug on "Merry Chrismyear!" */}
        {t >= 18.2 ? (
          <group position={toWorld(doorman, 0.75, [0.6, 1.45 + Math.sin(t * 7) * 0.05, 0.62])}>
            <mesh>
              <cylinderGeometry args={[0.13, 0.12, 0.32, 12]} />
              <meshStandardMaterial color="#E3262E" flatShading roughness={0.8} />
            </mesh>
          </group>
        ) : null}
        <Person
          s={{
            look: TREEMAN,
            pos: tmPos,
            rotY: tmRot,
            stride,
            expr: talking(t, "l13_tree", 0.1) || t >= 19.8 ? "calm" : "deadpan",
            hands: talking(t, "l13_tree", 0.1) ? { left: [-0.55, 0.72, 0.3], right: [0.62 + Math.sin(t * 16) * 0.1, 1.5, 0.35], curl: 0.6, twist: 0 } : { left: [-0.55, 0.72, 0.3], right: [0.6, -0.12, 0.08], curl: 0.7 },
            extra: (
              <>
                <Beanie />
                <Beard />
              </>
            ),
          }}
        />
        <TreeAlong base={tmBase} tip={tmTip} />
        <BrainAt
          t={t}
          b={
            trend
              ? { pos: [dx - 1.1, 5.0, 2.3], expr: "smug", alarm: 0, shake: 0, look: [-0.4, -0.3, 0], armsUp: true }
              : { pos: [dx - 1.1, 5.0, 2.3], expr: "alarm", alarm: 0.25, shake: 0.4, look: [-0.6, -0.4, 0], arms: POINT_ARMS(t) }
          }
        />
      </Canvas3D>
    );
    if (t >= T.ding2 && t < T.ding2 + 0.6) overlays.push(<Pop key="ding2" t={t} t0={T.ding2} t1={T.ding2 + 0.6} x={740} y={590} text="DING! 🛎️" size={62} rot={6} />);
    if (trend) overlays.push(<Pop key="trend" t={t} t0={T.trend} x={560} y={1190} text="#CHRISMYEAR 📈 TRENDING" size={64} bg="#1F2E5A" color="#FFFFFF" rot={-4} wobble={0.25} />);
  } else if (inScene(t, SCENES.final)) {
    // hard cut back inside: the cold-open framing; she waves, he answers with the wrong thing
    const tl = talking(t, "l17_leo", 0.05);
    scene = (
      <LiftTwoShot
        t={t}
        cam={CAM_2}
        leoExpr={tl ? "deadpan" : "frozen"}
        ladyExpr="calm"
        ladyHands={t < 22.5 ? WAVE(t) : CLASP}
        ladyRot={-0.5}
        brain={{ pos: BRAIN_2, expr: "alarm", alarm: t >= 22.55 ? 0.95 : 0.5, shake: 1, look: [0.6, -0.4, 0], arms: ALARM_ARMS(t) }}
      />
    );
    if (t >= 22.55) overlays.push(<RedPulse key="rp" o={0.18 + 0.14 * Math.sin(t * Math.PI * 4)} />);
  }

  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill>{scene}</AbsoluteFill>
      {overlays}
      {showDisplay ? <LiftDisplay t={t} /> : null}
      <ShareCard t={t} t0={T.share0} t1={T.share1} />
      <TitleCard text="Dec 29: Merry Christmas or Happy New Year?" top={265} size={45} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Reel cover: the cold-open frame, title in the 3:4 grid-safe centre.
const COVER_T = 1.05;
export const Cover10: React.FC = () => (
  <AbsoluteFill style={{ background: LIFT_BG }}>
    <AbsoluteFill>
      <LiftTwoShot
        t={COVER_T}
        cam={{ pos: [0, 3.75, 12.6], target: [0, 3.45, -0.3], fov: 30 }}
        leoExpr="frozen"
        ladyExpr="calm"
        brain={{ pos: BRAIN_2, expr: "alarm", alarm: 1, shake: 1, look: [0.6, -0.4, 0], arms: ALARM_ARMS(COVER_T) }}
      />
    </AbsoluteFill>
    <RedPulse o={0.2} />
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
        <span style={{ color: "#D7262E" }}>Merry Christmas</span>
        <br />
        or <span style={{ color: "#E07A10" }}>Happy New Year?</span>
      </div>
    </div>
  </AbsoluteFill>
);
