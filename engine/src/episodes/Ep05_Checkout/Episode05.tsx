import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Leo, LeoLook, handFrame } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { CameraRig } from "../../components/scenes/CameraRig";
import { Lights } from "../../dev/LookSetup";
import { ShopSet, Kiosk, KioskScreen, KioskLight, Banana, Bag, Basket, HandScanner, BAG_LOCAL, BRAIN_LOCAL, SCREEN_LOCAL } from "../../components/scenes/ShopSet";
import { RBox } from "../../components/scenes/CallSets";
import { TitleCard } from "../../components/ui/TitleCard";
import { TimedCaptions } from "../../components/ui/TimedCaptions";
import { oswald } from "../../config/fonts";
import { V3 } from "../../components/characters/rig";
import { LeoExpression, BrainExpression, BRAIN } from "../../config/characters";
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
const palmWorld = (pos: V3, rotY: number, side: -1 | 1, hand: V3): V3 => toWorld(pos, rotY, handFrame(side, hand).palm);

// ---------- cast ----------
const STAFF: Partial<LeoLook> = {
  skin: "#E8B48A",
  hair: "#3B2416",
  hairStyle: "slick",
  outfit: "shirt",
  top: "#2F8F6B",
  topShade: "#277A5B",
  cap: "#2F8F6B",
  pants: "#2D3748",
  shoe: "#1A202C",
};
const LADY: Partial<LeoLook> = {
  skin: "#F1C9A5",
  hair: "#E4E4E4",
  hairStyle: "bun",
  outfit: "shirt",
  top: "#B05FA8",
  topShade: "#964E8F",
  glasses: "#5A3E36",
  pants: "#4A5568",
  shoe: "#2D3748",
};
const MAN: Partial<LeoLook> = {
  skin: "#C98B5E",
  hair: "#2B1B14",
  hairStyle: "bald",
  outfit: "shirt",
  top: "#5B8DEF",
  topShade: "#4A78D6",
  pants: "#3B4556",
  shoe: "#2D3748",
};

type Cam = { pos: V3; target: V3; fov: number };
type Hands = { left: V3; right: V3; curl?: number; twist?: number };
const SIDES: Hands = { left: [-0.6, -0.12, 0.08], right: [0.6, -0.12, 0.08], curl: 0.45, twist: -Math.PI / 2 };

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
  />
);

type BrainState = { pos: V3; expr: BrainExpression; alarm?: number; look?: V3; arms?: { left: V3; right: V3 }; armsUp?: boolean; scale?: number; shake?: number; hover?: boolean; rot?: V3 };
const BrainAt: React.FC<{ b: BrainState; t: number }> = ({ b, t }) => (
  <Brain
    position={[b.pos[0] + Math.sin(t * 63) * 0.03 * (b.shake ?? 0), b.pos[1] + Math.abs(Math.sin(t * 51)) * 0.03 * (b.shake ?? 0), b.pos[2]]}
    rotation={b.rot}
    expression={b.expr}
    alarm={b.alarm ?? 0}
    look={b.look ?? [-0.5, -0.2, 0]}
    arms={b.arms}
    armsUp={b.armsUp}
    hover={b.hover ?? false}
    scale={b.scale ?? BR_SCALE}
  />
);

const Canvas3D: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 3, 12], fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, alpha: true }} flat shadows>
    <Lights />
    <CameraRig position={cam.pos} target={cam.target} fov={cam.fov} />
    {children}
  </ThreeCanvas>
);

// ---------- staging ----------
const KIOSK_P: V3 = [0.4, 0, -0.5];
const K = (p: V3): V3 => add3(KIOSK_P, p);
const BR_SCALE = 1.15;
const BR_HALF = 0.47 * BRAIN.size * BR_SCALE; // centre to bottom
const BRAIN_SIT: V3 = add3(K(BRAIN_LOCAL), [0, BR_HALF, 0]);
const BRAIN_AIR: V3 = [1.75, 4.2, 0.35]; // where it floats before it sits down
const BAG_W: V3 = K(BAG_LOCAL);
const SCAN_W: V3 = K([0, 2.42, 0.1]);
const SCREEN_W: V3 = K(SCREEN_LOCAL);

const LEO_P: V3 = [-0.25, 1.8, 0.35];
const LEO_R = 0.55;
const STAFF_P: V3 = [2.6, 1.8, 0.7];
const STAFF_R = -0.75;
const LADY_P: V3 = [-1.95, 1.8, -1.7];
const LADY_R = 0.25;
const MAN_P: V3 = [3.0, 1.8, -2.5];
const MAN_R = 0.55;

const CAM_MED: Cam = { pos: [0.75, 3.35, 13.6], target: [0.75, 3.0, -0.2], fov: 30 };
const CAM_COLD: Cam = { pos: [0.55, 3.4, 12.2], target: [0.55, 3.1, -0.2], fov: 30 };
const CAM_WIDE: Cam = { pos: [0.4, 4.1, 20.5], target: [0.4, 3.1, -1.4], fov: 30 };
const CAM_CONF: Cam = { pos: [1.35, 3.7, 11.8], target: [0.55, 3.2, -0.3], fov: 30 };
const LEO_CONF_P: V3 = [0.05, 1.8, 0.45];
const CAM_REVEAL: Cam = { pos: [1.8, 3.1, 10.6], target: [1.8, 2.9, -0.3], fov: 30 };
const CAM_STAFF: Cam = { pos: [1.2, 3.4, 14.6], target: [1.2, 3.0, -0.2], fov: 30 };

// Leo's hand poses (body space)
const B = (w: V3) => toBody(LEO_P, LEO_R, w);
const HOLD: V3 = [0.42, 0.98, 0.55];
const UP_L: V3 = [-0.95, 1.9, 0.25];
const UP_R: V3 = [0.95, 1.9, 0.25];
const CLASP_L: V3 = [-0.08, 1.05, 0.58];
const CLASP_R: V3 = [0.1, 1.05, 0.58];

// banana held in a palm
const BANANA_OFF: V3 = [0, -0.05, 0.02];

const alarmFlash = (t: number) => 0.5 + 0.5 * Math.sin((t - T.alarm) * Math.PI * 2 * 2.2);

// ---------- 2D overlays ----------
const TimeTag: React.FC<{ t: number; t0: number; text: string }> = ({ t, t0, text }) => {
  const g = t - t0;
  if (g < 0 || g > 1.4) return null;
  const s = backOut(clamp(g / 0.25));
  const o = 1 - seg(g, 1.15, 1.4);
  return (
    <div style={{ position: "absolute", left: 70, top: 470, scale: String(s), opacity: o, transformOrigin: "0% 0%" }}>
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

const Pop: React.FC<{ t: number; t0: number; t1?: number; x: number; y: number; text: string; size?: number; color?: string; bg?: string; rot?: number }> = ({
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
}) => {
  const g = t - t0;
  if (g < 0 || t > t1) return null;
  const s = backOut(clamp(g / 0.22));
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s), rotate: `${rot}deg` }}>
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
          boxShadow: "0 10px 26px rgba(0,0,0,0.25)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const RedPulse: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,0,0,0) 40%, rgba(220,20,20,0.6) 100%)", opacity: o }} />
  );

// ---------- outside: a sunny pavement with grass, trees and open sky ----------
const Tree: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 1.2, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.26, 2.4, 7]} />
      <meshStandardMaterial color="#8B5A2B" flatShading roughness={0.9} />
    </mesh>
    <mesh position={[0, 3.3, 0]} castShadow>
      <icosahedronGeometry args={[1.5, 1]} />
      <meshStandardMaterial color="#5DBB63" flatShading roughness={0.85} />
    </mesh>
  </group>
);
const OutsideSet: React.FC = () => (
  <group>
    <mesh position={[29.5, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#8FD16A" roughness={1} />
    </mesh>
    <mesh position={[29.5, 0, 2.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 3.2]} />
      <meshStandardMaterial color="#E4DED4" roughness={0.95} />
    </mesh>
    <Tree p={[25.2, 0, -3.5]} s={1.1} />
    <Tree p={[34.5, 0, -5]} s={1.3} />
    <Tree p={[21.5, 0, -9]} s={1.4} />
    <RBox p={[31.6, 0.45, 0.6]} s={[1.6, 0.12, 0.5]} color="#A8743F" r={0.03} />
    <RBox p={[31.6, 0.22, 0.6]} s={[1.5, 0.44, 0.1]} color="#4A5568" r={0.02} />
  </group>
);

// ---------- the shop shot ----------
type ShopState = {
  t: number;
  cam: Cam;
  screen: KioskScreen;
  light: KioskLight;
  flash?: number;
  scanBeam?: number;
  leo: PersonState;
  leoBanana?: boolean; // banana in Leo's right hand
  bag?: { pos: V3; banana: boolean } | null;
  brain: BrainState | null;
  staff?: PersonState | null;
  staffScanner?: { beam: number } | null;
  lady?: PersonState;
  ladyBasket?: V3 | null;
  man?: PersonState;
};

const ShopShot: React.FC<{ s: ShopState }> = ({ s }) => {
  const leoHand = s.leo.hands?.right ?? SIDES.right;
  const bananaPos = add3(palmWorld(s.leo.pos, s.leo.rotY, 1, leoHand), BANANA_OFF);
  let scannerPos: V3 | null = null;
  if (s.staff && s.staffScanner) scannerPos = palmWorld(s.staff.pos, s.staff.rotY, 1, s.staff.hands?.right ?? SIDES.right);
  return (
    <Canvas3D cam={s.cam}>
      <ShopSet />
      <Kiosk position={KIOSK_P} screen={s.screen} light={s.light} flash={s.flash ?? 1} scanBeam={s.scanBeam ?? 0} />
      {s.bag ? <Bag position={s.bag.pos} banana={s.bag.banana} /> : null}
      <Person s={s.leo} />
      {s.leoBanana ? <Banana position={bananaPos} rotation={[0.2, s.leo.rotY + 0.4, 0.5]} scale={0.85} /> : null}
      {s.lady ? <Person s={s.lady} /> : null}
      {s.ladyBasket ? <Basket position={s.ladyBasket} rotation={[0, LADY_R, 0]} scale={0.9} /> : null}
      {s.man ? <Person s={s.man} /> : null}
      {s.staff ? <Person s={s.staff} /> : null}
      {scannerPos && s.staff ? <HandScanner position={scannerPos} rotation={[0.2, s.staff.rotY - 0.5, 0]} beam={s.staffScanner?.beam ?? 0} /> : null}
      {s.brain ? <BrainAt t={s.t} b={s.brain} /> : null}
    </Canvas3D>
  );
};

// default background extras
const LADY_IDLE: PersonState = { look: LADY, pos: LADY_P, rotY: LADY_R, expr: "calm", headTilt: 0.35, headTurn: -0.35, hands: { left: [-0.22, 0.62, 0.45], right: [0.22, 0.62, 0.45], curl: 0.75, twist: 0 } };
const MAN_IDLE: PersonState = { look: MAN, pos: MAN_P, rotY: MAN_R, expr: "calm", headTilt: 0.1, headTurn: 0.5 };
const ladyBasketAt = (hands: Hands): V3 => add3(palmWorld(LADY_P, LADY_R, 1, hands.right), [-0.2, -0.42, 0]);

const bagOnScale = (banana = true) => ({ pos: BAG_W, banana });

const BRAIN_SITTING = (t: number, over: Partial<BrainState> = {}): BrainState => ({
  pos: BRAIN_SIT,
  expr: "calm",
  look: [-0.6, 0.1, 0],
  arms: { left: [-0.68, -0.3, 0.25], right: [0.7, -0.32, 0.25] },
  ...over,
});

export const Episode05: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <EpisodeAt t={frame / fps} />;
};

export const EpisodeAt: React.FC<{ t: number }> = ({ t }) => {
  let scene: React.ReactNode = null;
  let bg = "#F3EEE2";
  const overlays: React.ReactNode[] = [];
  const back: React.ReactNode[] = [];
  const flash = alarmFlash(t);

  if (inScene(t, SCENES.cold)) {
    // flash-forward: alarm on, Leo frozen, the brain red and shaking on the scale
    const push = easeOut(seg(t, 0, 2.3));
    const cam: Cam = { pos: lerp3(CAM_COLD.pos, [0.55, 3.4, 11.3], push), target: CAM_COLD.target, fov: 30 };
    scene = (
      <ShopShot
        s={{
          t,
          cam,
          screen: "error",
          light: "red",
          flash: 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 2.2),
          leo: { pos: LEO_P, rotY: LEO_R, expr: "frozen", headTurn: -0.35, headTilt: -0.05, hands: { left: [-0.55, 0.9, 0.45], right: [0.55, 0.9, 0.45], curl: 0.2, twist: 0 } },
          bag: bagOnScale(),
          brain: BRAIN_SITTING(t, { expr: "alarm", alarm: 0.85, shake: 1, look: [-0.5, 0, 0], arms: { left: [-0.4, 0.5 + Math.sin(t * 30) * 0.05, 0.3], right: [0.4, 0.5 + Math.sin(t * 30 + 1) * 0.05, 0.3] } }),
          lady: LADY_IDLE,
          ladyBasket: ladyBasketAt(LADY_IDLE.hands!),
          man: MAN_IDLE,
        }}
      />
    );
    overlays.push(<RedPulse key="rp" o={0.25 + 0.25 * Math.sin(t * Math.PI * 2 * 2.2)} />);
  } else if (inScene(t, SCENES.scan)) {
    // Leo swipes the banana, bags it; the brain plops down onto the scale
    const sw = seg(t, T.scanSwipe[0], T.scanSwipe[1]);
    const toScan = easeInOut(clamp(sw * 2));
    const fromScan = easeInOut(clamp(sw * 2 - 1));
    const pl = easeInOut(seg(t, T.place[0], T.place[1]));
    const release = easeInOut(seg(t, T.place[1], T.place[1] + 0.3));
    let hand = lerp3(HOLD, B(SCAN_W), toScan);
    if (fromScan > 0) hand = lerp3(B(SCAN_W), B(add3(SCAN_W, [0.25, 0.1, 0])), fromScan);
    if (pl > 0) hand = lerp3(B(add3(SCAN_W, [0.25, 0.1, 0])), B(add3(BAG_W, [0, 0.95, 0])), pl);
    if (release > 0) hand = lerp3(B(add3(BAG_W, [0, 0.95, 0])), SIDES.right, release);
    const inBag = t >= T.place[1];
    const settle = easeInOut(seg(t, T.settle[0], T.settle[1]));
    const err = t >= T.error;
    scene = (
      <ShopShot
        s={{
          t,
          cam: CAM_MED,
          screen: err ? "error" : "scan",
          light: "off",
          scanBeam: Math.abs(t - T.beep) < 0.12 ? 1 : 0,
          leo: { pos: LEO_P, rotY: LEO_R, expr: err ? "frozen" : "calm", headTurn: err ? 0.05 : 0.15, headTilt: err ? -0.05 : 0.15, hands: { left: SIDES.left, right: hand, curl: inBag ? 0.45 : 0.75, twist: inBag ? -Math.PI / 2 : 0 } },
          leoBanana: !inBag,
          bag: bagOnScale(inBag),
          brain: { ...BRAIN_SITTING(t), pos: lerp3(BRAIN_AIR, BRAIN_SIT, settle), hover: settle < 0.05, expr: err ? "alarm" : "calm", look: err ? [0.2, 0.3, 0] : [-0.6, 0.1, 0] },
          lady: LADY_IDLE,
          ladyBasket: ladyBasketAt(LADY_IDLE.hands!),
          man: MAN_IDLE,
        }}
      />
    );
    overlays.push(<TimeTag key="tag" t={t} t0={SCENES.scan[0]} text="1 MINUTE EARLIER" />);
  } else if (inScene(t, SCENES.banana)) {
    // "It's a BANANA!" the brain points at the bag, push in toward screen and brain
    const push = easeInOut(seg(t, SCENES.banana[0], SCENES.banana[1]));
    const cam: Cam = { pos: lerp3(CAM_MED.pos, [1.15, 3.25, 10.6], push), target: lerp3(CAM_MED.target, [1.15, 2.95, -0.3], push), fov: 30 };
    const point = t > 6.6;
    const wave = Math.sin(t * 14);
    scene = (
      <ShopShot
        s={{
          t,
          cam,
          screen: "error",
          light: "off",
          leo: { pos: LEO_P, rotY: LEO_R, expr: "frozen", headTurn: 0.05, headTilt: -0.02 },
          bag: bagOnScale(),
          brain: BRAIN_SITTING(t, {
            expr: "alarm",
            alarm: 0.25,
            look: [-0.4, -0.1, 0],
            arms: point ? { left: [-0.95, -0.1 + wave * 0.06, 0.25], right: [0.55, 0.35 + wave * 0.12, 0.3] } : { left: [-0.5, 0.45, 0.3], right: [0.5, 0.45, 0.3] },
            shake: 0.4,
          }),
          lady: LADY_IDLE,
          ladyBasket: ladyBasketAt(LADY_IDLE.hands!),
          man: MAN_IDLE,
        }}
      />
    );
  } else if (inScene(t, SCENES.lift)) {
    // the classic: lift the bag, put it back. Then the red light.
    const up = easeOut(seg(t, T.lift[0], T.lift[1]));
    const down = easeInOut(seg(t, T.drop[0], T.drop[1]));
    const reach = easeInOut(seg(t, T.lift[0] - 0.3, T.lift[0]));
    const letGo = easeInOut(seg(t, T.drop[1], T.drop[1] + 0.3));
    const grip = add3(BAG_W, [0, 0.72, 0]);
    const lifted = add3(grip, [-0.15, 0.55 * up * (1 - down), 0.15 * up * (1 - down)]);
    let hand = lerp3(SIDES.right, B(grip), reach);
    if (up > 0) hand = B(lifted);
    if (letGo > 0) hand = lerp3(B(grip), SIDES.right, letGo);
    const holding = t >= T.lift[0] && t < T.drop[1];
    const bagPos: V3 = holding ? add3(lifted, [0, -0.72, 0]) : BAG_W;
    const alarm = t >= T.alarm;
    scene = (
      <ShopShot
        s={{
          t,
          cam: CAM_MED,
          screen: "error",
          light: alarm ? "red" : "off",
          flash,
          leo: { pos: LEO_P, rotY: LEO_R, expr: alarm ? "panic" : "frozen", headTurn: alarm ? 0.35 : 0.1, headTilt: alarm ? -0.15 : 0.05, hands: { left: SIDES.left, right: hand, curl: holding ? 0.85 : 0.45, twist: holding ? 0 : -Math.PI / 2 } },
          bag: { pos: bagPos, banana: true },
          brain: BRAIN_SITTING(t, alarm ? { expr: "alarm", alarm: 0.7, shake: 1, look: [0.3, 0.5, 0], arms: { left: [-0.4, 0.5, 0.3], right: [0.4, 0.5, 0.3] } } : { expr: "calm", look: [-0.5, 0.3, 0] }),
          lady: LADY_IDLE,
          ladyBasket: ladyBasketAt(LADY_IDLE.hands!),
          man: MAN_IDLE,
        }}
      />
    );
    if (alarm) overlays.push(<RedPulse key="rp" o={0.18 + 0.18 * flash} />);
  } else if (inScene(t, SCENES.stare) || inScene(t, SCENES.gasp)) {
    // wide: the whole shop turns. Leo "acts natural" with his hands up. Later: the gasp.
    const gasp = inScene(t, SCENES.gasp);
    const snap = easeOut(seg(t, T.heads, T.heads + 0.12));
    const up = easeOut(seg(t, T.handsUp[0], T.handsUp[1]));
    const push = easeInOut(seg(t, SCENES.stare[0], SCENES.stare[1]));
    const cam: Cam = gasp ? CAM_WIDE : { pos: lerp3(CAM_WIDE.pos, [0.4, 3.95, 18.6], push), target: CAM_WIDE.target, fov: 30 };
    const ladyHands: Hands = gasp ? { left: [-0.3, 1.75, 0.45], right: [0.3, 1.75, 0.45], curl: 0.3, twist: 0 } : LADY_IDLE.hands!;
    const basketFall = gasp ? easeInOut(seg(t, T.gasp + 0.05, T.gasp + 0.4)) : 0;
    const basketFrom = ladyBasketAt(LADY_IDLE.hands!);
    const basketPos: V3 = gasp ? lerp3(basketFrom, [basketFrom[0] + 0.1, 0, basketFrom[2] + 0.25], basketFall) : basketFrom;
    const staffWalk = seg(t, T.staffWalk[0], T.staffWalk[1]);
    const staffPos = lerp3([5.6, 1.8, 0.9], STAFF_P, easeInOut(staffWalk));
    scene = (
      <ShopShot
        s={{
          t,
          cam,
          screen: "error",
          light: "red",
          flash,
          leo: gasp
            ? { pos: LEO_P, rotY: LEO_R, expr: "awkward_smile", headTurn: -0.2, headTilt: 0.05, blush: 0.6 }
            : {
                pos: LEO_P,
                rotY: lerp(LEO_R, 0.15, up),
                expr: up > 0.5 ? "awkward_smile" : "panic",
                headTurn: lerp(-0.3, 0, up),
                headTilt: 0,
                hands: up > 0 ? { left: lerp3(SIDES.left, UP_L, up), right: lerp3(SIDES.right, UP_R, up), curl: 0.1, twist: 0 } : SIDES,
              },
          bag: bagOnScale(),
          brain: BRAIN_SITTING(t, { expr: "alarm", alarm: 0.6, shake: 0.6, look: [-0.6, 0.2, 0], armsUp: t > 15.0 && !gasp }),
          lady: { ...LADY_IDLE, expr: gasp ? "panic" : snap > 0.5 ? "frozen" : "calm", headTilt: lerp(0.35, 0, snap), headTurn: lerp(-0.35, 0.55, snap), hands: ladyHands },
          ladyBasket: basketPos,
          man: { ...MAN_IDLE, expr: gasp ? "panic" : snap > 0.5 ? "frozen" : "calm", headTurn: lerp(0.5, -0.75, snap), headTilt: lerp(0.1, 0, snap), hands: gasp ? { left: [-0.32, 1.78, 0.45], right: [0.32, 1.78, 0.45], curl: 0.3, twist: 0 } : SIDES },
          staff: gasp && staffWalk > 0 ? { look: STAFF, pos: staffPos, rotY: staffWalk < 1 ? -1.4 : STAFF_R, expr: "calm", stride: staffWalk > 0 && staffWalk < 1 ? t * 11 : undefined } : null,
        }}
      />
    );
    overlays.push(<RedPulse key="rp" o={0.14 + 0.14 * flash} />);
    if (gasp) {
      overlays.push(<Pop key="g1" t={t} t0={T.gasp + 0.02} x={300} y={640} text="GASP!" rot={-8} />);
      overlays.push(<Pop key="g2" t={t} t0={T.gasp + 0.12} x={790} y={600} text="GASP!" rot={6} />);
    }
  } else if (inScene(t, SCENES.confess)) {
    // close on Leo at the screen: the confessions
    const g = t - SCENES.confess[0];
    const lean = easeInOut(seg(t, 16.2, 16.8));
    const big = t > 23.2;
    const cam: Cam = { pos: lerp3(CAM_CONF.pos, [1.3, 3.65, 10.6], easeInOut(seg(t, 21.9, 24.9))), target: CAM_CONF.target, fov: 30 };
    scene = (
      <ShopShot
        s={{
          t,
          cam,
          screen: "error",
          light: "red",
          flash,
          leo: {
            pos: lerp3(LEO_P, LEO_CONF_P, lean),
            rotY: lerp(LEO_R, 0.9, lean),
            expr: big ? "panic" : t > 17.9 ? "sad" : "frozen",
            headTurn: lerp(0, 0.15, lean),
            headTilt: lerp(0, -0.12, lean) + (t > 17.9 ? Math.sin(g * 9) * 0.03 : 0),
            hands: { left: CLASP_L, right: CLASP_R, curl: 0.6, twist: 0 },
          },
          bag: bagOnScale(),
          brain: BRAIN_SITTING(t, {
            expr: "alarm",
            alarm: 0.4,
            shake: t > 20.6 && t < 22.0 ? 1 : 0.3,
            look: [-0.7, 0.3, 0],
            arms: t > 20.6 && t < 22.0 ? { left: [-0.62, 0.3 + Math.sin(t * 25) * 0.2, 0.3], right: [0.62, 0.3 - Math.sin(t * 25) * 0.2, 0.3] } : { left: [-0.68, -0.3, 0.25], right: [0.7, -0.32, 0.25] },
          }),
        }}
      />
    );
    overlays.push(<RedPulse key="rp" o={0.1 + 0.1 * flash} />);
    overlays.push(<Pop key="grape" t={t} t0={T.grape} t1={19.7} x={250} y={640} text="🍇" size={110} rot={-6} />);
    overlays.push(<Pop key="eleven" t={t} t0={24.1} x={290} y={640} text="11 ITEMS" size={78} bg="#FFE14D" rot={-6} />);
  } else if (inScene(t, SCENES.staff) || inScene(t, SCENES.reveal)) {
    // the staff member checks the scale: the unexpected item is the brain
    const reveal = inScene(t, SCENES.reveal);
    const pick = easeInOut(seg(t, T.pick[0], T.pick[1]));
    const ok = t >= T.ok;
    const brainHeld = add3(BRAIN_SIT, [0.05, 0.5 * pick, 0.25 * pick]);
    const staffHand = toBody(STAFF_P, STAFF_R, add3(brainHeld, [0, -BR_HALF - 0.02, 0]));
    const reachIn = easeInOut(seg(t, T.pick[0] - 0.45, T.pick[0]));
    const sHand = lerp3(SIDES.left, staffHand, reachIn);
    const cam: Cam = reveal ? { pos: lerp3(CAM_REVEAL.pos, [1.85, 3.05, 9.8], easeInOut(seg(t, SCENES.reveal[0], SCENES.reveal[1]))), target: CAM_REVEAL.target, fov: 30 } : CAM_STAFF;
    scene = (
      <ShopShot
        s={{
          t,
          cam,
          screen: ok ? "ok" : "error",
          light: ok ? "green" : "red",
          flash: ok ? 1 : flash,
          leo: { pos: LEO_P, rotY: LEO_R, expr: reveal ? "frozen" : "awkward_smile", headTurn: 0.45, headTilt: 0.12, blush: 0.4 },
          bag: bagOnScale(),
          brain: {
            pos: pick > 0 ? brainHeld : BRAIN_SIT,
            expr: reveal ? (t > 28.4 ? "sad" : "alarm") : "alarm",
            alarm: reveal ? 0 : 0.3,
            look: reveal ? [0, -0.6, 0] : [0.6, 0.2, 0],
            arms: reveal ? { left: [-0.55, -0.45, 0.35], right: [0.55, -0.45, 0.35] } : { left: [-0.68, -0.3, 0.25], right: [0.7, -0.32, 0.25] },
            hover: false,
          },
          staff: { look: STAFF, pos: STAFF_P, rotY: STAFF_R, expr: "calm", headTilt: 0.3, headTurn: 0.1, hands: { left: sHand, right: SIDES.right, curl: 0.7, twist: 0 } },
        }}
      />
    );
    if (!ok) overlays.push(<RedPulse key="rp" o={0.08 + 0.08 * flash} />);
  } else if (inScene(t, SCENES.leave)) {
    // Leo looks at the brain, takes the bag and walks away
    const turn = easeInOut(seg(t, T.turn[0], T.turn[1]));
    const walk = seg(t, T.walk[0], T.walk[1]);
    const leoPos = lerp3(LEO_P, [-3.6, 1.8, 0.9], walk);
    const grab = easeInOut(seg(t, 30.2, 30.4));
    const handTo = B(add3(BAG_W, [0, 0.72, 0]));
    const right = turn > 0 ? [0.55, -0.05, 0.12] as V3 : lerp3(SIDES.right, handTo, grab);
    const held = add3(STAFF_P, [0, 0, 0]);
    const brainHeld = add3(BRAIN_SIT, [0.05, 0.5, 0.25]);
    const staffHand = toBody(held, STAFF_R, add3(brainHeld, [0, -BR_HALF - 0.02, 0]));
    const carry: V3 = palmWorld(leoPos, lerp(LEO_R, -1.35, turn), 1, right);
    scene = (
      <ShopShot
        s={{
          t,
          cam: CAM_STAFF,
          screen: "ok",
          light: "green",
          leo: { pos: leoPos, rotY: lerp(LEO_R, -1.35, turn), expr: "calm", headTurn: turn > 0 ? 0 : 0.5, headTilt: 0, hands: { left: SIDES.left, right, curl: 0.85, twist: 0 }, stride: walk > 0 ? t * 10 : undefined },
          bag: turn > 0 ? { pos: add3(carry, [0, -0.72, 0]), banana: true } : bagOnScale(),
          brain: { pos: brainHeld, expr: "alarm", alarm: t > 31.2 ? 0.5 : 0, look: [-0.8, 0, 0], arms: { left: [-0.95, 0.15 + Math.sin(t * 20) * 0.1, 0.3], right: [0.4, 0.4, 0.3] }, hover: false, shake: t > 31.2 ? 0.8 : 0 },
          staff: { look: STAFF, pos: STAFF_P, rotY: STAFF_R, expr: "calm", headTilt: 0.15, headTurn: 0.3, hands: { left: staffHand, right: SIDES.right, curl: 0.7, twist: 0 } },
        }}
      />
    );
  } else if (inScene(t, SCENES.outside)) {
    // outside in the sun: calm, banana, birds
    const g = t - SCENES.outside[0];
    const pos: V3 = [29.5, 1.8, 2.7];
    const bite = easeInOut(seg(t, T.bite - 0.35, T.bite)) * (1 - easeInOut(seg(t, T.bite + 0.1, T.bite + 0.45)));
    const handR: V3 = lerp3([0.42, 1.0, 0.5], [0.18, 1.72, 0.55], bite);
    const bananaPos = add3(palmWorld(pos, 0.15, 1, handR), [0, -0.02, 0.03]);
    const bagPos = add3(palmWorld(pos, 0.15, -1, [-0.58, -0.1, 0.12]), [0, -0.72, 0]);
    const cam: Cam = { pos: [29.5, lerp(3.7, 3.85, g / 2.2), lerp(14.5, 13.2, easeOut(g / 2.2))], target: [29.5, 3.45, 2.2], fov: 30 };
    bg = "#9AD8FF";
    back.push(
      <div key="sun" style={{ position: "absolute", left: 760, top: 430, width: 170, height: 170, borderRadius: 85, backgroundColor: "#FFE27A", boxShadow: "0 0 90px 30px rgba(255,226,122,0.8)" }} />,
    );
    scene = (
      <Canvas3D cam={cam}>
        <OutsideSet />
        <Person s={{ pos, rotY: 0.15, expr: "awkward_smile", headTilt: -0.12, headTurn: -0.05, hands: { left: [-0.58, -0.1, 0.12], right: handR, curl: 0.75, twist: 0 } }} />
        <Banana position={bananaPos} rotation={[0.1, 0.6, 0.4]} scale={0.85} bitten={t > T.bite ? 1 : 0} />
        <Bag position={bagPos} banana={false} />
      </Canvas3D>
    );
    overlays.push(<Pop key="n1" t={t} t0={SCENES.outside[0] + 0.25} x={260} y={700} text="♪" size={90} bg="rgba(255,255,255,0.0)" color="#FFFFFF" rot={-10} />);
    overlays.push(<Pop key="n2" t={t} t0={SCENES.outside[0] + 0.6} x={820} y={760} text="♫" size={90} bg="rgba(255,255,255,0.0)" color="#FFFFFF" rot={8} />);
  } else {
    // the brain gets scanned: BRAIN (used) $0.12
    const beam = Math.abs(t - T.scanBrain) < 0.2 ? 1 : 0;
    const priced = t >= T.scanBrain;
    const brainPos: V3 = add3(SCREEN_W, [-0.05, -0.92, 0.95]);
    const staffHand = toBody(STAFF_P, STAFF_R, add3(brainPos, [0, -BR_HALF - 0.02, 0]));
    const scanHand = toBody(STAFF_P, STAFF_R, add3(brainPos, [0.55, -0.15, 0.35]));
    const zoom = easeOut(seg(t, 35.1, 35.5));
    const cam: Cam = { pos: lerp3([1.2, 2.85, 6.4], [1.15, 2.85, 5.6], zoom), target: [1.1, 2.68, -0.4], fov: 30 };
    scene = (
      <ShopShot
        s={{
          t,
          cam,
          screen: priced ? "price" : "ok",
          light: "green",
          leo: { pos: [-6, 1.8, 0], rotY: 0, expr: "calm" },
          bag: null,
          brain: {
            pos: brainPos,
            expr: t > 35.1 ? "alarm" : "sad",
            alarm: t > 35.1 ? 0.7 : 0,
            shake: t > 35.1 ? 1 : 0,
            look: t > 35.1 ? [0.2, 0.7, 0] : [0, -0.4, 0],
            arms: t > 35.1 ? { left: [-0.4, 0.55, 0.3], right: [0.4, 0.55, 0.3] } : { left: [-0.55, -0.45, 0.35], right: [0.55, -0.45, 0.35] },
            hover: false,
          },
          staff: { look: STAFF, pos: STAFF_P, rotY: STAFF_R, expr: "calm", headTilt: 0.2, hands: { left: staffHand, right: scanHand, curl: 0.7, twist: 0 } },
          staffScanner: { beam },
        }}
      />
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      {back}
      <AbsoluteFill>{scene}</AbsoluteFill>
      {overlays}
      <TitleCard text="The self-checkout beeped." top={265} size={58} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Reel cover: Leo frozen at the till, red light, the brain red on the scale; text in the 3:4 grid-safe centre.
export const Cover05: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F3EEE2" }}>
    <AbsoluteFill>
      <ShopShot
        s={{
          t: 0.4,
          cam: { pos: [0.55, 3.25, 11.6], target: [0.55, 3.15, -0.2], fov: 30 },
          screen: "error",
          light: "red",
          flash: 1,
          leo: { pos: LEO_P, rotY: LEO_R, expr: "frozen", headTurn: -0.35, headTilt: -0.05, hands: { left: [-0.55, 0.9, 0.45], right: [0.55, 0.9, 0.45], curl: 0.2, twist: 0 } },
          bag: bagOnScale(),
          brain: BRAIN_SITTING(0.4, { expr: "alarm", alarm: 0.85, look: [-0.5, 0, 0], arms: { left: [-0.4, 0.5, 0.3], right: [0.4, 0.5, 0.3] } }),
        }}
      />
    </AbsoluteFill>
    <RedPulse o={0.35} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 36,
          padding: "22px 50px 28px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 90,
          lineHeight: 1.06,
          color: "#111111",
          textAlign: "center",
          boxShadow: "0 14px 36px rgba(0,0,0,0.25)",
        }}
      >
        Unexpected item
        <br />
        <span style={{ color: "#E3262E" }}>in the bagging area.</span>
      </div>
    </div>
  </AbsoluteFill>
);
