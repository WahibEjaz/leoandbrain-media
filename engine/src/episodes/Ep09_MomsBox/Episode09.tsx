import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Leo, LeoLook, handFrame } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { CameraRig } from "../../components/scenes/CameraRig";
import { CinematicFX, SoftboxKey, fxOn } from "../../components/scenes/Cinematic";
import { Lights } from "../../dev/LookSetup";
import { LeoKitchen, KITCHEN, MomDoorstep, GlassBox, Nugget, FryingPan, Flames, SmokePuffs, BOX } from "../../components/scenes/LeftoverSets";
import { RBox } from "../../components/scenes/CallSets";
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
// body space -> world for a character at pos turned by rotY, and back
const toWorld = (pos: V3, rotY: number, l: V3): V3 => [
  pos[0] + l[0] * Math.cos(rotY) + l[2] * Math.sin(rotY),
  pos[1] + l[1],
  pos[2] - l[0] * Math.sin(rotY) + l[2] * Math.cos(rotY),
];
const toLocal = (pos: V3, rotY: number, w: V3): V3 => {
  const dx = w[0] - pos[0];
  const dz = w[2] - pos[2];
  return [dx * Math.cos(rotY) - dz * Math.sin(rotY), w[1] - pos[1], dx * Math.sin(rotY) + dz * Math.cos(rotY)];
};

// ---------- cast ----------
const MOM: Partial<LeoLook> = {
  outfit: "sweater",
  top: "#C62F3A",
  topShade: "#A8232E",
  knit: "#F7F2E8",
  skin: "#EDBE95",
  hair: "#B9B9C3",
  hairStyle: "bun",
  glasses: "#8B4513",
  apron: "#F2C94C",
  pants: "#4A5568",
  shoe: "#5A4A42",
};
// soot on Leo's face after the fire (head space)
const Soot: React.FC = () => (
  <group>
    {(
      [
        [-0.3, -0.12, 0.52, 0.13],
        [0.27, 0.02, 0.55, 0.11],
        [0.06, 0.36, 0.53, 0.1],
        [-0.12, -0.33, 0.52, 0.08],
      ] as [number, number, number, number][]
    ).map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} scale={[1, 0.8, 0.25]}>
        <sphereGeometry args={[r, 10, 8]} />
        <meshStandardMaterial color="#3A3330" roughness={1} transparent opacity={0.8} />
      </mesh>
    ))}
  </group>
);

type Cam = { pos: V3; target: V3; fov: number };
type Hands = { left: V3; right: V3; curl?: number; twist?: number };

const HOLD: Hands = { left: [-0.5, 0.74, 0.64], right: [0.5, 0.74, 0.64], curl: 0.8 };
const BOX_LOCAL: V3 = [0, 0.8, 0.7];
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
  tears?: number;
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
    tears={s.tears ?? 0}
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
const POINT_ARMS = (t: number) => ({ left: [-0.62, 0.35 + Math.sin(t * 14) * 0.1, 0.35] as V3, right: [0.68, -0.3, 0.25] as V3 });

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

// ---------- Leo's kitchen ----------
const LEO_K: V3 = [0, 1.8, 0.45];
const BRAIN_K: V3 = [1.2, 4.5, 0.85];
const CAM_K: Cam = { pos: [0.3, 3.85, 13.2], target: [0.3, 3.3, 0.45], fov: 30 };
const CAM_K_IN: Cam = { pos: [0.3, 3.8, 12.2], target: [0.3, 3.3, 0.45], fov: 30 };
const CAM_NUG: Cam = { pos: [0.45, 5.1, 9.8], target: [0.4, 3.1, 0.6], fov: 30 };
const BRAIN_NUG: V3 = [1.2, 3.95, 1.3];
const BOX_TILT = 0.42;

// the stack in Leo's arms: n boxes, the bottom one where he holds a single box
const Stack: React.FC<{ pos: V3; rotY: number; n: number; fill: "empty" | "food"; drop?: { i: number; g: number; from: V3 } | null }> = ({ pos, rotY, n, fill, drop = null }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => {
      const at = toWorld(pos, rotY, [0, BOX_LOCAL[1] + i * (BOX.h + 0.075), BOX_LOCAL[2]]);
      let p = at;
      let sq = 1;
      if (drop && drop.i === i) {
        if (drop.g < 1) {
          const g = easeIn(drop.g);
          p = lerp3(drop.from, at, drop.g);
          p = [p[0], p[1] + Math.sin(drop.g * Math.PI) * 0.9 * (1 - g * 0.3), p[2]];
        } else sq = 1;
      }
      return <GlassBox key={i} position={p} rotation={[0.06, rotY + (i % 2 ? 0.05 : -0.04), 0]} fill={fill} food={i} scale={sq} lidColor={["#3D7FE0", "#E3262E", "#2E9E5B", "#F2A33A", "#8E5BD6"][i % 5]} />;
    })}
  </group>
);

// ---------- Mom's doorstep ----------
const LEO_D: V3 = [-0.82, 1.8, 1.0];
const LEO_D_ROT = 0.6;
const MOM_D: V3 = [0.82, 1.92, 0.62];
const MOM_D_ROT = -0.6;
// the knock close-up cheats them closer so her hand reaches the box
const LEO_KN: V3 = [-0.62, 1.8, 1.0];
const LEO_KN_ROT = 0.72;
const MOM_KN: V3 = [0.62, 1.92, 0.62];
const MOM_KN_ROT = -0.72;
const BRAIN_D: V3 = [-1.35, 4.9, 1.3];
const CAM_DOOR: Cam = { pos: [0.0, 3.7, 15.6], target: [0.0, 3.4, 0.7], fov: 30 };
const CAM_DOOR_IN: Cam = { pos: [0.0, 3.75, 13.6], target: [0.0, 3.45, 0.7], fov: 30 };
const BOX_HAND_LOCAL: V3 = [0, 0.86, 0.95]; // arms out, presenting the box
const PRESENT: Hands = { left: [-0.5, 0.8, 0.9], right: [0.5, 0.8, 0.9], curl: 0.8 };
const HUG_LOCAL: V3 = [0, 0.78, 0.66];
const HUG: Hands = { left: [-0.5, 0.74, 0.62], right: [0.5, 0.74, 0.62], curl: 0.85 };
const HALL_SPOT: V3 = [1.3, 3.4, -1.6]; // where the boxes fly out from (inside the hallway)

// ---------- 2D overlays ----------
const KITCHEN_BG = "#4F8DEA";
const DAY_BG = "linear-gradient(180deg, #7FC0F2 0%, #BFE2FA 55%, #E8F5FD 100%)";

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

const Haze: React.FC<{ o: number }> = ({ o }) => (o <= 0 ? null : <AbsoluteFill style={{ background: "radial-gradient(ellipse at 60% 35%, rgba(70,70,74,0.0) 20%, rgba(60,60,64,0.75) 100%)", opacity: o }} />);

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
        hoarding Mom's containers 🥡
      </div>
    </div>
  );
};

export const Episode09: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <EpisodeAt t={frame / fps} />;
};

// the cold-open frame, also used by the loop shot and the cover
const KitchenHold: React.FC<{ t: number; cam: Cam; n: number; talking: boolean; leoExpr: LeoExpression; brainExpr?: BrainExpression; brainAlarm?: number }> = ({
  t,
  cam,
  n,
  talking,
  leoExpr,
  brainExpr = "alarm",
  brainAlarm,
}) => (
  <Canvas3D cam={cam}>
    <LeoKitchen t={t} />
    <Person s={{ pos: LEO_K, rotY: 0, expr: leoExpr, hands: HOLD, headTilt: n > 1 ? -0.05 : 0.06 }} />
    {n === 1 ? (
      <GlassBox position={toWorld(LEO_K, 0, BOX_LOCAL)} rotation={[BOX_TILT * 0.5, 0, 0]} fill="empty" />
    ) : (
      <Stack pos={LEO_K} rotY={0} n={n} fill="empty" />
    )}
    <BrainAt
      t={t}
      b={{
        pos: BRAIN_K,
        expr: brainExpr,
        alarm: brainAlarm ?? (talking ? 0.9 : 0.5),
        shake: talking ? 1 : 0.4,
        look: [-0.5, -0.4, 0],
        arms: talking ? ALARM_ARMS(t) : POINT_ARMS(t),
      }}
    />
  </Canvas3D>
);

export const EpisodeAt: React.FC<{ t: number }> = ({ t }) => {
  let scene: React.ReactNode = null;
  let bg: string = KITCHEN_BG;
  const overlays: React.ReactNode[] = [];

  if (inScene(t, SCENES.cold)) {
    const push = easeInOut(seg(t, 0.1, 4.3));
    const cam: Cam = { pos: lerp3(CAM_K.pos, CAM_K_IN.pos, push), target: lerp3(CAM_K.target, CAM_K_IN.target, push), fov: 30 };
    const brainTalk = t < 2.15 || (t >= 3.38 && t < 4.3);
    const leoTalk = t >= 2.15 && t < 3.38;
    scene = <KitchenHold t={t} cam={cam} n={1} talking={brainTalk} leoExpr={leoTalk ? "deadpan" : "frozen"} />;
    if (t < 2.15) overlays.push(<RedPulse key="rp" o={0.18 + 0.14 * Math.sin(t * Math.PI * 4)} />);
    if (t >= 3.5) overlays.push(<Pop key="test" t={t} t0={3.62} x={810} y={880} text="📝 TEST" size={84} bg="#FFFFFF" color="#E3262E" rot={-10} wobble={0.5} />);
  } else if (inScene(t, SCENES.nugget)) {
    // close: the right hand drops one nugget into the box
    const dropG = seg(t, T.drop, T.plink);
    const landed = t >= T.plink;
    const holdR: V3 = [0.32, 1.32, 0.72];
    const leftUnder: V3 = [-0.2, 0.62, 0.7];
    const relax = easeOut(seg(t, T.plink + 0.1, T.plink + 0.5));
    const hands: Hands = { left: leftUnder, right: lerp3(holdR, [0.5, 0.74, 0.64], relax), curl: 0.8 };
    const boxW = toWorld(LEO_K, 0, BOX_LOCAL);
    const palm = add3(LEO_K, handFrame(1, holdR).palm);
    const from: V3 = add3(palm, [-0.05, -0.12, 0.05]);
    const to: V3 = add3(boxW, [0.05, -BOX.h / 2 + 0.07, 0.02]);
    const bounce = landed ? Math.abs(Math.sin((t - T.plink) * 18)) * 0.08 * Math.exp(-(t - T.plink) * 6) : 0;
    const shake = t >= T.plink + 0.1 && t < 6.55 ? 0.25 : 0;
    scene = (
      <Canvas3D cam={shakeCam(CAM_NUG, t, shake)}>
        <LeoKitchen t={t} />
        <Person s={{ pos: LEO_K, rotY: 0, expr: landed ? "awkward_smile" : "frozen", hands, headTilt: 0.28 }} />
        <GlassBox position={boxW} rotation={[BOX_TILT, 0, 0]} noLid fill={landed && bounce < 0.001 ? "nugget" : "empty"} />
        {!landed || bounce >= 0.001 ? <Nugget position={landed ? add3(to, [0, bounce, 0]) : lerp3(from, to, easeIn(dropG))} rotation={[0, t * 3, 0]} scale={1.15} /> : null}
        <BrainAt
          t={t}
          b={{
            pos: BRAIN_NUG,
            expr: landed ? "alarm" : "calm",
            alarm: landed ? 0.8 : 0,
            shake: landed ? 1 : 0,
            look: [-0.6, -0.7, 0],
            arms: landed ? ALARM_ARMS(t) : undefined,
          }}
        />
      </Canvas3D>
    );
    if (landed) overlays.push(<Pop key="plink" t={t} t0={T.plink} t1={T.plink + 0.55} x={640} y={1040} text="plink." size={52} rot={6} />);
    if (t >= 4.9) overlays.push(<RedPulse key="rp" o={0.14 + 0.1 * Math.sin(t * Math.PI * 4)} />);
  } else if (inScene(t, SCENES.cook)) {
    const { counterY: cy, counterZ: cz, stoveX: sx } = KITCHEN;
    const fire = t >= T.fire && t < T.fireOut + 0.3;
    const fk = clamp((t - T.fire) / 0.12) * (1 - clamp((t - T.fireOut) / 0.3));
    const turned = t >= T.turn;
    const alarm = t >= T.alarm0;
    const leoHob: V3 = [0.3, 1.8, 0.25];
    const leoFront: V3 = [0.75, 1.8, 0.55];
    const panRight: V3 = [0.5, 0.86, 0.72];
    let leo: React.ReactNode;
    let pan: React.ReactNode = null;
    if (!turned) {
      // at the hob, 3/4 from behind; FWOOSH: he spins to camera and throws his arms up
      const spin = easeOut(seg(t, T.fire, T.fire + 0.16));
      const jump = fire ? 0.1 * Math.abs(Math.sin((t - T.fire) * 9)) : 0;
      const hands: Hands = t < T.fire ? { left: [-0.3, 0.45, 0.8], right: [0.4, 0.5, 0.85], curl: 0.6 } : PANIC;
      const rot = lerp(2.3, 0.25, spin);
      leo = <Person s={{ pos: add3(leoHob, [0, jump, 0]), rotY: rot, expr: t < T.fire ? "calm" : "panic", hands, headTilt: t < T.fire ? 0.25 : -0.05, headTurn: t >= T.fire ? 0.35 : 0 }} />;
    } else {
      // after: soot on his face, holding the pan with a black brick on it
      const rot = 0;
      const pos = leoFront;
      const hands: Hands = { left: [-0.45, 0.35, 0.55], right: panRight, curl: 0.9 };
      leo = <Person s={{ pos, rotY: rot, expr: t >= 10.65 ? "awkward_smile" : "frozen", hands, headTilt: 0.18, extra: <Soot /> }} />;
      const palm = handFrame(1, panRight).palm;
      const panW = toWorld(pos, rot, add3(palm, [-0.7, 0.02, 0.12]));
      pan = <FryingPan position={panW} rotation={[0.38, rot, 0]} scale={0.85} brick />;
    }
    const cam: Cam = turned ? { pos: [1.0, 3.95, 11.8], target: [1.0, 3.3, 0.5], fov: 30 } : { pos: [0.95, 4.0, 13.2], target: [0.95, 3.35, -0.2], fov: 30 };
    scene = (
      <Canvas3D cam={shakeCam(cam, t, fire ? 0.5 : 0)}>
        <LeoKitchen t={t} alarm={alarm} pan={!turned} />
        {leo}
        {pan}
        <Flames position={[sx - 0.1, cy + 0.22, cz + 0.15]} t={t} k={fk} scale={1.1} />
        <SmokePuffs origin={[sx - 0.1, cy + 0.4, cz + 0.2]} t={t} t0={T.fire + 0.1} t1={11.6} n={16} rise={2.6} dark={0.55} spread={0.7} />
        {turned ? <SmokePuffs origin={add3(leoFront, [0.0, 2.45, 0.1])} t={t} t0={T.turn} t1={11.6} n={6} rise={1.0} dark={0.4} spread={0.5} seed={9} /> : null}
        <BrainAt
          t={t}
          b={{
            pos: turned ? [1.95, 4.45, 0.9] : [2.25, 4.75, 0.45],
            expr: turned ? (t >= 10.65 ? "smug" : "alarm") : "alarm",
            alarm: turned ? (t >= 10.65 ? 0.15 : 0.6) : 0.85,
            shake: turned && t >= 10.65 ? 0 : 1,
            look: turned ? [-0.6, -0.5, 0] : [-0.5, -0.3, 0],
            arms: turned && t >= 10.65 ? undefined : ALARM_ARMS(t),
            armsUp: turned && t >= 10.65,
          }}
        />
      </Canvas3D>
    );
    overlays.push(<Haze key="hz" o={clamp((t - T.fire - 0.3) / 1.5) * 0.45 * (1 - clamp((t - 10.8) / 0.8) * 0.5)} />);
    if (t >= T.fire) overlays.push(<Pop key="fw" t={t} t0={T.fire} t1={T.fire + 0.9} x={700} y={1000} text="FWOOSH!" size={92} bg="#FF7A1A" color="#FFFFFF" rot={-6} wobble={0.6} />);
    if (alarm && t < 11.6) {
      const k = Math.floor((t - T.alarm0) / 0.45);
      if (k % 2 === 0 && t < 10.4) overlays.push(<Pop key={`bp${k}`} t={t} t0={T.alarm0 + k * 0.45} t1={T.alarm0 + k * 0.45 + 0.4} x={k % 4 === 0 ? 260 : 820} y={k % 4 === 0 ? 560 : 640} text="BEEP!" size={66} bg="#E3262E" color="#FFFFFF" rot={k % 4 === 0 ? -8 : 7} />);
    }
    if (!turned && t < T.fire) overlays.push(<RedPulse key="rp" o={0.1} />);
  } else if (inScene(t, SCENES.door) || inScene(t, SCENES.knock) || inScene(t, SCENES.proud) || inScene(t, SCENES.stack)) {
    bg = DAY_BG;

    const knock = inScene(t, SCENES.knock);
    const LP = knock ? LEO_KN : LEO_D;
    const LR = knock ? LEO_KN_ROT : LEO_D_ROT;
    const MP = knock ? MOM_KN : MOM_D;
    const MR = knock ? MOM_KN_ROT : MOM_D_ROT;
    const proud = inScene(t, SCENES.proud);
    const stack = inScene(t, SCENES.stack);
    const lid = easeOut(seg(t, T.lidPop, T.lidPop + 0.18));
    // the box: Leo presents it, Mom takes it at T.take and hugs it
    const take = easeInOut(seg(t, T.take, T.take + 0.3));
    const boxLeo = toWorld(LP, LR, BOX_HAND_LOCAL);
    const boxMom = toWorld(MP, MR, HUG_LOCAL);
    const boxP = lerp3(boxLeo, boxMom, take);
    const boxRot = lerp(LR, MR, take);
    // Mom's knocking hand
    let momHands: Hands = { left: [-0.32, 0.3, 0.55], right: [0.32, 0.3, 0.55], curl: 0.75 };
    if (t >= 13.0 && t < T.take) {
      const top = add3(boxLeo, [0, BOX.h / 2 + 0.12, 0]);
      const local = toLocal(MP, MR, top);
      const k1 = Math.exp(-Math.pow((t - T.knock1) / 0.06, 2));
      const k2 = Math.exp(-Math.pow((t - T.knock2) / 0.06, 2));
      const reachG = easeInOut(seg(t, 15.1, 15.3)) * (1 - easeInOut(seg(t, 15.85, 16.0)));
      const knockHand: V3 = add3(local, [0, 0.22 - 0.2 * (k1 + k2), 0]);
      momHands = { left: [-0.32, 0.3, 0.55], right: lerp3([0.32, 0.3, 0.55], knockHand, reachG), curl: 1.1, twist: 0 };
    }
    if (t >= T.take) {
      const handsUp: Hands = stack
        ? { left: lerp3(HUG.left, [-0.55, 0.7, 0.75], 0.0), right: [0.55 + Math.sin(t * 9) * 0.05, 1.15 + Math.sin(t * 9) * 0.12, 0.55], curl: 0.6 }
        : HUG;
      momHands = { left: lerp3([-0.32, 0.3, 0.55], HUG.left, take), right: lerp3([0.32, 0.3, 0.55], handsUp.right, take), curl: 0.85 };
    }
    // Leo's hands: present, then empty for a beat, then the stack arrives in his arms
    const nBoxes = stack ? T.boxes.filter((b) => t >= b - 0.3).length : 0;
    const leoHands: Hands = t < T.take ? PRESENT : stack && nBoxes > 0 ? HOLD : { left: [-0.42, 0.55, 0.7], right: [0.42, 0.55, 0.7], curl: 0.6 };
    const buckle = stack ? clamp(nBoxes / 5) * 0.12 : 0;
    const leoExpr: LeoExpression = t < 12.9 ? "awkward_smile" : t < 14.5 ? "frozen" : t < T.take ? "awkward_smile" : stack ? "panic" : "awkward_smile";
    let drop: { i: number; g: number; from: V3 } | null = null;
    if (stack) {
      for (let i = 0; i < 5; i++) {
        const b = T.boxes[i];
        if (t >= b - 0.3 && t < b) drop = { i, g: (t - (b - 0.3)) / 0.3, from: HALL_SPOT };
      }
    }
    const nShown = stack ? T.boxes.filter((b) => t >= b - 0.3).length : 0;
    let cam: Cam = CAM_DOOR;
    if (knock) {
      const c = add3(boxLeo, [0.15, 0.5, 0]);
      cam = { pos: add3(c, [0.35, 0.6, 5.3]), target: add3(c, [0, -0.1, 0]), fov: 30 };
    } else if (proud) cam = CAM_DOOR_IN;
    else if (stack) cam = shakeCam(CAM_DOOR, t, T.boxes.some((b) => t >= b && t < b + 0.12) ? 0.6 : 0);
    const brainExpr: BrainExpression = t < 12.9 ? "smug" : stack ? "alarm" : proud ? "calm" : "alarm";
    scene = (
      <Canvas3D cam={cam}>
        <MomDoorstep open={1} />
        <Person
          s={{
            pos: add3(LP, [0, -buckle, 0]),
            rotY: LR,
            expr: leoExpr,
            hands: leoHands,
            headTilt: stack ? -0.1 : 0.04,
            headTurn: 0,
            blush: proud ? 0.4 : 0,
            extra: <Soot />,
          }}
        />
        <Person s={{ look: MOM, pos: MP, rotY: MR, expr: t >= T.take ? "awkward_smile" : t >= 13.05 && t < 14.6 ? "deadpan" : "calm", hands: momHands, headTilt: t >= 13.05 && t < 15.9 ? 0.2 : 0.02, tears: t >= T.take ? (t - T.take) * 0.9 : 0, blush: t >= T.take ? 0.5 : 0 }} />
        <GlassBox position={boxP} rotation={[0.12, boxRot, 0]} fill="brick" noLid={t >= T.lidPop} />
        {t < T.lidPop ? (
          <group position={add3(boxLeo, [0, BOX.h / 2 + 0.03, 0])} rotation={[0.12, LR, 0]}>
            <RBox p={[0, 0, 0]} s={[BOX.w + 0.06, 0.07, BOX.d + 0.06]} color="#3D7FE0" r={0.03} />
          </group>
        ) : t < T.lidPop + 0.7 ? (
          <group position={add3(boxLeo, [0.5 * lid, BOX.h / 2 + 0.03 + 3.2 * seg(t, T.lidPop, T.lidPop + 0.7), 0.6 * lid])} rotation={[0.12 + 9 * seg(t, T.lidPop, T.lidPop + 0.7), LR, 2.5 * seg(t, T.lidPop, T.lidPop + 0.7)]}>
            <RBox p={[0, 0, 0]} s={[BOX.w + 0.06, 0.07, BOX.d + 0.06]} color="#3D7FE0" r={0.03} />
          </group>
        ) : null}
        <SmokePuffs origin={add3(boxLeo, [0, 0.15, 0.3])} t={t} t0={T.lidPop} t1={T.lidPop + 0.25} n={6} rise={0.7} dark={0.6} spread={0.35} seed={4} life={0.65} />
        {nShown > 0 ? <Stack pos={add3(LP, [0, -buckle, 0])} rotY={LR} n={nShown} fill="food" drop={drop} /> : null}
        {knock ? null : (
          <BrainAt
            t={t}
            b={{
              pos: BRAIN_D,
              expr: brainExpr,
              alarm: stack ? 0.3 + nBoxes * 0.12 : brainExpr === "alarm" ? 0.5 : 0,
              shake: stack ? 1 : 0.2,
              look: [0.6, -0.3, 0],
              arms: brainExpr === "alarm" ? ALARM_ARMS(t) : undefined,
              armsUp: brainExpr === "smug",
            }}
          />
        )}
      </Canvas3D>
    );
    if (t >= T.lidPop && t < T.lidPop + 0.8) overlays.push(<Pop key="poof" t={t} t0={T.lidPop} t1={T.lidPop + 0.8} x={430} y={930} text="POOF!" size={72} bg="#4A4A50" color="#FFFFFF" rot={-6} />);
    if (knock) {
      overlays.push(<Pop key="k1" t={t} t0={T.knock1} x={300} y={780} text="KNOCK!" size={84} rot={-8} />);
      overlays.push(<Pop key="k2" t={t} t0={T.knock2} x={770} y={900} text="KNOCK!" size={84} rot={7} />);
    }
    if (stack) {
      T.boxes.forEach((b, i) => {
        if (t >= b) overlays.push(<Pop key={`n${i}`} t={t} t0={b} t1={b + 0.32} x={i % 2 ? 300 : 760} y={760 - i * 40} text="THUNK!" size={56} rot={i % 2 ? -7 : 7} />);
      });
      if (t >= T.boxes[4] + 0.05) overlays.push(<Pop key="x5" t={t} t0={T.boxes[4] + 0.05} x={790} y={1070} text="×5" size={90} bg="#E3262E" color="#FFFFFF" rot={8} />);
      if (nBoxes >= 4) overlays.push(<RedPulse key="rp" o={0.1 + 0.08 * Math.sin(t * Math.PI * 4)} />);
    }
  } else if (inScene(t, SCENES.loop)) {
    // hard cut home: the cold-open framing, five empty boxes in his arms
    scene = <KitchenHold t={t} cam={CAM_K} n={5} talking leoExpr="frozen" />;
    overlays.push(<RedPulse key="rp" o={0.2 + 0.14 * Math.sin(t * Math.PI * 4)} />);
  }

  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill>{scene}</AbsoluteFill>
      {overlays}
      <ShareCard t={t} t0={T.share0} t1={T.share1} />
      <TitleCard text="Returning Mom's Christmas leftovers box" top={265} size={46} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Reel cover: Leo frozen with the empty box, the brain glowing red; title in the 3:4 grid-safe centre.
const COVER_T = 1.05;
export const Cover09: React.FC = () => (
  <AbsoluteFill style={{ background: KITCHEN_BG }}>
    <AbsoluteFill>
      <KitchenHold t={COVER_T} cam={{ pos: [0.3, 3.7, 12.0], target: [0.3, 3.25, 0.45], fov: 30 }} n={1} talking leoExpr="frozen" brainAlarm={1} />
    </AbsoluteFill>
    <RedPulse o={0.2} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1255, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 36,
          padding: "22px 50px 28px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 84,
          lineHeight: 1.06,
          color: "#111111",
          textAlign: "center",
          boxShadow: "0 14px 36px rgba(0,0,0,0.25)",
        }}
      >
        Mom's box can't
        <br />
        go back <span style={{ color: "#E3262E" }}>EMPTY</span>
      </div>
    </div>
  </AbsoluteFill>
);
