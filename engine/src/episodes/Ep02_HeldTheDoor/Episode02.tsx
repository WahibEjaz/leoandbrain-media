import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Color, PerspectiveCamera, Vector3 } from "three";
import { Leo, LeoLook } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { StreetScene, Bench } from "../../components/scenes/StreetScene";
import { CameraRig } from "../../components/scenes/CameraRig";
import { Pigeon } from "../../components/scenes/Props";
import { TitleCard } from "../../components/ui/TitleCard";
import { TimedCaptions } from "../../components/ui/TimedCaptions";
import { oswald } from "../../config/fonts";
import { V3 } from "../../components/characters/rig";
import { LeoExpression, BrainExpression } from "../../config/characters";
import { LINES, SCENES, T, LEO_POS, HER_DOOR_POS, UNITS_PER_METRE } from "./script";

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
const inScene = (t: number, s: readonly [number, number]) => t >= s[0] && t < s[1];
const mixHex = (a: string, b: string, t: number) => "#" + new Color(a).lerp(new Color(b), clamp(t)).getHexString();

// ---------- the stranger (same build as Leo, her own look) ----------
const HER: Partial<LeoLook> = {
  skin: "#C68A62",
  hair: "#2B1B14",
  top: "#F2B33D",
  topShade: "#D99A2B",
  pants: "#5B3F6E",
  shoe: "#FFFFFF",
  hairStyle: "bun",
};

// ---------- geometry helpers ----------
type Cam = { pos: V3; target: V3; fov: number };
const W = 1080;
const H = 1920;

// world point -> screen pixels for a CameraRig camera
const project = (cam: Cam, p: V3) => {
  const c = new PerspectiveCamera(cam.fov, W / H, 0.1, 2000);
  c.position.set(...cam.pos);
  c.lookAt(...cam.target);
  c.updateMatrixWorld();
  const v = new Vector3(...p).project(c);
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, behind: v.z > 1 };
};

// world point -> a character's body space (origin = hips, rotated by rotY)
const toLocal = (origin: V3, rotY: number, p: V3): V3 => {
  const dx = p[0] - origin[0];
  const dy = p[1] - origin[1];
  const dz = p[2] - origin[2];
  const c = Math.cos(-rotY);
  const s = Math.sin(-rotY);
  return [dx * c + dz * s, dy, -dx * s + dz * c];
};

const DOOR_OPEN = 1.4; // radians
// brass handle on the outside face of a door, near its free edge
const handleWorld = (side: -1 | 1, open: number): V3 => {
  const r = 1.68;
  return [side * (2.0 - r * Math.cos(open)), 2.6, r * Math.sin(open) + 0.12];
};

// ---------- lights and sky ----------
const StreetLights: React.FC<{ night: number }> = ({ night }) => (
  <>
    <ambientLight intensity={lerp(0.8, 0.55, night)} color={mixHex("#FFFFFF", "#AFC0FF", night)} />
    <hemisphereLight args={[mixHex("#FFFFFF", "#8FA6FF", night), "#D8B898", lerp(0.5, 0.3, night)]} />
    <directionalLight
      position={[-6, 9, 10]}
      intensity={lerp(2.0, 0.9, night)}
      color={mixHex("#FFFFFF", "#C9D6FF", night)}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-9}
      shadow-camera-right={9}
      shadow-camera-top={10}
      shadow-camera-bottom={-2}
      shadow-bias={-0.0005}
    />
    <directionalLight position={[6, 3, 8]} intensity={lerp(0.7, 0.45, night)} color="#F2F6FF" />
    <directionalLight position={[0, -1, 10]} intensity={0.4} color="#FFF4E8" />
    {night > 0 ? <pointLight position={[0, 3.2, 1.2]} intensity={night * 22} distance={14} decay={1.6} color="#FFC46B" /> : null}
  </>
);

// night 0 = noon, 1 = deep night; dusk adds the orange band
const skyColors = (night: number, dusk: number) => {
  const top = mixHex(mixHex("#5FB3F5", "#16204A", night), "#FF8A65", dusk * 0.6);
  const bottom = mixHex(mixHex("#CDEFFF", "#3A4A86", night), "#FFC98A", dusk * 0.7);
  return { top, bottom };
};

// ---------- 2D overlays ----------
const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};

const SnowOverlay: React.FC<{ t: number; amount: number; storm?: number }> = ({ t, amount, storm = 0 }) => {
  if (amount <= 0) return null;
  const n = Math.round(60 + 110 * amount);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const big = i % 5 === 0;
        const speed = (big ? 330 : 170) * (1 + storm * 1.5) + rnd(i + 3) * 120;
        const size = big ? 13 + rnd(i) * 7 : 6 + rnd(i + 1) * 5;
        const y = ((rnd(i + 2) * 2200 + t * speed) % 2200) - 140;
        const x = (rnd(i + 5) * 1180 - 50 + Math.sin(t * 1.3 + i) * 22 + storm * t * 260) % 1180;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: size, backgroundColor: "#FFFFFF", opacity: (big ? 0.95 : 0.75) * amount }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const DistanceTag: React.FC<{ x: number; y: number; metres: number; appear: number }> = ({ x, y, metres, appear }) => {
  if (appear <= 0) return null;
  const s = backOut(clamp(appear));
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -100%", scale: String(s), transformOrigin: "50% 100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          backgroundColor: "#E3262E",
          color: "#FFFFFF",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 74,
          lineHeight: 1,
          padding: "10px 30px 14px",
          borderRadius: 26,
          boxShadow: "0 10px 0 rgba(0,0,0,0.18)",
          whiteSpace: "nowrap",
        }}
      >
        {metres} m
      </div>
      <div style={{ width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: "26px solid #E3262E" }} />
    </div>
  );
};

// HUD pointer at the right edge for someone who is off screen
const OffscreenTag: React.FC<{ metres: number; appear: number; y?: number }> = ({ metres, appear, y = 690 }) => {
  if (appear <= 0) return null;
  return (
    <div style={{ position: "absolute", right: 40, top: y, scale: String(backOut(clamp(appear))), transformOrigin: "100% 50%", display: "flex", alignItems: "center" }}>
      <div
        style={{
          backgroundColor: "#E3262E",
          color: "#FFFFFF",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 64,
          lineHeight: 1,
          padding: "10px 22px 14px",
          borderRadius: 24,
          boxShadow: "0 10px 0 rgba(0,0,0,0.18)",
          whiteSpace: "nowrap",
        }}
      >
        {metres} m
      </div>
      <div style={{ width: 0, height: 0, borderTop: "22px solid transparent", borderBottom: "22px solid transparent", borderLeft: "28px solid #E3262E" }} />
    </div>
  );
};

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN", "MON", "TUE", "WED", "THU"];
const Calendar: React.FC<{ day: number; appear: number; flip: number }> = ({ day, appear, flip }) => {
  if (appear <= 0) return null;
  return (
    <div style={{ position: "absolute", right: 70, top: 430, scale: String(backOut(clamp(appear))), transformOrigin: "100% 0%" }}>
      <div style={{ width: 210, borderRadius: 26, overflow: "hidden", backgroundColor: "#FFFFFF", boxShadow: "0 12px 0 rgba(0,0,0,0.18)" }}>
        <div style={{ height: 52, backgroundColor: "#E3262E", display: "flex", justifyContent: "center", gap: 46, alignItems: "center" }}>
          {[0, 1].map((k) => (
            <div key={k} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: "#FFFFFF" }} />
          ))}
        </div>
        <div
          style={{
            height: 150,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: oswald.fontFamily,
            fontWeight: 600,
            fontSize: 104,
            color: "#111111",
            rotate: `x ${flip * 70}deg`,
          }}
        >
          {DAYS[Math.min(DAYS.length - 1, day)]}
        </div>
      </div>
    </div>
  );
};

// ---------- one street shot ----------
type LeoState = {
  expr: LeoExpression;
  free?: V3; // free (screen-left) hand target, body space
  tremble?: number;
  headTurn?: number;
  headTilt?: number;
  snow?: number;
};
type HerState = {
  pos: V3;
  rotY: number;
  pose: "stand" | "sit";
  expr: LeoExpression;
  stride?: number;
  strideAmp?: number;
  hands?: { left: V3; right: V3; curl?: number };
  phone?: boolean;
  headTurn?: number;
  headTilt?: number;
  snow?: number;
};
type BrainState = {
  pos: V3;
  expr: BrainExpression;
  alarm?: number;
  look?: V3;
  arms?: { left: V3; right: V3 };
  armsUp?: boolean;
  scale?: number;
  snow?: number;
  shiver?: number;
};

const LEO_ROT = 0.3;

const Shot: React.FC<{
  t: number;
  cam: Cam;
  night: number;
  dusk?: number;
  snow?: number;
  doorL: number;
  doorR: number;
  leo: LeoState;
  her?: HerState | null;
  brain?: BrainState | null;
  pigeon?: number; // 0 none, 0..1 landing, 1 on head
  bench?: boolean;
  farSide?: boolean;
  children?: React.ReactNode; // 2D overlays drawn behind the canvas (sun, moon)
}> = ({ t, cam, night, dusk = 0, snow = 0, doorL, doorR, leo, her, brain, pigeon = 0, bench = false, farSide = true, children }) => {
  const { width, height } = useVideoConfig();
  const sky = skyColors(night, dusk);
  // Leo's door hand follows the left door handle, with a tremble when his arm gets tired
  const hw = handleWorld(-1, doorL);
  const tr = leo.tremble ?? 0;
  const doorHand = toLocal(LEO_POS, LEO_ROT, [hw[0] - 0.05 + Math.sin(t * 61) * 0.03 * tr, hw[1] + Math.sin(t * 47) * 0.04 * tr, hw[2]]);
  const free: V3 = leo.free ?? [-0.6, -0.12, 0.08];
  const leoHead: V3 = [LEO_POS[0], LEO_POS[1] + 2.66, LEO_POS[2] + 0.05];
  const land = clamp(pigeon);
  const pigeonPos = lerp3([LEO_POS[0] + 3.5, LEO_POS[1] + 5.5, LEO_POS[2] + 1], leoHead, easeOut(land));
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${sky.top} 0%, ${sky.bottom} 62%)` }}>
      {children}
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 3, 14], fov: 30, near: 0.1, far: 600 }} gl={{ antialias: true, alpha: true }} flat shadows>
        <fog attach="fog" args={[sky.bottom, 95, 340]} />
        <StreetLights night={night} />
        <CameraRig position={cam.pos} target={cam.target} fov={cam.fov} />
        <StreetScene doorL={doorL} doorR={doorR} night={night} snow={snow} farSide={farSide}>
          {bench ? <Bench position={[96, 0, 1.3]} rotationY={-Math.PI / 2} /> : null}
        </StreetScene>
        <Leo
          position={LEO_POS}
          rotationY={LEO_ROT}
          pose="stand"
          holdingPhone={false}
          expression={leo.expr}
          headTurn={leo.headTurn ?? 0.35}
          headTilt={leo.headTilt ?? 0}
          handTargets={{ left: free, right: doorHand, curl: 0.6 }}
          snow={leo.snow ?? 0}
        />
        {her ? (
          <Leo
            look={HER}
            position={her.pos}
            rotationY={her.rotY}
            pose={her.pose}
            holdingPhone={her.phone ?? false}
            expression={her.expr}
            stride={her.stride}
            strideAmp={her.strideAmp ?? 1}
            hands={her.hands ? undefined : her.phone ? "phone" : her.pose === "stand" ? "sides" : "rest"}
            handTargets={her.hands}
            headTurn={her.headTurn ?? 0}
            headTilt={her.headTilt ?? 0}
            snow={her.snow ?? 0}
          />
        ) : null}
        {pigeon > 0 ? (
          <Pigeon position={pigeonPos} rotation={[0, 0.5, 0]} scale={0.95} flap={land < 1 ? 0.5 + 0.5 * Math.sin(t * 40) : 0} snow={leo.snow ?? 0} />
        ) : null}
        {brain ? (
          <Brain
            position={[brain.pos[0] + Math.sin(t * 70) * 0.03 * (brain.shiver ?? 0), brain.pos[1], brain.pos[2]]}
            expression={brain.expr}
            alarm={brain.alarm ?? 0}
            look={brain.look ?? [0.6, -0.3, 0]}
            arms={brain.arms}
            armsUp={brain.armsUp}
            hover={!brain.shiver}
            scale={brain.scale ?? 1.25}
          >
            {brain.snow ? (
              <mesh position={[0.06, 0.66 + brain.snow * 0.05, 0.1]} scale={[1, 0.25 + brain.snow * 0.3, 1]}>
                <icosahedronGeometry args={[0.32, 1]} />
                <meshStandardMaterial color="#F7FBFF" flatShading roughness={0.95} />
              </mesh>
            ) : null}
          </Brain>
        ) : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ---------- cameras ----------
const CAM_LEO: Cam = { pos: [-1.9, 3.9, 17.5], target: [-2.0, 3.35, 2.0], fov: 30 };
const CAM_STREET: Cam = { pos: [-0.9, 4.6, 3.0], target: [110, 2.0, 2.9], fov: 30 };
const CAM_TELE = (herX: number): Cam => ({ pos: [-0.8, 3.6, 3.6], target: [herX, 2.55, 2.6], fov: 6.5 });
const CAM_LAPSE: Cam = { pos: [-1.2, 4.6, 30.0], target: [-1.2, 3.9, 0], fov: 40 };
const CAM_WIDE: Cam = { pos: [0, 4.6, 27.0], target: [0, 4.2, 2.0], fov: 30 };

const BRAIN_POS: V3 = [LEO_POS[0] + 1.55, LEO_POS[1] + 3.2, LEO_POS[2] + 0.7];
const HER_START_X = LEO_POS[0] + 47 * UNITS_PER_METRE;

const jogHands = (ph: number): { left: V3; right: V3; curl: number } => {
  const s = Math.sin(ph);
  return {
    left: [-0.5, 0.45 + Math.max(0, s) * 0.25, 0.2 + s * 0.35],
    right: [0.5, 0.45 + Math.max(0, -s) * 0.25, 0.2 - s * 0.35],
    curl: 1.0,
  };
};

const herDoorHands = (t: number, gesture: number): { left: V3; right: V3; curl: number } => {
  const hw = handleWorld(1, DOOR_OPEN);
  const local = toLocal(HER_DOOR_POS, -LEO_ROT, [hw[0] + 0.05, hw[1], hw[2]]);
  return { left: local, right: lerp3([0.6, -0.12, 0.08], [0.15 + Math.sin(t * 5) * 0.04, 0.85, 0.85], gesture), curl: 0.4 };
};

// ---------- composition ----------
export const Episode02: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  let scene: React.ReactNode = null;
  const overlays: React.ReactNode[] = [];
  let snowAmount = 0;
  let storm = 0;

  const coldState = (tt: number) => ({
    night: 0.82,
    snow: 1,
    leo: { expr: "frozen" as LeoExpression, snow: 1, headTurn: 0.55, free: [-0.62, -0.1, 0.1] as V3, tremble: 0.6 },
    brain: {
      pos: BRAIN_POS,
      expr: "alarm" as BrainExpression,
      alarm: 0.15,
      shiver: 1,
      snow: 1,
      look: [0.2, -0.2, 0] as V3,
      arms: { left: [-0.55, -0.2, 0.55] as V3, right: [0.55, -0.2, 0.55] as V3 },
    },
    tt,
  });

  if (inScene(t, SCENES.cold)) {
    const c = coldState(t);
    scene = <Shot t={t} cam={{ ...CAM_LEO, pos: [CAM_LEO.pos[0], CAM_LEO.pos[1], CAM_LEO.pos[2] - 1.5] }} night={c.night} snow={1} doorL={DOOR_OPEN} doorR={DOOR_OPEN} leo={c.leo} brain={c.brain} pigeon={1} />;
    snowAmount = 1;
    storm = 0.4;
  } else if (inScene(t, SCENES.day)) {
    const swing = easeOut(seg(t, T.doorSwing, T.doorSwing + 0.5));
    const p = easeInOut(seg(t, SCENES.day[0], SCENES.day[1]));
    scene = (
      <Shot
        t={t}
        cam={{ pos: [lerp(-1.6, -1.9, p), 3.9, lerp(19.5, 17.5, p)], target: CAM_LEO.target, fov: 30 }}
        night={0}
        doorL={lerp(0.05, DOOR_OPEN, swing)}
        doorR={0}
        leo={{ expr: "calm", headTurn: lerp(0, 0.45, seg(t, 3.2, 3.6)), free: [-0.6, -0.12, 0.1] }}
        brain={{ pos: BRAIN_POS, expr: "calm", look: [0.4, -0.4, 0] }}
      />
    );
  } else if (inScene(t, SCENES.reveal)) {
    const p = easeInOut(seg(t, T.pan[0], T.pan[1]));
    const cam: Cam = {
      pos: lerp3([-1.9, 3.9, 17.5], CAM_STREET.pos, p),
      target: lerp3(CAM_LEO.target, CAM_STREET.target, p),
      fov: 30,
    };
    const herPos: V3 = [HER_START_X, 1.8, 2.8];
    const waving = t > T.wave ? 1 : 0;
    scene = (
      <Shot
        t={t}
        cam={cam}
        night={0}
        doorL={DOOR_OPEN}
        doorR={0}
        leo={{ expr: "awkward_smile", headTurn: 0.45 }}
        brain={{ pos: BRAIN_POS, expr: "calm" }}
        her={{
          pos: herPos,
          rotY: -Math.PI / 2,
          pose: "stand",
          expr: "calm",
          hands: waving ? { left: [-0.6, -0.12, 0.08], right: [0.7 + Math.sin(t * 16) * 0.15, 1.9, 0.25], curl: 0.2 } : undefined,
        }}
      />
    );
    if (p >= 1) {
      const pp = project(cam, [HER_START_X, 1.8 + 3.1, 2.8]);
      overlays.push(<DistanceTag key="tag" x={pp.x} y={pp.y} metres={47} appear={seg(t, T.tag, T.tag + 0.25)} />);
    }
  } else if (inScene(t, SCENES.sawUs) || inScene(t, SCENES.suffer)) {
    const suffer = inScene(t, SCENES.suffer);
    const g = suffer ? t - SCENES.suffer[0] : t - SCENES.sawUs[0];
    const push = easeInOut(seg(g, 0, 2.5));
    scene = (
      <Shot
        t={t}
        cam={{ pos: [lerp(-1.9, -2.1, push), lerp(3.9, 4.1, push), lerp(17.5, 15.5, push)], target: [-2.1, 3.5, 2.0], fov: 30 }}
        night={0}
        doorL={DOOR_OPEN}
        doorR={0}
        leo={{ expr: suffer ? "frozen" : "awkward_smile", headTurn: 0.5, tremble: suffer ? 0.25 : 0 }}
        brain={{
          pos: BRAIN_POS,
          expr: "alarm",
          alarm: suffer ? 0.35 : 0.2,
          armsUp: !suffer,
          look: [0.8, -0.2, 0],
          arms: suffer ? { left: [-0.5, 0.45, 0.45], right: [0.5, 0.45, 0.45] } : undefined,
        }}
      />
    );
  } else if (inScene(t, SCENES.jog)) {
    const g = t - T.jogStart;
    const ph = Math.max(0, g) * 2 * Math.PI * 2.7;
    const x = HER_START_X - Math.max(0, g) * 1.3;
    const bounce = Math.abs(Math.sin(ph)) * 0.18;
    const herPos: V3 = [x, 1.8 + bounce, 2.8];
    const cam = CAM_TELE(x);
    scene = (
      <Shot
        t={t}
        cam={cam}
        night={0}
        doorL={DOOR_OPEN}
        doorR={0}
        leo={{ expr: "awkward_smile" }}
        her={{ pos: herPos, rotY: -Math.PI / 2, pose: "stand", expr: "awkward_smile", stride: ph, hands: jogHands(ph) }}
      />
    );
    const pp = project(cam, [x, 1.8 + 3.0, 2.8]);
    overlays.push(<DistanceTag key="tag" x={pp.x} y={pp.y} metres={Math.round((x - LEO_POS[0]) / UNITS_PER_METRE)} appear={1} />);
  } else if (inScene(t, SCENES.noRush)) {
    const g = t - T.handWave;
    const wave = g > 0 ? Math.sin(g * 8) : 0;
    const up = easeOut(seg(t, T.handWave - 0.3, T.handWave));
    scene = (
      <Shot
        t={t}
        cam={{ pos: [-2.0, 3.9, 15.0], target: [-2.2, 3.4, 2.0], fov: 30 }}
        night={0}
        doorL={DOOR_OPEN}
        doorR={0}
        leo={{ expr: "calm", headTurn: 0.55, free: lerp3([-0.6, -0.12, 0.1], [-0.35, 0.72 + wave * 0.13, 0.85], up) }}
        brain={{ pos: BRAIN_POS, expr: "calm", look: [0.5, -0.6, 0] }}
      />
    );
  } else if (inScene(t, SCENES.bench)) {
    const herPos: V3 = [96.15, 1.17, 1.3];
    const cam: Cam = { pos: [-0.8, 3.6, 3.6], target: [96, 2.0, 1.6], fov: 6.0 };
    scene = (
      <Shot
        t={t}
        cam={cam}
        night={0}
        doorL={DOOR_OPEN}
        doorR={0}
        leo={{ expr: "frozen" }}
        bench
        her={{ pos: herPos, rotY: -Math.PI / 2, pose: "sit", expr: "calm", phone: true, headTilt: 0.35 }}
      />
    );
    const pp = project(cam, [96.15, 1.17 + 3.0, 1.3]);
    overlays.push(<DistanceTag key="tag" x={pp.x} y={pp.y} metres={Math.round((96.15 - LEO_POS[0]) / UNITS_PER_METRE)} appear={seg(t, SCENES.bench[0] + 0.15, SCENES.bench[0] + 0.4)} />);
  } else if (inScene(t, SCENES.lapse)) {
    const u = Math.max(0, (t - T.dayCycle) / T.cycleLen);
    const night = clamp(t < T.dayCycle ? 0 : u < 3.5 ? 0.5 - 0.5 * Math.cos(2 * Math.PI * u) : 1) * 0.85;
    const dusk = u > 0 && u < 3.5 ? Math.max(0, Math.sin(2 * Math.PI * u)) * 0.8 * (1 - night) : 0;
    const day = Math.min(3, Math.floor(u + 0.5));
    const flip = (u + 0.5) % 1 < 0.12 && u > 0.4 ? 1 - ((u + 0.5) % 1) / 0.12 : 0;
    const walkU = seg(t, SCENES.lapse[0] + 0.3, SCENES.lapse[1]);
    const x = lerp(96, 3.5, walkU);
    const snow = seg(t, T.snowStart, T.snowStart + 1.2) * 0.25;
    scene = (
      <Shot
        t={t}
        cam={{ ...CAM_LAPSE, pos: [CAM_LAPSE.pos[0], CAM_LAPSE.pos[1], lerp(30, 26.5, easeInOut(seg(t, SCENES.lapse[0], SCENES.lapse[1])))] }}
        night={night}
        dusk={dusk}
        snow={snow}
        doorL={DOOR_OPEN}
        doorR={0}
        leo={{ expr: "frozen", headTurn: 0.55, tremble: 0.5 }}
        brain={{ pos: BRAIN_POS, expr: t > 21.3 ? "alarm" : "calm", alarm: t > 21.3 ? 0.2 : 0, look: [0.8, -0.2, 0] }}
        pigeon={seg(t, T.pigeon, T.pigeon + 0.45)}
      >
        <SunMoon u={u} active={t >= T.dayCycle} />
      </Shot>
    );
    overlays.push(<Calendar key="cal" day={day} appear={seg(t, 18.9, 19.2)} flip={flip} />);
    overlays.push(<OffscreenTag key="off" metres={Math.max(2, Math.round((x - LEO_POS[0]) / UNITS_PER_METRE))} appear={seg(t, 19.0, 19.3)} />);
    snowAmount = seg(t, T.snowStart, T.snowStart + 0.5) * 0.6;
  } else if (inScene(t, SCENES.salute)) {
    const sal = easeOut(seg(t, T.salute, T.salute + 0.3));
    scene = (
      <Shot
        t={t}
        cam={{ pos: [-2.0, 4.2, 14.2], target: [-2.2, 3.7, 2.0], fov: 30 }}
        night={0.82}
        snow={0.35}
        doorL={DOOR_OPEN}
        doorR={0}
        leo={{ expr: "panic", headTurn: 0.4, tremble: 1, snow: 0.35 }}
        brain={{
          pos: BRAIN_POS,
          expr: "smug",
          look: [0.6, -0.4, 0],
          snow: 0.3,
          arms: { left: lerp3([-0.72, -0.36, 0.2], [-0.36, 0.46, 0.46], sal), right: [0.72, -0.36, 0.2] },
        }}
        pigeon={1}
      />
    );
    snowAmount = 0.7;
    overlays.push(<OffscreenTag key="off" metres={1} appear={1} />);
  } else if (inScene(t, SCENES.arrive)) {
    const g = t - SCENES.arrive[0];
    const open = easeOut(seg(t, T.herDoor[0], T.herDoor[1]));
    const horror = t > T.horror;
    const pant = Math.sin(t * 9) * 0.03 * (1 - seg(g, 0, 1.2));
    const leoGesture = easeOut(seg(t, 25.4, 25.7)) * (1 - easeOut(seg(t, 27.6, 27.9)));
    const herGesture = easeOut(seg(t, 26.5, 26.8));
    // wide for the arrival, her medium shot for "after YOU", then Leo's horrified close-up on the sting
    const herShot = t >= 26.5 && t < T.horror;
    const zoom = easeOut(seg(t, T.horror, T.horror + 0.2));
    const arriveCam: Cam = herShot
      ? { pos: [2.0, 4.0, lerp(15.6, 14.8, seg(t, 26.5, T.horror))], target: [2.2, 3.45, 2.0], fov: 30 }
      : horror
        ? { pos: [-1.8, 4.05, lerp(15.5, 13.6, zoom)], target: [-1.55, 3.75, 2.0], fov: 30 }
        : { pos: [0, 4.6, lerp(28.5, 27.6, easeInOut(seg(g, 0, 1.25)))], target: CAM_WIDE.target, fov: 30 };
    const herHands = open < 1 ? { left: lerp3([-0.6, -0.12, 0.08], toLocal(HER_DOOR_POS, -LEO_ROT, handleWorld(1, lerp(0, DOOR_OPEN, open))), clamp(seg(t, T.herDoor[0] - 0.25, T.herDoor[0]))), right: [0.6, -0.12, 0.08] as V3, curl: 0.5 } : herDoorHands(t, herGesture);
    scene = (
      <Shot
        t={t}
        cam={arriveCam}
        night={0.82}
        snow={0.4}
        doorL={DOOR_OPEN}
        doorR={lerp(0, DOOR_OPEN, open)}
        leo={{ expr: horror ? "frozen" : "awkward_smile", headTurn: 0.6, snow: 0.4, free: lerp3([-0.6, -0.12, 0.1], [0.25, 0.85, 0.75], leoGesture) }}
        her={{ pos: [HER_DOOR_POS[0], HER_DOOR_POS[1] + pant, HER_DOOR_POS[2]], rotY: -LEO_ROT, pose: "stand", expr: "awkward_smile", hands: herHands, headTurn: -0.6, snow: 0.2 }}
        brain={{ pos: BRAIN_POS, expr: "alarm", alarm: horror ? 0.45 : 0.1, armsUp: horror, look: [0.9, -0.2, 0], snow: 0.35 }}
        pigeon={1}
      />
    );
    snowAmount = 0.75;
  } else {
    // standoff, snow piles up, then push in to the opening frame
    const pile = easeInOut(seg(t, T.pileUp[0], T.pileUp[1]));
    const push = easeInOut(seg(t, T.pushIn[0], T.pushIn[1]));
    const sn = lerp(0.4, 1, pile);
    const g1 = Math.sin(t * 5) * 0.04;
    const coldCam: Cam = { ...CAM_LEO, pos: [CAM_LEO.pos[0], CAM_LEO.pos[1], CAM_LEO.pos[2] - 1.5] };
    const wide: Cam = { pos: [0, 4.6, 26.5], target: CAM_WIDE.target, fov: 30 };
    const cam: Cam = { pos: lerp3(wide.pos, coldCam.pos, push), target: lerp3(wide.target, coldCam.target, push), fov: 30 };
    const insist = t < T.pileUp[0];
    scene = (
      <Shot
        t={t}
        cam={cam}
        night={0.82}
        snow={lerp(0.4, 1, pile)}
        doorL={DOOR_OPEN}
        doorR={DOOR_OPEN}
        leo={{
          expr: insist ? "awkward_smile" : "frozen",
          headTurn: lerp(0.6, 0.55, pile),
          snow: sn,
          tremble: pile * 0.6,
          free: insist ? [0.25 + g1, 0.85, 0.75] : lerp3([0.25, 0.85, 0.75], [-0.62, -0.1, 0.1], pile),
        }}
        her={{ pos: HER_DOOR_POS, rotY: -LEO_ROT, pose: "stand", expr: insist ? "awkward_smile" : "frozen", hands: herDoorHands(t, insist ? 1 : 1 - pile), headTurn: -0.6, snow: sn }}
        brain={{
          pos: BRAIN_POS,
          expr: "alarm",
          alarm: 0.15,
          shiver: pile,
          snow: sn,
          look: lerp3([0.9, -0.2, 0], [0.2, -0.2, 0], pile),
          arms: { left: [-0.55, -0.2, 0.55], right: [0.55, -0.2, 0.55] },
        }}
        pigeon={1}
      />
    );
    snowAmount = lerp(0.75, 1, pile);
    storm = pile * 0.6 * (1 - seg(t, 31.2, 31.5)) + seg(t, 31.2, 31.5) * 0.4;
    if (pile > 0 && pile < 1) overlays.push(<Calendar key="cal" day={3 + Math.floor(pile * 7)} appear={1} flip={(pile * 7) % 1} />);
  }

  const isNight = t < SCENES.cold[1] || t >= SCENES.salute[0];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {scene}
      <SnowOverlay t={t} amount={snowAmount} storm={storm} />
      {overlays}
      {isNight ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,12,40,0.35) 100%)" }} /> : null}
      <TitleCard text="He held the door." top={265} size={62} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Sun and moon for the time-lapse, drawn behind the 3D canvas so buildings cover them.
const SunMoon: React.FC<{ u: number; active: boolean }> = ({ u, active }) => {
  if (!active) {
    return <div style={{ position: "absolute", left: 790, top: 330, width: 130, height: 130, borderRadius: 65, backgroundColor: "#FFE27A", boxShadow: "0 0 60px #FFE27A" }} />;
  }
  const ph = (u % 1 + 1) % 1; // 0 = noon
  const a = ph * 2 * Math.PI;
  const sunX = 540 + Math.sin(a) * 640;
  const sunY = 520 - Math.cos(a) * 230;
  const moonX = 540 - Math.sin(a) * 640;
  const moonY = 520 + Math.cos(a) * 230;
  return (
    <>
      <div style={{ position: "absolute", left: sunX - 65, top: sunY - 65, width: 130, height: 130, borderRadius: 65, backgroundColor: "#FFE27A", boxShadow: "0 0 60px #FFE27A" }} />
      <div style={{ position: "absolute", left: moonX - 55, top: moonY - 55, width: 110, height: 110, borderRadius: 55, backgroundColor: "#F4F1DE", boxShadow: "0 0 40px rgba(244,241,222,0.8)" }} />
    </>
  );
};

// Reel cover: the snowed-in door hold (the cold open), title card in the 3:4 grid-safe centre.
export const Cover02: React.FC = () => {
  const cam: Cam = { pos: [-1.75, 3.75, 15.2], target: [-1.75, 3.3, 2.0], fov: 30 };
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Shot
        t={0.5}
        cam={cam}
        night={0.75}
        snow={1}
        doorL={DOOR_OPEN}
        doorR={DOOR_OPEN}
        leo={{ expr: "frozen", snow: 1, headTurn: 0.55, free: [-0.62, -0.1, 0.1] }}
        brain={{ pos: BRAIN_POS, expr: "alarm", alarm: 0.2, snow: 1, look: [-0.6, -0.4, 0], arms: { left: [-0.55, -0.2, 0.55], right: [0.55, -0.2, 0.55] } }}
        pigeon={1}
      />
      <SnowOverlay t={3.3} amount={0.8} />
      <OffscreenTag metres={47} appear={1} y={760} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center" }}>
        <div style={{ backgroundColor: "#FFFFFF", borderRadius: 36, padding: "24px 54px 30px", fontFamily: oswald.fontFamily, fontWeight: 600, fontSize: 118, lineHeight: 1.04, color: "#111111", textAlign: "center", boxShadow: "0 14px 36px rgba(0,0,0,0.25)" }}>
          He held
          <br />
          the door.
        </div>
      </div>
    </AbsoluteFill>
  );
};
