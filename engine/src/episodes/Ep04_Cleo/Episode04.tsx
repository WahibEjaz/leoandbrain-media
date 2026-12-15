import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Leo, LeoLook, handFrame } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { CameraRig } from "../../components/scenes/CameraRig";
import { Lights } from "../../dev/LookSetup";
import { CafeSet, Cup, Cake, NameSticker, PartyHat } from "../../components/scenes/CafeSet";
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

// body space <-> world space for a character standing at pos, turned by rotY
const toWorld = (pos: V3, rotY: number, p: V3): V3 => {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return [pos[0] + p[0] * c + p[2] * s, pos[1] + p[1], pos[2] - p[0] * s + p[2] * c];
};
const toBody = (pos: V3, rotY: number, w: V3): V3 => {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  const x = w[0] - pos[0];
  const z = w[2] - pos[2];
  return [x * c - z * s, w[1] - pos[1], x * s + z * c];
};

// ---------- cast ----------
const BARISTA: Partial<LeoLook> = {
  skin: "#D99A6C",
  hair: "#B5562B",
  hairStyle: "pony",
  outfit: "shirt",
  top: "#F7F3EA",
  topShade: "#E4DDCF",
  apron: "#2F6B4F",
  pants: "#2D3748",
};
const WOMAN: Partial<LeoLook> = {
  skin: "#F0C8A0",
  hair: "#2B1B14",
  hairStyle: "bun",
  outfit: "shirt",
  top: "#FF7F6B",
  topShade: "#E86A57",
  glasses: "#1A202C",
  pants: "#4A5568",
  shoe: "#2D3748",
};

type Cam = { pos: V3; target: V3; fov: number };
type Hands = { left: V3; right: V3; curl?: number; twist?: number };

const SIDES: Hands = { left: [-0.6, -0.12, 0.08], right: [0.6, -0.12, 0.08], curl: 0.45, twist: -Math.PI / 2 };

type PersonState = {
  look?: Partial<LeoLook>;
  pos: V3; // hips
  rotY: number;
  expr: LeoExpression;
  hands?: Hands;
  headTurn?: number;
  headTilt?: number;
  blush?: number;
  stride?: number;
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
    headChildren={s.headChildren}
  />
);

// world position of a cup held in a hand
const CUP_OFF: V3 = [0, 0.07, 0.03];
const palmWorld = (pos: V3, rotY: number, side: -1 | 1, hand: V3): V3 => add3(toWorld(pos, rotY, handFrame(side, hand).palm), CUP_OFF);

type BrainState = {
  pos: V3;
  expr: BrainExpression;
  alarm?: number;
  look?: V3;
  arms?: { left: V3; right: V3 };
  armsUp?: boolean;
  scale?: number;
  shake?: number;
  sticker?: string;
  stickerPop?: number; // 0..1 slap animation progress
  tears?: number; // seconds of crying
};

const BrainTears: React.FC<{ k: number }> = ({ k }) => (
  <>
    {[-1, 1].map((sd) =>
      [0, 0.5].map((ph) => {
        const u = (k * 1.4 + ph + (sd > 0 ? 0.25 : 0)) % 1;
        return (
          <mesh key={`${sd}-${ph}`} position={[sd * 0.2, -0.02 - u * 0.42, 0.52 - u * 0.05]} scale={[0.7, 1.1, 0.7]}>
            <sphereGeometry args={[0.045, 8, 6]} />
            <meshStandardMaterial color="#6EC6FF" emissive="#6EC6FF" emissiveIntensity={0.35} roughness={0.3} />
          </mesh>
        );
      }),
    )}
  </>
);

const BrainAt: React.FC<{ b: BrainState; t: number }> = ({ b, t }) => {
  const pop = b.stickerPop ?? 1;
  const sScale = pop >= 1 ? 1 : lerp(2.2, 1, backOut(pop));
  return (
    <Brain
      position={[b.pos[0] + Math.sin(t * 63) * 0.03 * (b.shake ?? 0), b.pos[1] + Math.sin(t * 51) * 0.02 * (b.shake ?? 0), b.pos[2]]}
      expression={b.expr}
      alarm={b.alarm ?? 0}
      look={b.look ?? [-0.5, -0.3, 0]}
      arms={b.arms}
      armsUp={b.armsUp}
      hover={!b.shake}
      scale={b.scale ?? 1.5}
    >
      {b.sticker && pop > 0 ? <NameSticker name={b.sticker} scale={sScale} rotation={[0.25, -0.25, 0.16 + (1 - Math.min(1, pop)) * 0.5]} /> : null}
      {b.tears !== undefined && b.tears > 0 ? <BrainTears k={b.tears} /> : null}
    </Brain>
  );
};

const Canvas3D: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 3, 12], fov: 30, near: 0.1, far: 200 }} gl={{ antialias: true, alpha: true }} flat shadows>
    <Lights />
    <CameraRig position={cam.pos} target={cam.target} fov={cam.fov} />
    {children}
  </ThreeCanvas>
);

// ---------- staging ----------
const LEO_P: V3 = [-0.8, 1.8, 0.25];
const LEO_R = 0.55;
const BAR_P: V3 = [1.2, 1.8, -1.25];
const BAR_R = -0.5;
const BRAIN_TWO: V3 = [0.3, 4.72, 0.6];
const BRAIN_BDAY: V3 = [0.22, 4.4, 0.9];
const BRAIN_CLOSE: V3 = [0.15, 4.4, 0.75];
const HANDOFF: V3 = [0.3, 2.85, -0.5];
const LEO_T: V3 = [-1.95, 1.8, 0.6]; // Leo, stepped aside, in the twist
const LEO_TR = 0.45;
const WOM_P: V3 = [-0.35, 1.8, 0.1];
const WOM_R = 0.6;
const HANDOFF2: V3 = [0.25, 2.85, -0.5];

const CAM_TWO: Cam = { pos: [0.2, 3.55, 14.2], target: [0.2, 3.05, -0.4], fov: 30 };
const CAM_CLOSE: Cam = { pos: [-0.3, 3.85, 9.6], target: [-0.3, 3.6, 0.2], fov: 30 };
const CAM_TWIST: Cam = { pos: [-0.45, 3.55, 15.8], target: [-0.45, 3.05, -0.4], fov: 30 };

// Leo's poses (body space)
const LEO_CUP_UP: V3 = [0.4, 1.22, 0.6]; // cup held up in front of his face
const LEO_CUP_CHEST: V3 = [0.12, 1.05, 0.68];
const LEO_FINGER: V3 = [0.42, 1.48, 0.55];
const BAR_COUNTER: Hands = { left: [-0.38, 0.56, 0.62], right: [0.38, 0.56, 0.62], curl: 0.3 };

const leoHands = (right: V3, curl = 0.7): Hands => ({ left: SIDES.left, right, curl, twist: 0 });

// ---------- 2D overlays ----------
const TimeTag: React.FC<{ t: number; t0: number; text: string }> = ({ t, t0, text }) => {
  const g = t - t0;
  if (g < 0 || g > 1.5) return null;
  const s = backOut(clamp(g / 0.25));
  const o = 1 - seg(g, 1.25, 1.5);
  return (
    <div style={{ position: "absolute", left: 70, top: 515, scale: String(s), opacity: o, transformOrigin: "0% 0%" }}>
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

const Bubble: React.FC<{ t: number; t0: number; x: number; y: number; text: string }> = ({ t, t0, x, y, text }) => {
  const g = t - t0;
  if (g < 0) return null;
  const s = backOut(clamp(g / 0.22));
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s) }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 60,
          padding: "18px 30px",
          fontSize: 92,
          lineHeight: 1,
          boxShadow: "0 10px 26px rgba(0,0,0,0.22)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
      <div style={{ position: "absolute", left: 150, top: 118, width: 34, height: 34, borderRadius: 17, backgroundColor: "#FFFFFF" }} />
      <div style={{ position: "absolute", left: 186, top: 160, width: 20, height: 20, borderRadius: 10, backgroundColor: "#FFFFFF" }} />
    </div>
  );
};

const CONF = Array.from({ length: 34 }).map((_, i) => ({
  a: (i / 34) * Math.PI * 2 + (i % 3) * 0.2,
  v: 520 + ((i * 37) % 9) * 70,
  c: ["#FF4F9A", "#FFE14D", "#7FD1FF", "#A8E6CF", "#B39DDB", "#E3262E"][i % 6],
  r: (i * 53) % 360,
}));
const Confetti: React.FC<{ t: number; t0: number; x: number; y: number }> = ({ t, t0, x, y }) => {
  const g = t - t0;
  if (g < 0 || g > 2.2) return null;
  return (
    <>
      {CONF.map((p, i) => {
        const px = x + Math.cos(p.a) * p.v * g * 0.9;
        const py = y + Math.sin(p.a) * p.v * g * 0.7 + 600 * g * g;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: 22,
              height: 12,
              backgroundColor: p.c,
              rotate: `${p.r + g * 500}deg`,
              opacity: 1 - seg(g, 1.6, 2.2),
            }}
          />
        );
      })}
    </>
  );
};

const Vignette: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(20,0,10,0.55) 100%)", opacity: o }} />
  );

// ---------- shots ----------
// The cold open and the ending share one framing: Leo staring at the cup, the brain with its sticker.
const CloseShot: React.FC<{ t: number; sticker: string; pop: number; leoExpr: LeoExpression; cupName: string; cam?: Cam; stickerScale?: number }> = ({
  t,
  sticker,
  pop,
  leoExpr,
  cupName,
  cam = CAM_CLOSE,
}) => {
  const hand = LEO_CUP_UP;
  const cup = palmWorld(LEO_P, LEO_R, 1, hand);
  return (
    <Canvas3D cam={cam}>
      <CafeSet t={t} />
      <Person s={{ pos: LEO_P, rotY: LEO_R, expr: leoExpr, hands: leoHands(hand, 0.75), headTurn: 0.25, headTilt: 0.12 }} />
      <Cup name={cupName} heart position={cup} rotation={[0, -0.15, 0]} />
      <Person s={{ look: BARISTA, pos: BAR_P, rotY: BAR_R, expr: "calm", hands: BAR_COUNTER }} />
      <BrainAt
        t={t}
        b={{
          pos: BRAIN_CLOSE,
          expr: "alarm",
          alarm: 0.6,
          shake: 1,
          scale: 1.25,
          look: [-0.6, -0.5, 0],
          arms: { left: [-0.36, 0.45 + Math.sin(t * 30) * 0.04, 0.3], right: [0.36, 0.45 + Math.sin(t * 30 + 1) * 0.04, 0.3] },
          sticker,
          stickerPop: pop,
        }}
      />
    </Canvas3D>
  );
};

export const Episode04: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <EpisodeAt t={frame / fps} />;
};

export const EpisodeAt: React.FC<{ t: number }> = ({ t }) => {
  let scene: React.ReactNode = null;
  const overlays: React.ReactNode[] = [];

  if (inScene(t, SCENES.cold)) {
    scene = <CloseShot t={t} sticker="CLEO" pop={1} leoExpr="frozen" cupName="CLEO" />;
  } else if (inScene(t, SCENES.order) || inScene(t, SCENES.dilemma)) {
    // barista holds the cup out; Leo raises a finger, the brain stops him, he takes the cup
    const fingerUp = easeOut(seg(t, T.finger[0], T.finger[1])) * (1 - easeOut(seg(t, T.noFinger[0], T.noFinger[1])));
    const reach = easeInOut(seg(t, T.take[0] - 0.25, T.take[0]));
    const back = easeInOut(seg(t, T.take[0], T.take[1]));
    const handoffBody = toBody(LEO_P, LEO_R, HANDOFF);
    let leoHand: V3 = lerp3(SIDES.right, LEO_FINGER, fingerUp);
    let curl = lerp(0.45, 0.25, fingerUp);
    if (reach > 0) {
      leoHand = lerp3(leoHand, handoffBody, reach);
      curl = 0.75;
    }
    if (back > 0) leoHand = lerp3(handoffBody, LEO_CUP_CHEST, back);
    const taken = t >= T.take[0];
    const barBody = toBody(BAR_P, BAR_R, HANDOFF);
    const barRetract = easeInOut(seg(t, T.take[0] + 0.05, T.take[1] + 0.1));
    const barHands: Hands = { left: lerp3(barBody, BAR_COUNTER.left, barRetract), right: BAR_COUNTER.right, curl: 0.6 };
    const cupPos = taken ? palmWorld(LEO_P, LEO_R, 1, leoHand) : palmWorld(BAR_P, BAR_R, -1, barBody);
    const no = t > 4.7;
    const leoExpr: LeoExpression = t > 7.85 ? "awkward_smile" : no ? "frozen" : t > 3.72 ? "frozen" : "calm";
    const flail = Math.sin(t * 22);
    const brainNo = no && t < 5.25;
    scene = (
      <Canvas3D cam={CAM_TWO}>
        <CafeSet t={t} />
        <Person s={{ pos: LEO_P, rotY: LEO_R, expr: leoExpr, hands: leoHands(leoHand, curl), headTurn: 0.15, headTilt: 0.05, blush: t > 7.9 ? 0.5 : 0 }} />
        <Person s={{ look: BARISTA, pos: BAR_P, rotY: BAR_R, expr: "calm", hands: barHands, headTurn: -0.15, headTilt: 0.05 }} />
        <Cup name="CLEO" position={cupPos} rotation={[0, -0.1, 0]} />
        <BrainAt
          t={t}
          b={
            no
              ? {
                  pos: brainNo ? [-0.15, 4.55, 0.85] : BRAIN_TWO,
                  expr: "alarm",
                  alarm: 0.45,
                  look: [-0.7, -0.4, 0],
                  arms: brainNo ? { left: [-0.8, 0.1, 0.4], right: [0.78, 0.1, 0.4] } : { left: [-0.72, 0.2 + flail * 0.25, 0.25], right: [0.72, 0.2 - flail * 0.25, 0.25] },
                  shake: brainNo ? 0.8 : 0,
                }
              : { pos: BRAIN_TWO, expr: t > 3.8 ? "alarm" : "calm", alarm: 0, look: [-0.6, -0.4, 0] }
          }
        />
      </Canvas3D>
    );
  } else if (inScene(t, SCENES.cup)) {
    // close-up on the cup in the barista's hand
    const barBody = toBody(BAR_P, BAR_R, HANDOFF);
    const cupPos = palmWorld(BAR_P, BAR_R, -1, barBody);
    const push = easeOut(seg(t, SCENES.cup[0], SCENES.cup[1]));
    const cam: Cam = { pos: [cupPos[0] - 0.05, cupPos[1] + 0.12, cupPos[2] + lerp(2.6, 2.25, push)], target: [cupPos[0] - 0.05, cupPos[1] + 0.02, cupPos[2]], fov: 30 };
    scene = (
      <Canvas3D cam={cam}>
        <CafeSet t={t} />
        <Person s={{ look: BARISTA, pos: BAR_P, rotY: BAR_R, expr: "calm", hands: { left: barBody, right: BAR_COUNTER.right, curl: 0.6 } }} />
        <Cup name="CLEO" position={cupPos} rotation={[0, -0.1, 0]} />
      </Canvas3D>
    );
  } else if (inScene(t, SCENES.sticker)) {
    const pop = seg(t, T.slap, T.slap + 0.25);
    scene = <CloseShot t={t} sticker="CLEO" pop={t < T.slap ? 0 : pop} leoExpr="awkward_smile" cupName="CLEO" />;
  } else if (inScene(t, SCENES.nextDay)) {
    const dolphin = t > T.dolphin;
    const jealous = t > 14.0;
    const cup = palmWorld(LEO_P, LEO_R, 1, LEO_CUP_CHEST);
    const flail = Math.sin(t * 20);
    scene = (
      <Canvas3D cam={CAM_TWO}>
        <CafeSet t={t} />
        <Person
          s={{
            pos: LEO_P,
            rotY: LEO_R,
            expr: t > 11.9 ? "awkward_smile" : "calm",
            hands: leoHands(LEO_CUP_CHEST, 0.75),
            headTurn: 0.15,
            headTilt: t > 12.0 && t < 12.9 ? -0.15 : 0.05,
            blush: dolphin ? 0.4 : 0,
          }}
        />
        <Cup name="CLEO" heart position={cup} rotation={[0, -0.1, 0]} />
        <Person
          s={{
            look: BARISTA,
            pos: BAR_P,
            rotY: BAR_R,
            expr: dolphin ? "frozen" : "calm",
            hands: BAR_COUNTER,
            headTurn: -0.15,
            headTilt: dolphin ? -0.08 : 0.08,
            blush: dolphin ? 0.7 : 0.3,
          }}
        />
        <BrainAt
          t={t}
          b={
            jealous
              ? {
                  pos: BRAIN_TWO,
                  expr: "alarm",
                  alarm: 0.3,
                  look: [-0.6, -0.4, 0],
                  arms: { left: [-0.72, 0.2 + flail * 0.25, 0.25], right: [0.72, 0.2 - flail * 0.25, 0.25] },
                  sticker: "CLEO",
                }
              : { pos: BRAIN_TWO, expr: dolphin ? "alarm" : "calm", look: [-0.6, -0.4, 0], sticker: "CLEO" }
          }
        />
      </Canvas3D>
    );
    overlays.push(<TimeTag key="tag" t={t} t0={SCENES.nextDay[0]} text="NEXT DAY" />);
    overlays.push(<Bubble key="bub" t={t} t0={T.dolphin} x={250} y={600} text="🐬🦷" />);
  } else if (inScene(t, SCENES.bday)) {
    const out = t > T.candlesOut;
    const blow = easeInOut(seg(t, T.blow[0], T.blow[0] + 0.15)) * (1 - easeInOut(seg(t, T.blow[1] + 0.1, T.blow[1] + 0.35)));
    const cakePos: V3 = [0.2, 2.31, -0.55];
    const cup = palmWorld(LEO_P, LEO_R, -1, [-0.3, 0.95, 0.62]);
    scene = (
      <Canvas3D cam={CAM_TWO}>
        <CafeSet t={t} party />
        <Person
          s={{
            pos: LEO_P,
            rotY: LEO_R,
            expr: blow > 0.3 ? "panic" : out ? "awkward_smile" : "calm",
            hands: { left: [-0.3, 0.95, 0.62], right: SIDES.right, curl: 0.75, twist: 0 },
            headTurn: 0.25,
            headTilt: lerp(0.1, 0.32, blow),
            blush: 0.5,
            headChildren: <PartyHat />,
          }}
        />
        <Cup name="CLEO" heart position={cup} rotation={[0, 0.2, 0]} />
        <Person s={{ look: BARISTA, pos: BAR_P, rotY: BAR_R, expr: "calm", hands: { left: toBody(BAR_P, BAR_R, [cakePos[0] + 0.45, 2.45, cakePos[2] - 0.2]), right: toBody(BAR_P, BAR_R, [cakePos[0] + 0.75, 2.42, cakePos[2] - 0.35]), curl: 0.3 }, headTurn: -0.2, headTilt: 0.1, blush: 0.4 }} />
        <Cake position={cakePos} lit={out ? 0 : 1} t={t} />
        <BrainAt
          t={t}
          b={
            t > 18.2
              ? { pos: BRAIN_BDAY, scale: 1.3, expr: "sad", look: [-0.3, -0.5, 0], sticker: "CLEO", tears: t - 18.2, arms: { left: [-0.4, -0.1, 0.45], right: [0.4, -0.1, 0.45] } }
              : { pos: BRAIN_BDAY, scale: 1.3, expr: "calm", look: [-0.4, -0.5, 0], sticker: "CLEO" }
          }
        />
      </Canvas3D>
    );
    overlays.push(<TimeTag key="tag" t={t} t0={SCENES.bday[0]} text="6 WEEKS LATER" />);
    overlays.push(<Confetti key="conf" t={t} t0={T.candlesOut} x={540} y={900} />);
  } else if (inScene(t, SCENES.twist)) {
    // "Flat white for... Leo?"  Leo's hand twitches; a woman steps up and takes it.
    const walk = seg(t, T.walk[0], T.walk[1]);
    const wPos = lerp3([-3.5, 1.8, -0.2], WOM_P, easeInOut(walk));
    const wRot = walk < 1 ? lerp(1.25, WOM_R, easeInOut(seg(t, T.walk[1] - 0.25, T.walk[1]))) : WOM_R;
    const grab = easeInOut(seg(t, T.grab[0], T.grab[1]));
    const lift = easeInOut(seg(t, T.grab[1] + 0.05, T.grab[1] + 0.35));
    const grabBody = toBody(WOM_P, WOM_R, HANDOFF2);
    let wHand: V3 = lerp3([0.6, -0.12, 0.08], grabBody, grab);
    if (lift > 0) wHand = lerp3(grabBody, LEO_CUP_UP, lift);
    const hasCup = t >= T.grab[1];
    const barBody = toBody(BAR_P, BAR_R, HANDOFF2);
    const barRetract = easeInOut(seg(t, T.grab[1], T.grab[1] + 0.3));
    const barHands: Hands = { left: lerp3(barBody, BAR_COUNTER.left, barRetract), right: BAR_COUNTER.right, curl: 0.6 };
    const cupPos = hasCup ? palmWorld(WOM_P, WOM_R, 1, wHand) : palmWorld(BAR_P, BAR_R, -1, barBody);
    // Leo: own cup in his left hand, right hand twitches toward "Leo?"
    const reflex = easeOut(seg(t, T.reflex[0], T.reflex[1])) * (1 - easeInOut(seg(t, T.retract[0], T.retract[1])));
    const reachBody = toBody(LEO_T, LEO_TR, HANDOFF2);
    const leoRight = lerp3(SIDES.right, reachBody, reflex * 0.45);
    const leoCupHand: V3 = [-0.18, 1.0, 0.66];
    const leoCup = palmWorld(LEO_T, LEO_TR, -1, leoCupHand);
    const stunned = t > 23.1;
    scene = (
      <Canvas3D cam={CAM_TWIST}>
        <CafeSet t={t} />
        <Person s={{ pos: LEO_T, rotY: LEO_TR, expr: stunned ? "frozen" : reflex > 0.2 ? "awkward_smile" : "calm", hands: { left: leoCupHand, right: leoRight, curl: 0.6, twist: 0 }, headTurn: stunned ? 0.5 : 0.1 }} />
        <Cup name="CLEO" heart position={leoCup} rotation={[0, 0.1, 0]} />
        <Person
          s={{
            look: WOMAN,
            pos: wPos,
            rotY: wRot,
            expr: t > 23.25 ? "frozen" : "calm",
            hands: { left: [-0.6, -0.12, 0.08], right: wHand, curl: hasCup ? 0.75 : 0.5, twist: 0 },
            stride: walk > 0 && walk < 1 ? t * 11 : undefined,
            headTurn: t > 23.9 ? -0.75 : 0,
            headTilt: t > 23.1 && t < 23.9 ? 0.12 : 0,
          }}
        />
        <Person s={{ look: BARISTA, pos: BAR_P, rotY: BAR_R, expr: "calm", hands: barHands, headTurn: -0.25 }} />
        <Cup name="LEO" position={cupPos} rotation={[0, -0.25, 0]} />
        <BrainAt t={t} b={{ pos: [-1.0, 4.75, 0.9], expr: stunned ? "alarm" : "calm", alarm: 0, look: [0.6, -0.4, 0], sticker: "CLEO", scale: 1.5 }} />
      </Canvas3D>
    );
  } else if (inScene(t, SCENES.lock)) {
    const hit = easeOut(seg(t, T.lockHit, T.lockHit + 0.25));
    const slow = seg(t, T.lockHit + 0.25, SCENES.lock[1]);
    const camZ = lerp(11.6, 10.4, hit) - slow * 0.7;
    const cam: Cam = { pos: [-1.15, 3.8, camZ], target: [-1.15, 3.55, 0.3], fov: 30 };
    const leoR = 0.9;
    const womR = -0.5;
    const leoCupHand: V3 = [-0.18, 1.0, 0.66];
    const womCupHand: V3 = [0.16, 1.02, 0.66];
    scene = (
      <Canvas3D cam={cam}>
        <CafeSet t={t} />
        <Person s={{ pos: LEO_T, rotY: leoR, expr: "frozen", hands: { left: leoCupHand, right: SIDES.right, curl: 0.75, twist: 0 }, headTurn: 0.1, headTilt: -0.05 }} />
        <Cup name="CLEO" heart position={palmWorld(LEO_T, leoR, -1, leoCupHand)} rotation={[0, -0.3, 0]} />
        <Person s={{ look: WOMAN, pos: WOM_P, rotY: womR, expr: "frozen", hands: { left: [-0.6, -0.12, 0.08], right: womCupHand, curl: 0.75, twist: 0 }, headTurn: -0.1, headTilt: -0.05 }} />
        <Cup name="LEO" position={palmWorld(WOM_P, womR, 1, womCupHand)} rotation={[0, 0.3, 0]} />
        <BrainAt t={t} b={{ pos: [-1.15, 4.55, 1.0], expr: "smug", look: [0.7, -0.5, 0], scale: 1.3, sticker: "CLEO" }} />
      </Canvas3D>
    );
    overlays.push(<Vignette key="vig" o={hit * 0.9} />);
  } else if (inScene(t, SCENES.button)) {
    const cup = palmWorld(LEO_P, LEO_R, 1, LEO_CUP_CHEST);
    const cleo = t > 29.6;
    scene = (
      <Canvas3D cam={CAM_TWO}>
        <CafeSet t={t} />
        <Person s={{ pos: LEO_P, rotY: LEO_R, expr: t > 29.0 ? "awkward_smile" : "calm", hands: leoHands(LEO_CUP_CHEST, 0.75), headTurn: 0.15, headTilt: 0.05, blush: cleo ? 0.6 : 0 }} />
        <Cup name="CLEO" heart position={cup} rotation={[0, -0.1, 0]} />
        <Person s={{ look: BARISTA, pos: BAR_P, rotY: BAR_R, expr: cleo ? "frozen" : "calm", hands: BAR_COUNTER, headTurn: -0.15, headTilt: 0.12 }} />
        <BrainAt t={t} b={{ pos: BRAIN_TWO, expr: t > 29.0 ? "alarm" : "calm", alarm: cleo ? 0.3 : 0, look: [-0.6, -0.4, 0], sticker: "CLEO", armsUp: cleo }} />
      </Canvas3D>
    );
  } else {
    // ending: same framing as the cold open, the sticker now says CLEOPATRA
    const pop = seg(t, T.endSlap, T.endSlap + 0.25);
    const push = easeInOut(seg(t, T.endSlap + 0.15, T.endSlap + 0.6));
    const cam: Cam = {
      pos: lerp3(CAM_CLOSE.pos, [0.05, 4.3, 6.4], push),
      target: lerp3(CAM_CLOSE.target, [0.05, 4.15, 0.75], push),
      fov: 30,
    };
    scene = <CloseShot t={t} sticker={t < T.endSlap ? "CLEO" : "CLEOPATRA"} pop={t < T.endSlap ? 1 : pop} leoExpr="awkward_smile" cupName="CLEO" cam={cam} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#C8664A" }}>
      <AbsoluteFill>{scene}</AbsoluteFill>
      {overlays}
      <TitleCard text="The barista got his name wrong." top={265} size={58} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Reel cover: Leo staring at the CLEO cup, the brain with its sticker; text in the 3:4 grid-safe centre.
export const Cover04: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#C8664A" }}>
    <AbsoluteFill>
      <CloseShot t={0.4} sticker="CLEO" pop={1} leoExpr="frozen" cupName="CLEO" />
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1190, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 36,
          padding: "22px 50px 28px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 96,
          lineHeight: 1.06,
          color: "#111111",
          textAlign: "center",
          boxShadow: "0 14px 36px rgba(0,0,0,0.25)",
        }}
      >
        His name is Leo.
        <br />
        <span style={{ color: "#E3262E" }}>She wrote “CLEO.”</span>
      </div>
    </div>
  </AbsoluteFill>
);
