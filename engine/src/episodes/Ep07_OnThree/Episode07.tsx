import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadPacifico } from "@remotion/google-fonts/Pacifico";
import { Leo, LeoLook } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { CameraRig } from "../../components/scenes/CameraRig";
import { Lights } from "../../dev/LookSetup";
import { XmasRoom, FireplaceWall, Tablet } from "../../components/scenes/XmasSets";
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

// ---------- cast: the family, all in matching Christmas sweaters (except Leo) ----------
const SWEATER: Partial<LeoLook> = { outfit: "sweater", top: "#C62F3A", topShade: "#A8232E", knit: "#F7F2E8" };
const MOM: Partial<LeoLook> = { ...SWEATER, skin: "#EDBE95", hair: "#B9B9C3", hairStyle: "bun", glasses: "#8B4513", pants: "#4A5568", shoe: "#5A4A42" };
const DAD: Partial<LeoLook> = { ...SWEATER, skin: "#E4AD84", hair: "#5A3A28", hairStyle: "bald", pants: "#3A3F4B", shoe: "#3B2A20" };
const GRAN: Partial<LeoLook> = { ...SWEATER, skin: "#EFC9A6", hair: "#F2F2F2", hairStyle: "bun", glasses: "#9B6B43", pants: "#6B5A7A", shoe: "#4A3B33" };
const SIS: Partial<LeoLook> = { ...SWEATER, skin: "#F3BC8C", hair: "#6B3F26", hairStyle: "pony", pants: "#2D3748", shoe: "#F7FAFC" };

// shoulder-length hair for Leo's sister so she reads clearly from the front (head space)
const LongHair: React.FC = () => (
  <group>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.56, -0.32, -0.08]} rotation={[0, 0, sd * -0.08]} scale={[0.5, 1.55, 0.9]} castShadow>
        <icosahedronGeometry args={[0.3, 1]} />
        <meshStandardMaterial color="#6B3F26" flatShading roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[0, -0.3, -0.36]} scale={[1.55, 1.45, 0.7]} castShadow>
      <icosahedronGeometry args={[0.4, 1]} />
      <meshStandardMaterial color="#6B3F26" flatShading roughness={0.8} />
    </mesh>
  </group>
);
// Dad's moustache (head space)
const Moustache: React.FC = () => (
  <group>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.085, -0.17, 0.585]} rotation={[0.2, sd * 0.25, sd * 0.28]} scale={[1.25, 0.45, 0.5]}>
        <icosahedronGeometry args={[0.1, 1]} />
        <meshStandardMaterial color="#5A3A28" flatShading roughness={0.8} />
      </mesh>
    ))}
  </group>
);

type Cam = { pos: V3; target: V3; fov: number };
type Hands = { left: V3; right: V3; curl?: number; twist?: number };
const SIDES: Hands = { left: [-0.6, -0.12, 0.08], right: [0.6, -0.12, 0.08], curl: 0.45, twist: -Math.PI / 2 };
const LAP: Hands = { left: [-0.42, 0.12, 0.72], right: [0.42, 0.12, 0.72], curl: 0.8 };
const HANDS_UP: Hands = { left: [-0.78, 1.75, 0.35], right: [0.78, 1.75, 0.35], curl: 0.1 };
const CHEEKS: Hands = { left: [-0.4, 1.72, 0.5], right: [0.4, 1.72, 0.5], curl: 0.2 };
const JAZZ: Hands = { left: [-0.92, 1.9, 0.3], right: [0.92, 1.9, 0.3], curl: 0 };

type Who = "gran" | "sis" | "dad" | "leo";
type PersonState = {
  look?: Partial<LeoLook>;
  pos: V3;
  rotY: number;
  pose: "sit" | "stand";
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
    pose={s.pose}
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

const Canvas3D: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => (
  <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 3, 12], fov: 30, near: 0.1, far: 300 }} gl={{ antialias: true, alpha: true }} flat shadows>
    <Lights />
    <CameraRig position={cam.pos} target={cam.target} fov={cam.fov} />
    {children}
  </ThreeCanvas>
);

// ---------- the family on the couch ----------
const GRAN_P: V3 = [-0.95, 1.0, 0.1];
const SIS_P: V3 = [0.95, 1.0, 0.1];
const DAD_P: V3 = [0, 1.98, -1.35]; // on a little step behind the couch
const LEO_P: V3 = [2.5, 1.8, 0.35];
const BRAIN_P: V3 = [2.12, 5.0, 0.55];

const CAM_PHOTO: Cam = { pos: [0.7, 3.35, 18.0], target: [0.7, 3.15, -0.4], fov: 30 };
const CAM_MED: Cam = { pos: [1.45, 3.85, 12.6], target: [1.45, 3.6, 0], fov: 30 };
const CAM_LEO: Cam = { pos: [2.05, 4.2, 10.3], target: [2.2, 3.98, 0.4], fov: 30 };
const CAM_DAD: Cam = { pos: [0.1, 4.05, 8.0], target: [0, 3.85, -1.35], fov: 30 };
const CAM_ARGUE: Cam = { pos: [0.7, 3.4, 15.6], target: [0.7, 3.2, -0.4], fov: 30 };

type Family = Record<Who, PersonState>;
const base = (): Family => ({
  gran: { look: GRAN, pos: GRAN_P, rotY: 0.08, pose: "sit", expr: "calm", hands: LAP },
  sis: { look: SIS, pos: SIS_P, rotY: -0.08, pose: "sit", expr: "calm", hands: LAP, extra: <LongHair /> },
  dad: { look: DAD, pos: DAD_P, rotY: 0, pose: "stand", expr: "calm", hands: SIDES, extra: <Moustache /> },
  leo: { pos: LEO_P, rotY: -0.28, pose: "stand", expr: "frozen", hands: SIDES },
});
const withF = (f: Family, o: Partial<Record<Who, Partial<PersonState>>>): Family => ({
  gran: { ...f.gran, ...(o.gran ?? {}) },
  sis: { ...f.sis, ...(o.sis ?? {}) },
  dad: { ...f.dad, ...(o.dad ?? {}), extra: <Moustache /> },
  leo: { ...f.leo, ...(o.leo ?? {}) },
});

// the frozen poses in each photo
const TAKE1 = () => withF(base(), { leo: { expr: "blink", headTilt: 0.05 } });
const TAKE2 = () => withF(base(), { leo: { expr: "shout", headTilt: -0.14 }, gran: { expr: "frozen", headTurn: 0.6, headTilt: -0.05 } });
const TAKE3 = () => withF(base(), { leo: { expr: "silly", hands: JAZZ, headTurn: 0.2, headTilt: 0.06 } });
const TAKE4 = () =>
  withF(base(), {
    gran: { expr: "panic", hands: { left: [-0.62, 1.35, 0.55], right: [0.62, 1.35, 0.55], curl: 0.1 }, headTilt: -0.08 },
    sis: { expr: "panic", hands: CHEEKS, headTilt: -0.05 },
    dad: { expr: "panic", hands: HANDS_UP, headTilt: -0.08 },
    leo: { expr: "panic", hands: HANDS_UP, headTilt: -0.08 },
  });

const GroupShot: React.FC<{ t: number; cam: Cam; fam: Family; brain?: BrainState | null; shake?: number }> = ({ t, cam, fam, brain, shake = 0 }) => (
  <Canvas3D cam={shake ? { ...cam, pos: add3(cam.pos, [Math.sin(t * 70) * 0.06 * shake, Math.cos(t * 53) * 0.04 * shake, 0]) } : cam}>
    <XmasRoom t={t} />
    <Person s={fam.dad} />
    <Person s={fam.leo} />
    <Person s={fam.gran} />
    <Person s={fam.sis} />
    {brain ? <BrainAt t={t} b={brain} /> : null}
  </Canvas3D>
);

// ---------- Mom with the tablet (reverse shot, by the fireplace) ----------
const CAM_MOM: Cam = { pos: [0.35, 3.6, 8.6], target: [0.2, 3.35, 0], fov: 30 };
const MOM_P: V3 = [0, 1.8, 0];
const MomShot: React.FC<{ t: number; expr: LeoExpression; lower?: number; tilt?: number }> = ({ t, expr, lower = 0, tilt = 0 }) => {
  const ty = lerp(1.08, 0.75, lower);
  const hands: Hands = { left: [-0.44, ty, 0.6], right: [0.44, ty, 0.6], curl: 0.7, twist: 0 };
  return (
    <Canvas3D cam={CAM_MOM}>
      <FireplaceWall t={t} />
      <Person s={{ look: MOM, pos: MOM_P, rotY: 0, pose: "stand", expr, hands, headTilt: tilt }} />
      <Tablet position={add3(MOM_P, [0, ty + 0.02, 0.66])} rotation={[-0.08 + lower * 0.25, 0, 0]} />
    </Canvas3D>
  );
};

// ---------- 2D overlays ----------
const ROOM_BG = "#F1DDB8";
const PHOTO_BG = "radial-gradient(ellipse at 50% 40%, #6B3424 0%, #3B1A12 70%, #26100B 100%)";

const Flash: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const g = t - t0;
  if (g < 0 || g > 0.45) return null;
  return <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: Math.exp(-g * 9) }} />;
};

const Bokeh: React.FC = () => (
  <AbsoluteFill>
    {[
      [120, 300, 90, "#FFC870"],
      [930, 260, 120, "#FF7043"],
      [180, 1500, 140, "#AED581"],
      [960, 1460, 100, "#FFD54F"],
      [80, 900, 70, "#F06292"],
      [1010, 820, 80, "#4FC3F7"],
      [520, 1700, 110, "#FFC870"],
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
          opacity: 0.45,
        }}
      />
    ))}
  </AbsoluteFill>
);

// a frozen frame of the family, printed like a photo
const PHOTO_SCALE = 0.64;
const CROP_Y = 420; // canvas rows shown in the print: CROP_Y .. CROP_Y + 1350 (4:5)
// Leo's face in the CAM_PHOTO frame (canvas pixels), for the red marker circle on the prints
const LEO_IN_PHOTO: [number, number] = [905, 844];
const PhotoPrint: React.FC<{ t: number; t0: number; label: string; children: React.ReactNode; scale?: number; top?: number; rot?: number; anim?: boolean; ring?: boolean; boxW?: number }> = ({
  t,
  t0,
  label,
  children,
  scale = PHOTO_SCALE,
  top = 372,
  rot = -2.5,
  anim = true,
  ring = false,
  boxW = 1080,
}) => {
  const w = 1080 * scale;
  const ringG = clamp((t - t0 - 0.45) / 0.3);
  const h = 1350 * scale;
  const pad = 22;
  const bottom = label ? 78 : 40;
  const g = anim ? clamp((t - t0) / 0.32) : 1;
  const s = anim ? lerp(1.18, 1, backOut(g)) : 1;
  const r = anim ? lerp(5, rot, easeOut(g)) : rot;
  return (
    <div
      style={{
        position: "absolute",
        left: (boxW - w - pad * 2) / 2,
        top,
        width: w + pad * 2,
        height: h + pad + bottom,
        backgroundColor: "#FFFDF7",
        borderRadius: 10,
        boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
        rotate: `${r}deg`,
        scale: String(s),
      }}
    >
      <div style={{ position: "absolute", left: pad, top: pad, width: w, height: h, overflow: "hidden", backgroundColor: ROOM_BG }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `scale(${scale}) translateY(${-CROP_Y}px)` }}>
          {children}
        </div>
        {ring && ringG > 0 ? (
          <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
            <ellipse
              cx={LEO_IN_PHOTO[0] * scale}
              cy={(LEO_IN_PHOTO[1] - CROP_Y) * scale}
              rx={118 * scale * 1.25}
              ry={132 * scale * 1.25}
              fill="none"
              stroke="#E3262E"
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray={1000}
              strokeDashoffset={1000 * (1 - easeOut(ringG))}
              transform={`rotate(-12 ${LEO_IN_PHOTO[0] * scale} ${(LEO_IN_PHOTO[1] - CROP_Y) * scale})`}
            />
          </svg>
        ) : null}
      </div>
      <div
        style={{
          display: label ? "block" : "none",
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 14,
          textAlign: "center",
          fontFamily: pacifico.fontFamily,
          fontSize: 40,
          color: "#3B3B3B",
        }}
      >
        {label}
      </div>
    </div>
  );
};

const TakeTag: React.FC<{ t: number; t0: number; text: string }> = ({ t, t0, text }) => {
  const g = t - t0;
  if (g < 0.12) return null;
  const s = backOut(clamp((g - 0.12) / 0.22));
  return (
    <div style={{ position: "absolute", left: 78, top: 400, scale: String(s), transformOrigin: "0% 0%" }}>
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
          rotate: "-6deg",
          boxShadow: "0 8px 0 rgba(0,0,0,0.18)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// the countdown number Mom is calling
const Count: React.FC<{ t: number; t0: number; t1: number; n: string; x?: number; y?: number }> = ({ t, t0, t1, n, x = 230, y = 560 }) => {
  const g = t - t0;
  if (g < 0 || t >= t1) return null;
  const s = backOut(clamp(g / 0.2));
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s) }}>
      <div
        style={{
          width: 170,
          height: 170,
          borderRadius: "50%",
          backgroundColor: "#FFFFFF",
          border: "10px solid #E3262E",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 110,
          lineHeight: 1,
          color: "#111111",
          boxShadow: "0 12px 30px rgba(0,0,0,0.3)",
        }}
      >
        {n}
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

// falling snow for the Christmas card
const Snowfall: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    {Array.from({ length: 34 }).map((_, i) => {
      const r = (k: number) => {
        const x = Math.sin((i + k) * 127.1 + 311.7) * 43758.5453;
        return x - Math.floor(x);
      };
      const sp = 140 + r(1) * 160;
      const y = ((r(2) * 2100 + t * sp) % 2100) - 100;
      const x = r(3) * 1080 + Math.sin(t * 1.5 + i) * 20;
      const size = 8 + r(4) * 14;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", backgroundColor: "#FFFFFF", opacity: 0.85 }} />;
    })}
  </AbsoluteFill>
);

const XmasCard: React.FC<{ t: number; t0: number; children: React.ReactNode }> = ({ t, t0, children }) => {
  const g = clamp((t - t0) / 0.45);
  const s = lerp(0.55, 1, backOut(g));
  const r = lerp(-10, 0, easeOut(g));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1E4D3A 0%, #143528 100%)" }}>
      <Snowfall t={t} />
      <div
        style={{
          position: "absolute",
          left: 75,
          top: 380,
          width: 930,
          height: 940,
          backgroundColor: "#B71C2B",
          borderRadius: 28,
          border: "12px solid #F6C343",
          boxShadow: "0 30px 70px rgba(0,0,0,0.5)",
          scale: String(s),
          rotate: `${r}deg`,
        }}
      >
        <div style={{ position: "absolute", top: 18, left: 0, right: 0, textAlign: "center", fontFamily: pacifico.fontFamily, fontSize: 84, color: "#FFFFFF", lineHeight: 1.2 }}>
          Merry Christmas!
        </div>
        <div style={{ position: "absolute", top: 150, left: 0, right: 0, height: 650 }}>{children}</div>
        <div style={{ position: "absolute", bottom: 22, left: 0, right: 0, textAlign: "center", fontFamily: pacifico.fontFamily, fontSize: 46, color: "#FFE9A8" }}>
          love, the whole family
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Episode07: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <EpisodeAt t={frame / fps} />;
};

export const EpisodeAt: React.FC<{ t: number }> = ({ t }) => {
  let scene: React.ReactNode = null;
  let bg = ROOM_BG;
  const overlays: React.ReactNode[] = [];

  if (inScene(t, SCENES.cold) || inScene(t, SCENES.loop)) {
    // posing for the photo; the countdown; the brain glowing red above Leo
    const loop = inScene(t, SCENES.loop);
    const t0 = loop ? SCENES.loop[0] : 0;
    const push = easeInOut(seg(t, t0 + 0.2, t0 + 3.3));
    const cam: Cam = { pos: lerp3(CAM_PHOTO.pos, CAM_MED.pos, push), target: lerp3(CAM_PHOTO.target, CAM_MED.target, push), fov: 30 };
    const blink = !loop && t >= T.flash1 - 0.08;
    const fam = withF(base(), { leo: { expr: blink ? "blink" : "frozen", headTilt: 0.03 } });
    const talking = loop ? t >= 32.05 : t >= 0.3;
    scene = (
      <GroupShot
        t={t}
        cam={cam}
        fam={fam}
        brain={{
          pos: BRAIN_P,
          expr: talking ? "alarm" : "calm",
          alarm: talking ? 0.85 : 0.2,
          shake: talking ? 1 : 0,
          look: [0.3, -0.2, 0],
          arms: talking ? ALARM_ARMS(t) : undefined,
        }}
      />
    );
    if (talking) overlays.push(<RedPulse key="rp" o={0.18 + 0.14 * Math.sin(t * Math.PI * 4)} />);
    if (!loop) {
      overlays.push(<Count key="c1" t={t} t0={T.count1} t1={T.count2} n="1" />);
      overlays.push(<Count key="c2" t={t} t0={T.count2} t1={9} n="2" />);
    } else {
      overlays.push(<Count key="cl" t={t} t0={T.countLoop} t1={99} n="1" />);
    }
  } else if (inScene(t, SCENES.photo1) || inScene(t, SCENES.photo2) || inScene(t, SCENES.photo3) || inScene(t, SCENES.photo4)) {
    const k = inScene(t, SCENES.photo1) ? 1 : inScene(t, SCENES.photo2) ? 2 : inScene(t, SCENES.photo3) ? 3 : 4;
    const t0 = [0, SCENES.photo1[0], SCENES.photo2[0], SCENES.photo3[0], SCENES.photo4[0]][k];
    const fam = [TAKE1, TAKE1, TAKE2, TAKE3, TAKE4][k]();
    const tf = [0, T.flash1, T.flash2, T.flash3, T.flash4][k];
    bg = PHOTO_BG;
    scene = (
      <AbsoluteFill>
        <Bokeh />
        <PhotoPrint t={t} t0={t0} label="" ring={k < 4}>
          <GroupShot t={tf} cam={CAM_PHOTO} fam={fam} brain={null} />
        </PhotoPrint>
      </AbsoluteFill>
    );
    overlays.push(<TakeTag key="tt" t={t} t0={t0} text={`TAKE ${k}`} />);
    if (k === 2 && t >= 9.95) overlays.push(<Pop key="only" t={t} t0={9.98} x={830} y={470} text="ONLY HIM 🙋" size={50} rot={5} />);
    if (k === 3 && t >= 15.2) overlays.push(<Pop key="norm" t={t} t0={15.25} x={800} y={470} text="NOBODY ELSE 😐" size={48} rot={5} />);
  } else if (inScene(t, SCENES.mom1) || inScene(t, SCENES.mom2) || inScene(t, SCENES.mom3)) {
    const m3 = inScene(t, SCENES.mom3);
    const t0 = inScene(t, SCENES.mom1) ? SCENES.mom1[0] : inScene(t, SCENES.mom2) ? SCENES.mom2[0] : SCENES.mom3[0];
    // mom3: she lowers the tablet to explain, calm as anything
    const lower = m3 ? easeInOut(seg(t, t0 + 0.05, t0 + 0.4)) : 0.25 * easeInOut(seg(t, t0, t0 + 0.3)) * (1 - easeInOut(seg(t, t0 + 1.0, t0 + 1.3)));
    bg = ROOM_BG;
    scene = <MomShot t={t} expr={m3 ? (t > 24.75 ? "calm" : "deadpan") : "calm"} lower={lower} tilt={m3 ? 0.04 : 0} />;
    if (m3 && t >= 24.6) overlays.push(<Pop key="two" t={t} t0={24.65} x={540} y={560} text="2️⃣" size={120} bg="transparent" rot={0} />);
  } else if (inScene(t, SCENES.close2) || inScene(t, SCENES.close3) || inScene(t, SCENES.nobody)) {
    const nob = inScene(t, SCENES.nobody);
    const c3 = inScene(t, SCENES.close3);
    const fam = withF(base(), {
      leo: { expr: nob ? "awkward_smile" : c3 ? "panic" : "frozen", headTurn: nob ? -0.2 : 0, blush: nob ? 0.3 : 0 },
      sis: nob ? { expr: "frozen", headTurn: 0.5 } : {},
    });
    scene = (
      <GroupShot
        t={t}
        cam={CAM_LEO}
        fam={fam}
        brain={{
          pos: BRAIN_P,
          expr: nob ? "smug" : "alarm",
          alarm: nob ? 0.3 : 0.8,
          shake: nob ? 0.3 : 1,
          look: [0.3, -0.25, 0],
          armsUp: nob,
          arms: nob ? undefined : c3 ? ALARM_ARMS(t) : POINT_ARMS(t),
        }}
      />
    );
    if (!nob) overlays.push(<RedPulse key="rp" o={0.16 + 0.1 * Math.sin(t * Math.PI * 4)} />);
  } else if (inScene(t, SCENES.take2) || inScene(t, SCENES.take3)) {
    const two = inScene(t, SCENES.take2);
    const sOn = easeOut(seg(t, T.silly, T.silly + 0.18));
    const granTurn = easeInOut(seg(t, 8.6, 8.9));
    const fam = two
      ? withF(base(), {
          leo: { expr: t >= T.cheese ? "shout" : "frozen", headTilt: t >= T.cheese ? -0.14 : 0 },
          gran: { expr: granTurn > 0.5 ? "frozen" : "calm", headTurn: 0.6 * granTurn, headTilt: -0.05 * granTurn },
        })
      : withF(base(), {
          leo: {
            expr: sOn > 0.5 ? "silly" : "panic",
            hands: { left: lerp3(SIDES.left, JAZZ.left, sOn), right: lerp3(SIDES.right, JAZZ.right, sOn), curl: lerp(0.45, 0, sOn), twist: lerp(-Math.PI / 2, 0, sOn) },
            headTurn: 0.2 * sOn,
            headTilt: 0.06 * sOn,
          },
        });
    scene = <GroupShot t={t} cam={CAM_PHOTO} fam={fam} brain={{ pos: BRAIN_P, expr: "alarm", alarm: 0.5, shake: 0.6, look: [0.3, -0.2, 0] }} />;
  } else if (inScene(t, SCENES.dad)) {
    const fam = withF(base(), { dad: { expr: "deadpan", headTurn: 0.25 }, gran: { expr: "calm" } });
    scene = <GroupShot t={t} cam={CAM_DAD} fam={fam} brain={null} />;
  } else if (inScene(t, SCENES.ask) || inScene(t, SCENES.argue) || inScene(t, SCENES.two)) {
    const ask = inScene(t, SCENES.ask);
    const argue = inScene(t, SCENES.argue);
    const two = inScene(t, SCENES.two);
    const handUp = easeOut(seg(t, T.hand, T.hand + 0.25));
    const whip = ask ? easeOut(seg(t, T.whip, T.whip + 0.18)) : two ? 1 - easeOut(seg(t, SCENES.two[0], SCENES.two[0] + 0.12)) : 1;
    const shout = (a: number, b: number) => t >= a && t < b;
    const dadTalk = shout(19.85, 20.6);
    const sisTalk = shout(20.4, 21.55);
    const granTalk = shout(21.4, 22.5);
    const wag = Math.sin(t * 22) * 0.12;
    let fam: Family;
    if (two) {
      fam = TAKE4();
    } else {
      fam = withF(base(), {
        leo: {
          expr: ask ? (t < 19.75 ? "awkward_smile" : "frozen") : "frozen",
          hands: { left: lerp3(SIDES.left, [-0.78, 2.02, 0.28], handUp), right: SIDES.right, curl: lerp(0.45, 0.0, handUp), twist: lerp(-Math.PI / 2, 0, handUp) },
          blush: ask ? 0.3 : 0,
        },
        dad: {
          expr: argue ? (dadTalk ? "shout" : "frozen") : whip > 0.5 ? "frozen" : "calm",
          headTurn: argue ? (sisTalk || granTalk ? -0.35 : 0.5) : 0.55 * whip,
          hands: argue && t >= 19.85 ? { left: [-0.35, 2.05, 0.3], right: SIDES.right, curl: 0.0, twist: 0 } : SIDES,
        },
        sis: {
          expr: argue ? (sisTalk ? "shout" : "frozen") : whip > 0.5 ? "frozen" : "calm",
          headTurn: argue ? (sisTalk ? 0.9 : dadTalk ? 1.0 : -0.6) : 0.9 * whip,
          headTilt: -0.22 * whip,
          hands: argue && sisTalk ? { left: [-0.5, 1.05, 0.6], right: [0.5, 1.05, 0.6], curl: 0.1 } : LAP,
        },
        gran: {
          expr: argue ? (granTalk ? "shout" : "frozen") : whip > 0.5 ? "frozen" : "calm",
          headTurn: argue ? (granTalk ? -0.2 : 0.5) : 0.9 * whip,
          headTilt: -0.22 * whip,
          hands: argue && t >= 21.3 ? { left: LAP.left, right: [0.3 + wag, 1.35, 0.6], curl: 0.0, twist: 0 } : LAP,
        },
      });
    }
    scene = (
      <GroupShot
        t={t}
        cam={argue ? CAM_ARGUE : CAM_PHOTO}
        fam={fam}
        shake={argue ? 0.5 : two ? 1 : 0}
        brain={{
          pos: BRAIN_P,
          expr: two ? "alarm" : argue ? "alarm" : "calm",
          alarm: two ? 0.9 : argue ? 0.5 : 0.15,
          shake: two ? 1 : argue ? 0.6 : 0,
          look: argue ? [Math.sin(t * 3) * 0.6, -0.2, 0] : [0.3, -0.2, 0],
          arms: two || argue ? ALARM_ARMS(t) : undefined,
        }}
      />
    );
    if (argue) {
      overlays.push(<Pop key="a1" t={t} t0={19.88} x={250} y={560} text="ON 3!" size={64} rot={-6} />);
      overlays.push(<Pop key="a2" t={t} t0={20.45} x={800} y={1170} text="AFTER 3!" size={64} rot={5} />);
      overlays.push(<Pop key="a3" t={t} t0={21.45} x={290} y={1170} text="ON CHEESE!" size={60} rot={-4} />);
    }
    if (two) overlays.push(<Pop key="tw" t={t} t0={25.3} x={540} y={555} text="TWO?!" size={110} bg="#E3262E" color="#FFFFFF" rot={-3} wobble={2} />);
  } else if (inScene(t, SCENES.card)) {
    bg = "#143528";
    scene = (
      <XmasCard t={t} t0={SCENES.card[0]}>
        <PhotoPrint t={t} t0={SCENES.card[0]} label="" scale={0.44} top={0} rot={2} anim={false} boxW={906}>
          <GroupShot t={T.flash4} cam={CAM_PHOTO} fam={TAKE4()} brain={null} />
        </PhotoPrint>
      </XmasCard>
    );
  }

  // the flash: on two, every time
  for (const tf of [T.flash1, T.flash2, T.flash3, T.flash4]) overlays.push(<Flash key={`f${tf}`} t={t} t0={tf} />);

  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill>{scene}</AbsoluteFill>
      {overlays}
      <TitleCard text="Mom said “on three.”" top={265} size={62} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Reel cover: the family posing, Leo frozen, the brain red; title in the 3:4 grid-safe centre.
export const Cover07: React.FC = () => (
  <AbsoluteFill style={{ background: ROOM_BG }}>
    <AbsoluteFill>
      <GroupShot
        t={1.2}
        cam={{ pos: [1.35, 3.6, 13.6], target: [1.35, 3.35, 0], fov: 30 }}
        fam={withF(base(), { leo: { expr: "panic", hands: CHEEKS, headTilt: -0.05 } })}
        brain={{ pos: BRAIN_P, expr: "alarm", alarm: 0.85, look: [0.3, -0.2, 0], arms: ALARM_ARMS(1.2) }}
      />
    </AbsoluteFill>
    <RedPulse o={0.22} />
    <Count t={1} t0={0} t1={9} n="2" x={250} y={560} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1190, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 36,
          padding: "22px 50px 28px",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 92,
          lineHeight: 1.06,
          color: "#111111",
          textAlign: "center",
          boxShadow: "0 14px 36px rgba(0,0,0,0.25)",
        }}
      >
        ON three...
        <br />
        <span style={{ color: "#E3262E" }}>or AFTER three?!</span>
      </div>
    </div>
  </AbsoluteFill>
);
