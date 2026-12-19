import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Leo, LeoLook } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { CameraRig } from "../../components/scenes/CameraRig";
import { Lights } from "../../dev/LookSetup";
import { StreetScene } from "../../components/scenes/StreetScene";
import { EarPhone } from "../../components/scenes/CallSets";
import { OfficeFront, WigShopInside, ShopOutside, Hallway, Tumbleweed, DOOR_X } from "../../components/scenes/WalkSets";
import { TitleCard } from "../../components/ui/TitleCard";
import { TimedCaptions } from "../../components/ui/TimedCaptions";
import { oswald } from "../../config/fonts";
import { V3 } from "../../components/characters/rig";
import { LeoExpression, BrainExpression } from "../../config/characters";
import { LINES, SCENES, T } from "./script";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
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

// ---------- cast ----------
const CW: Partial<LeoLook> = {
  skin: "#C68A62",
  hair: "#2A1A14",
  hairStyle: "pony",
  outfit: "shirt",
  top: "#7B5CC4",
  topShade: "#684CB0",
  pants: "#2D3748",
  shoe: "#1A202C",
};

// shoulder-length hair for the coworker (head space), so she reads clearly from the front
const LongHair: React.FC = () => (
  <group>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.56, -0.32, -0.08]} rotation={[0, 0, sd * -0.08]} scale={[0.5, 1.55, 0.9]} castShadow>
        <icosahedronGeometry args={[0.3, 1]} />
        <meshStandardMaterial color="#2A1A14" flatShading roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[0, -0.3, -0.36]} scale={[1.55, 1.45, 0.7]} castShadow>
      <icosahedronGeometry args={[0.4, 1]} />
      <meshStandardMaterial color="#2A1A14" flatShading roughness={0.8} />
    </mesh>
  </group>
);

type Cam = { pos: V3; target: V3; fov: number };
type Hands = { left: V3; right: V3; curl?: number; twist?: number };
const SIDES: Hands = { left: [-0.6, -0.12, 0.08], right: [0.6, -0.12, 0.08], curl: 0.45, twist: -Math.PI / 2 };
const STIFF: Hands = { left: [-0.52, -0.2, 0.02], right: [0.52, -0.2, 0.02], curl: 0.25, twist: -Math.PI / 2 };
const swing = (ph: number, amp = 1): Hands => ({
  left: [-0.6, -0.12, 0.08 + Math.sin(ph) * 0.28 * amp],
  right: [0.6, -0.12, 0.08 - Math.sin(ph) * 0.28 * amp],
  curl: 0.45,
  twist: -Math.PI / 2,
});
const EAR_L: V3 = [-0.58, 1.72, 0.22];
const waveHand = (t: number, side: -1 | 1): V3 => [side * (0.62 + Math.sin(t * 18) * 0.14), 1.95, 0.35];

type PersonState = {
  look?: Partial<LeoLook>;
  pos: V3;
  rotY: number;
  expr: LeoExpression;
  hands?: Hands;
  headTurn?: number;
  headTilt?: number;
  blush?: number;
  stride?: number;
  strideAmp?: number;
  headChildren?: React.ReactNode;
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
    handTargets={s.hands ?? SIDES}
    blush={s.blush ?? 0}
    stride={s.stride}
    strideAmp={s.strideAmp ?? 1}
    headChildren={
      s.look === CW ? (
        <>
          <LongHair />
          {s.headChildren}
        </>
      ) : (
        s.headChildren
      )
    }
  />
);

const BR_SCALE = 1.15;
type BrainState = { pos: V3; expr: BrainExpression; alarm?: number; look?: V3; arms?: { left: V3; right: V3 }; armsUp?: boolean; shake?: number; hover?: boolean; rot?: V3 };
const BrainAt: React.FC<{ b: BrainState; t: number }> = ({ b, t }) => (
  <Brain
    position={[b.pos[0] + Math.sin(t * 63) * 0.03 * (b.shake ?? 0), b.pos[1] + Math.abs(Math.sin(t * 51)) * 0.03 * (b.shake ?? 0), b.pos[2]]}
    rotation={b.rot}
    expression={b.expr}
    alarm={b.alarm ?? 0}
    look={b.look ?? [0, 0, 0]}
    arms={b.arms}
    armsUp={b.armsUp}
    hover={b.hover ?? true}
    scale={BR_SCALE}
  />
);
const ALARM_ARMS = (t: number) => ({ left: [-0.4, 0.5 + Math.sin(t * 30) * 0.05, 0.3] as V3, right: [0.4, 0.5 + Math.sin(t * 30 + 1) * 0.05, 0.3] as V3 });
const POINT_ARMS = (t: number) => ({ left: [-0.68, -0.3, 0.25] as V3, right: [0.62, 0.35 + Math.sin(t * 14) * 0.1, 0.35] as V3 });
const EYES_ARMS = { left: [-0.24, 0.12, 0.62] as V3, right: [0.24, 0.12, 0.62] as V3 };

const Canvas3D: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 3, 12], fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, alpha: true }} flat shadows>
    <Lights />
    <CameraRig position={cam.pos} target={cam.target} fov={cam.fov} />
    {children}
  </ThreeCanvas>
);

// ---------- 2D overlays ----------
const SKY_EVENING = "linear-gradient(180deg, #FF8E6B 0%, #FFB27A 38%, #FFD9A0 70%, #FCE8C4 100%)";
const SKY_MORNING = "linear-gradient(180deg, #7CC6FF 0%, #A9DBFF 50%, #DDF1FF 100%)";

const TimeTag: React.FC<{ t: number; t0: number; text: string; x?: number }> = ({ t, t0, text, x = 70 }) => {
  const g = t - t0;
  if (g < 0 || g > 1.5) return null;
  const s = backOut(clamp(g / 0.25));
  const o = 1 - seg(g, 1.25, 1.5);
  return (
    <div style={{ position: "absolute", left: x, top: 470, scale: String(s), opacity: o, transformOrigin: "0% 0%" }}>
      <div
        style={{
          backgroundColor: "#FFE14D",
          color: "#111111",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 50,
          lineHeight: 1,
          padding: "14px 30px 16px",
          borderRadius: 18,
          rotate: "-3deg",
          boxShadow: "0 8px 0 rgba(0,0,0,0.18)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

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
  const s = backOut(clamp(g / 0.22));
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

// ---------- the walk: both walk toward camera-right; the street scrolls past (treadmill keeps shadows near the origin) ----------
const WALK_SPEED = 1.25;
const LEO_W: V3 = [0, 1.8, 4.0];
const CW_W: V3 = [0, 1.8, 2.25];
const FACE_X = Math.PI / 2;
const BRAIN_W: V3 = [0.3, 5.05, 4.3];
const CAM_WALK: Cam = { pos: [15.7, 3.55, 11.3], target: [0, 2.75, 3.15], fov: 30 };
const CAM_WALK_CLOSE: Cam = { pos: [13.2, 3.6, 10.0], target: [0, 2.95, 3.15], fov: 30 };
const brainRot: V3 = [0, 1.0, 0]; // turn the brain toward the camera

type WalkState = {
  t: number;
  cam: Cam;
  sx: number; // how far along the street
  night: number;
  leo: PersonState;
  cw: PersonState;
  brain: BrainState;
  tumble?: { pos: V3; spin: number } | null;
};
const WalkShot: React.FC<{ s: WalkState }> = ({ s }) => (
  <Canvas3D cam={s.cam}>
    <directionalLight position={[12, 6, 6]} intensity={0.7} color="#FFE2C4" />
    <group position={[-s.sx, 0, 0]}>
      <StreetScene furniture={false} night={s.night} farSide={false} />
    </group>
    <Person s={s.leo} />
    <Person s={s.cw} />
    <BrainAt t={s.t} b={s.brain} />
    {s.tumble ? <Tumbleweed position={s.tumble.pos} spin={s.tumble.spin} scale={1.25} /> : null}
  </Canvas3D>
);

const walkers = (t: number, over: { leo?: Partial<PersonState>; cw?: Partial<PersonState> } = {}, stiff = false): { leo: PersonState; cw: PersonState } => ({
  leo: { pos: LEO_W, rotY: FACE_X, expr: "frozen", stride: t * 6.2, hands: stiff ? STIFF : swing(t * 6.2, 0.8), strideAmp: stiff ? 0.7 : 1, ...over.leo },
  cw: { look: CW, pos: CW_W, rotY: FACE_X, expr: "calm", stride: t * 6.2 + 0.5, hands: stiff ? STIFF : swing(t * 6.2 + 0.5, 0.8), strideAmp: stiff ? 0.7 : 1, ...over.cw },
});

// ---------- the wig shop: camera inside, looking out through the window ----------
const CAM_SHOP: Cam = { pos: [-0.8, 3.75, -15.5], target: [-0.8, 3.6, 1.5], fov: 30 };
const LEO_SHOP: V3 = [-0.35, 1.8, 1.35];
const CW_SHOP: V3 = [-1.75, 1.8, 1.55];

// ---------- the hallway ----------
const CAM_HALL: Cam = { pos: [0, 3.5, 16.8], target: [0, 3.0, 0], fov: 30 };
const LEO_DOOR: V3 = [-0.8, 1.8, 0.95];
const CW_DOOR: V3 = [0.8, 1.8, 0.95];

export const Episode06: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <EpisodeAt t={frame / fps} />;
};

export const EpisodeAt: React.FC<{ t: number }> = ({ t }) => {
  let scene: React.ReactNode = null;
  let bg = SKY_EVENING;
  const overlays: React.ReactNode[] = [];
  let shake: [number, number] = [0, 0];

  if (inScene(t, SCENES.cold) || inScene(t, SCENES.loop)) {
    // the silent walk: both staring ahead, the brain glowing red
    const loop = inScene(t, SCENES.loop);
    const t0 = loop ? SCENES.loop[0] : 0;
    const push = easeOut(seg(t, t0, t0 + 2.4));
    const cam: Cam = { pos: lerp3(CAM_WALK.pos, CAM_WALK_CLOSE.pos, push), target: lerp3(CAM_WALK.target, CAM_WALK_CLOSE.target, push), fov: 30 };
    const w = walkers(t, { leo: { expr: "frozen", headTilt: -0.04 }, cw: { expr: "calm", headTilt: -0.02 } }, true);
    if (loop) bg = SKY_MORNING;
    scene = (
      <WalkShot
        s={{
          t,
          cam,
          sx: loop ? 70 + WALK_SPEED * t : 40 + WALK_SPEED * t,
          night: loop ? 0 : 0.3,
          ...w,
          brain: { pos: BRAIN_W, rot: brainRot, expr: "alarm", alarm: 0.85, shake: 1, look: [0.4, 0, 0], arms: ALARM_ARMS(t) },
        }}
      />
    );
    overlays.push(<RedPulse key="rp" o={0.2 + 0.15 * Math.sin(t * Math.PI * 2 * 2)} />);
  } else if (inScene(t, SCENES.flash)) {
    // outside the office: the big goodbye, then both turn the same way
    const turn = easeInOut(seg(t, T.turn[0], T.turn[1]));
    const walk = Math.max(0, t - T.walkFrom);
    const dx = walk * WALK_SPEED;
    const glance = easeInOut(seg(t, T.glance[0], T.glance[1]));
    const panX = dx * 0.85;
    const cam: Cam = { pos: [panX, 3.4, 19.6], target: [panX, 2.75, 1.6], fov: 30 };
    const cwWave = t >= T.waveCw[0] && t < T.waveCw[1] + 0.3;
    const leoWave = t >= T.waveLeo[0] && t < T.waveLeo[1] + 0.2;
    const walking = walk > 0;
    const leoPos: V3 = [-0.95 + dx, 1.8, 2.6];
    const cwPos: V3 = [0.95 + dx, 1.8, 2.6];
    scene = (
      <Canvas3D cam={cam}>
        <group position={[-30, 0, 0]}>
          <StreetScene furniture={false} night={0.25} farSide={false} />
        </group>
        <OfficeFront x={0} />
        <Person
          s={{
            pos: leoPos,
            rotY: lerp(0, FACE_X, turn),
            expr: glance > 0.5 ? "frozen" : "calm",
            headTurn: glance * 0.55,
            stride: walking ? t * 6.2 : undefined,
            hands: leoWave ? { left: SIDES.left, right: waveHand(t, 1), curl: 0.1, twist: 0 } : walking ? swing(t * 6.2, 0.8) : SIDES,
          }}
        />
        <Person
          s={{
            look: CW,
            pos: cwPos,
            rotY: lerp(0, FACE_X, turn),
            expr: glance > 0.5 ? "frozen" : "calm",
            headTurn: glance * 1.0,
            stride: walking ? t * 6.2 + 0.5 : undefined,
            hands: cwWave ? { left: waveHand(t + 0.2, -1), right: SIDES.right, curl: 0.1, twist: 0 } : walking ? swing(t * 6.2 + 0.5, 0.8) : SIDES,
          }}
        />
        <BrainAt
          t={t}
          b={{
            pos: add3(leoPos, [-0.35, 3.25, 0.25]),
            expr: t > 5.45 ? "alarm" : "calm",
            alarm: t > 5.45 ? 0.5 : 0,
            shake: t > 5.45 ? 0.6 : 0,
            look: t > 5.45 ? [0.5, -0.1, 0] : [0, 0, 0],
            arms: t > 5.45 ? ALARM_ARMS(t) : undefined,
          }}
        />
      </Canvas3D>
    );
    overlays.push(<TimeTag key="tag" t={t} t0={SCENES.flash[0]} text="6 MINUTES EARLIER" />);
  } else if (inScene(t, SCENES.walk1)) {
    // "So... we meet again." Then a tumbleweed.
    const talk = t >= 7.95 && t < 9.4;
    const cwTalk = t >= 10.2 && t < 11.3;
    const leoLook = easeInOut(seg(t, 7.7, 8.0)) * (1 - easeInOut(seg(t, 11.2, 11.5)));
    const cwLook = easeInOut(seg(t, 10.0, 10.3)) * (1 - easeInOut(seg(t, 11.2, 11.5)));
    const tw = seg(t, T.tumble[0], T.tumble[1]);
    const w = walkers(t, {
      leo: { expr: talk ? "awkward_smile" : t > 9.4 && t < 11.3 ? "frozen" : "frozen", headTurn: -0.55 * leoLook, headTilt: 0.02, blush: talk ? 0.35 : 0 },
      cw: { expr: cwTalk ? "awkward_smile" : "calm", headTurn: 0.6 * cwLook },
    });
    const villain = t >= 9.4 && t < 10.3;
    scene = (
      <WalkShot
        s={{
          t,
          cam: CAM_WALK,
          sx: 40 + WALK_SPEED * t,
          night: 0.3,
          ...w,
          brain: {
            pos: BRAIN_W,
            rot: brainRot,
            expr: villain ? "alarm" : t < 7.95 ? "alarm" : "calm",
            alarm: villain ? 0.6 : t < 7.95 ? 0.35 : 0,
            shake: villain ? 0.8 : 0,
            look: [-0.3, -0.1, 0],
            arms: t < 7.95 ? POINT_ARMS(t) : villain ? ALARM_ARMS(t) : undefined,
          },
          tumble: tw > 0 && tw < 1 ? { pos: [3.2, 0.7 + Math.abs(Math.sin(tw * 9)) * 0.4, lerp(9.5, -1.5, tw)], spin: tw * 14 } : null,
        }}
      />
    );
    if (t >= 9.45 && t < 10.3) overlays.push(<Pop key="vil" t={t} t0={9.5} x={420} y={480} text="😈" size={110} bg="transparent" rot={-8} />);
    if (tw > 0 && tw < 1) overlays.push(<Pop key="cr" t={t} t0={T.tumble[0] + 0.1} x={760} y={620} text="*cricket*" size={56} rot={6} />);
  } else if (inScene(t, SCENES.call) || inScene(t, SCENES.stop)) {
    // the fake phone call, then the real ring; then STOP
    const stop = inScene(t, SCENES.stop);
    const up = easeInOut(seg(t, T.phoneUp[0], T.phoneUp[1]));
    const ringing = t >= T.ring && !stop;
    const halted = stop && t >= T.halt;
    const haltT = T.halt;
    const tWalk = halted ? haltT : t;
    const cwExtra = halted ? Math.min(0.6, (t - haltT) * WALK_SPEED) : 0;
    const cwWalking = halted ? t - haltT < 0.45 : true;
    const leoTurn = easeInOut(seg(t, 17.55, 17.9));
    const phoneDown = easeInOut(seg(t, 16.9, 17.2));
    const onPhone = !stop && up > 0;
    const jit = ringing ? Math.sin(t * 90) * 0.06 : 0;
    const leoHands: Hands = onPhone ? { left: lerp3(SIDES.left, EAR_L, up * (1 - phoneDown)), right: SIDES.right, curl: 0.7, twist: 0 } : halted ? SIDES : swing(t * 6.2, 0.8);
    const w = walkers(tWalk, {
      leo: {
        expr: ringing ? "panic" : halted ? "frozen" : onPhone ? "awkward_smile" : "frozen",
        headTurn: ringing ? 0.15 : halted ? -0.3 * leoTurn : 0,
        headTilt: ringing ? -0.08 : 0,
        rotY: lerp(FACE_X, Math.PI * 0.82, leoTurn),
        hands: leoHands,
        stride: halted ? undefined : t * 6.2,
        headChildren:
          onPhone && up > 0.6 ? (
            <group rotation={[0, 0, jit]}>
              <EarPhone side={-1} />
            </group>
          ) : null,
      },
      cw: {
        pos: add3(CW_W, [cwExtra, 0, 0]),
        expr: ringing ? "frozen" : halted ? "frozen" : "calm",
        headTurn: ringing ? 0.7 : halted ? 0.5 * easeInOut(seg(t, 17.7, 18.0)) : 0,
        stride: cwWalking ? t * 6.2 + 0.5 : undefined,
        hands: cwWalking ? swing(t * 6.2 + 0.5, 0.8) : SIDES,
      },
    });
    const sx = 40 + WALK_SPEED * tWalk;
    scene = (
      <WalkShot
        s={{
          t,
          cam: stop ? { pos: lerp3(CAM_WALK.pos, CAM_WALK_CLOSE.pos, easeOut(seg(t, T.halt, T.halt + 0.3))), target: lerp3(CAM_WALK.target, CAM_WALK_CLOSE.target, easeOut(seg(t, T.halt, T.halt + 0.3))), fov: 30 } : CAM_WALK,
          sx,
          night: 0.3,
          ...w,
          brain: {
            pos: add3(BRAIN_W, [0, 0, 0]),
            rot: brainRot,
            expr: ringing || stop || t < 13.6 ? "alarm" : "smug",
            alarm: ringing ? 0.9 : stop ? 0.5 : t < 13.6 ? 0.3 : 0,
            shake: ringing ? 1 : stop ? 0.5 : 0,
            look: [0.3, 0, 0],
            arms: ringing || stop ? ALARM_ARMS(t) : t < 13.6 ? POINT_ARMS(t) : undefined,
          },
        }}
      />
    );
    if (ringing) {
      overlays.push(<Pop key="ring" t={t} t0={T.ring} x={300} y={650} text="📱 RING RING!" size={64} rot={-6} wobble={4} />);
      overlays.push(<RedPulse key="rp" o={0.18} />);
    }
    if (halted) overlays.push(<Pop key="stop" t={t} t0={T.halt} t1={18.3} x={760} y={640} text="STOP!" size={86} bg="#E3262E" color="#FFFFFF" rot={6} />);
  } else if (inScene(t, SCENES.wig)) {
    // inside the wig shop: Leo staring in between the wigs; she joins him
    const cwIn = easeInOut(seg(t, T.cwIn[0], T.cwIn[1]));
    const cwTurn = easeInOut(seg(t, T.cwIn[1] - 0.15, T.cwIn[1] + 0.2));
    const lean = easeInOut(seg(t, 19.85, 20.2)) * (1 - easeInOut(seg(t, 21.2, 21.5)));
    const dog = t >= 21.3;
    const covered = t >= T.facepalm;
    const push = easeInOut(seg(t, SCENES.wig[0], SCENES.wig[1]));
    const cam: Cam = { pos: lerp3(CAM_SHOP.pos, [-0.8, 3.75, -13.8], push), target: CAM_SHOP.target, fov: 30 };
    const cwPos = lerp3([-4.6, 1.8, 1.7], CW_SHOP, cwIn);
    bg = SKY_EVENING;
    scene = (
      <Canvas3D cam={cam}>
        <directionalLight position={[0.5, 6, -9]} intensity={1.5} color="#FFF1E6" />
        <pointLight position={[-0.8, 3.6, -1.2]} intensity={6} distance={6} color="#FFD3E2" />
        <WigShopInside />
        <ShopOutside night={0.3} />
        <Person
          s={{
            pos: LEO_SHOP,
            rotY: Math.PI,
            expr: dog ? "awkward_smile" : "frozen",
            headTurn: dog ? -0.25 : t > 20.1 && t < 21.3 ? -0.35 : 0,
            headTilt: 0.12,
            blush: dog ? 0.6 : 0,
            hands: { left: [-0.42, 0.75, 0.5], right: [0.42, 0.75, 0.5], curl: 0.6, twist: 0 },
          }}
        />
        <Person
          s={{
            look: CW,
            pos: cwPos,
            rotY: lerp(Math.PI / 2, Math.PI - 0.15, cwTurn),
            expr: t >= 20.0 && t < 21.3 ? "calm" : t >= 21.3 ? "frozen" : "calm",
            headTurn: t >= 21.6 ? 0.45 : 0,
            headTilt: 0.1 + lean * 0.12,
            stride: cwIn > 0 && cwIn < 1 ? t * 7 : undefined,
            hands: SIDES,
          }}
        />
        <BrainAt
          t={t}
          b={{
            pos: add3(LEO_SHOP, [0.35, 2.85, 0.25]),
            rot: [0, Math.PI, 0],
            expr: covered ? "sad" : dog ? "alarm" : "calm",
            alarm: dog && !covered ? 0.4 : 0,
            look: [0.2, -0.2, 0],
            arms: covered ? EYES_ARMS : undefined,
          }}
        />
      </Canvas3D>
    );
    if (dog) overlays.push(<Pop key="dog" t={t} t0={21.95} x={790} y={650} text="🐶?" size={100} bg="transparent" rot={8} />);
  } else if (inScene(t, SCENES.home) || inScene(t, SCENES.twist) || inScene(t, SCENES.bye)) {
    // the flat-block hallway: home free... then she walks up to the next door
    const leoIn = easeInOut(seg(t, T.leoIn[0], T.leoIn[1]));
    const leoToDoor = easeInOut(seg(t, T.leoIn[1], T.leoIn[1] + 0.3));
    const cwWalk = seg(t, T.cwWalk[0], T.cwWalk[1]);
    const cwToDoor = easeInOut(seg(t, T.cwWalk[1], T.cwWalk[1] + 0.3));
    const sw = easeInOut(seg(t, T.look[0], T.swivel[1]));
    const backToDoor = easeInOut(seg(t, 31.85, 32.25));
    const slammed = t >= 32.55;
    const leoPos = lerp3([-4.8, 1.8, 0.95], LEO_DOOR, leoIn);
    const cwPos = lerp3([4.8, 1.8, 0.95], CW_DOOR, easeInOut(cwWalk));
    const leoDoorRot = Math.PI + 0.5;
    let leoRot = lerp(FACE_X, leoDoorRot, leoToDoor);
    let cwRot = lerp(-FACE_X, -leoDoorRot, cwToDoor);
    if (sw > 0) {
      leoRot = lerp(leoDoorRot, 0.7, sw);
      cwRot = lerp(-leoDoorRot, -0.7, sw);
    }
    if (backToDoor > 0) {
      leoRot = lerp(0.7, leoDoorRot, backToDoor);
      cwRot = lerp(-0.7, -leoDoorRot, backToDoor);
    }
    const cwHere = t >= T.cwWalk[0];
    const reach: V3 = [0.15, 0.7, 0.75];
    const twistTalk = t >= 26.9;
    const neighbours = t >= 28.15 && t < 29.0;
    scene = (
      <Canvas3D cam={slammed ? { ...CAM_HALL, pos: add3(CAM_HALL.pos, [Math.sin(t * 70) * 0.08 * (1 - seg(t, 32.75, 33.05)), 0, 0]) } : CAM_HALL}>
        <Hallway openA={0} openB={0} />
        {slammed ? null : (
          <>
            <Person
              s={{
                pos: leoPos,
                rotY: leoRot,
                expr: t >= 29.0 && t < 31.5 ? "awkward_smile" : sw > 0 ? "frozen" : "calm",
                stride: leoIn > 0 && leoIn < 1 ? t * 6.5 : undefined,
                hands: leoIn >= 1 && sw === 0 ? { left: SIDES.left, right: reach, curl: 0.7, twist: 0 } : leoIn > 0 && leoIn < 1 ? swing(t * 6.5, 0.8) : SIDES,
                headTurn: sw > 0 && sw < 1 ? 0 : 0,
                blush: t >= 29.0 && t < 31.5 ? 0.45 : 0,
              }}
            />
            {cwHere ? (
              <Person
                s={{
                  look: CW,
                  pos: cwPos,
                  rotY: cwRot,
                  expr: twistTalk && t < 28.1 ? "frozen" : t >= 31.0 && t < 31.5 ? "awkward_smile" : sw > 0 ? "frozen" : "calm",
                  stride: cwWalk > 0 && cwWalk < 1 ? t * 6.5 : undefined,
                  hands: cwWalk >= 1 && sw === 0 ? { left: [-0.15, 0.7, 0.75], right: SIDES.right, curl: 0.7, twist: 0 } : cwWalk > 0 && cwWalk < 1 ? swing(t * 6.5, 0.8) : SIDES,
                  blush: t >= 31.0 && t < 31.5 ? 0.4 : 0,
                }}
              />
            ) : null}
            <BrainAt
              t={t}
              b={{
                pos: add3(leoPos, [0.1, 2.9, 0.3]),
                expr: neighbours ? "alarm" : sw > 0 ? "alarm" : leoIn >= 1 ? "smug" : "calm",
                alarm: neighbours ? 0.9 : sw > 0 ? 0.35 : 0,
                shake: neighbours ? 1 : 0,
                look: sw > 0 ? [0.5, 0, 0] : [0, 0, 0],
                arms: neighbours ? ALARM_ARMS(t) : t >= 24.4 && t < 25.4 ? { left: [-0.55, 0.42, 0.3], right: [0.72, -0.36, 0.2] } : undefined,
              }}
            />
          </>
        )}
      </Canvas3D>
    );
    if (t >= T.look[0] && t < 27.6) overlays.push(<Pop key="dun" t={t} t0={T.look[0] + 0.05} x={540} y={640} text="!?" size={110} bg="transparent" color="#E3262E" rot={0} />);
    if (slammed) {
      overlays.push(<Pop key="s1" t={t} t0={32.75} x={290} y={700} text="SLAM!" size={78} rot={-8} />);
      overlays.push(<Pop key="s2" t={t} t0={32.78} x={790} y={700} text="SLAM!" size={78} rot={7} />);
    }
    bg = "#EFD9B4";
  } else if (inScene(t, SCENES.morning)) {
    // next morning: both doors open at the exact same moment
    const open = easeOut(seg(t, T.doorsOpen[0], T.doorsOpen[1]));
    const step = easeInOut(seg(t, T.stepOut[0], T.stepOut[1]));
    const look = easeInOut(seg(t, 34.0, 34.3));
    const leoPos = lerp3([DOOR_X.a, 1.8, -1.0], [-0.95, 1.8, 0.95], step);
    const cwPos = lerp3([DOOR_X.b, 1.8, -1.0], [0.95, 1.8, 0.95], step);
    scene = (
      <Canvas3D cam={CAM_HALL}>
        <Hallway openA={open} openB={open} />
        {open > 0.3 ? (
          <>
            <Person s={{ pos: leoPos, rotY: 0, expr: look > 0.5 ? "awkward_smile" : "calm", headTurn: -0.55 * look, stride: step > 0 && step < 1 ? t * 6.5 : undefined }} />
            <Person s={{ look: CW, pos: cwPos, rotY: 0, expr: look > 0.5 ? "awkward_smile" : "calm", headTurn: 0.55 * look, stride: step > 0 && step < 1 ? t * 6.5 : undefined }} />
            <BrainAt t={t} b={{ pos: add3(leoPos, [0.1, 2.9, 0.3]), expr: look > 0.5 ? "alarm" : "calm", alarm: look > 0.5 ? 0.4 : 0, look: [0.5, 0, 0] }} />
          </>
        ) : null}
      </Canvas3D>
    );
    overlays.push(<TimeTag key="tag" t={t} t0={SCENES.morning[0]} text="NEXT MORNING" x={600} />);
    bg = "#EFD9B4";
  }

  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill style={{ translate: `${shake[0]}px ${shake[1]}px` }}>{scene}</AbsoluteFill>
      {overlays}
      <TitleCard text="He said bye... then walked the same way." top={265} size={45} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Reel cover: the silent walk, the brain red above Leo; title in the 3:4 grid-safe centre.
export const Cover06: React.FC = () => (
  <AbsoluteFill style={{ background: SKY_EVENING }}>
    <AbsoluteFill>
      <WalkShot
        s={{
          t: 0.6,
          cam: { pos: [10.6, 4.65, 8.65], target: [0, 4.1, 3.15], fov: 30 },
          sx: 48,
          night: 0.3,
          ...walkers(0.6, { leo: { expr: "panic", headTurn: -0.25 }, cw: { expr: "awkward_smile" } }, true),
          brain: { pos: BRAIN_W, rot: brainRot, expr: "alarm", alarm: 0.85, look: [0.4, 0, 0], arms: ALARM_ARMS(0.6) },
        }}
      />
    </AbsoluteFill>
    <RedPulse o={0.25} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 36,
          padding: "22px 50px 28px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 86,
          lineHeight: 1.06,
          color: "#111111",
          textAlign: "center",
          boxShadow: "0 14px 36px rgba(0,0,0,0.25)",
        }}
      >
        We said bye...
        <br />
        <span style={{ color: "#E3262E" }}>then walked the same way.</span>
      </div>
    </div>
  </AbsoluteFill>
);
