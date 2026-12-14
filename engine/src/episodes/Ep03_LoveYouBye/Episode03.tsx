import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Leo, LeoLook, handFrame } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { CameraRig } from "../../components/scenes/CameraRig";
import { Lights } from "../../dev/LookSetup";
import { DeskSet, BossSet, PizzaSet, CallCenterSet, KitchenSet, DoorSet, PhoneProp, EarPhone, PizzaBox, Dough } from "../../components/scenes/CallSets";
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
const inScene = (t: number, s: readonly [number, number]) => t >= s[0] && t < s[1];

// ---------- cast (side characters reuse Leo's rig with their own look) ----------
const BOSS: Partial<LeoLook> = {
  skin: "#E8B48C",
  hair: "#A7ADB5",
  hairStyle: "bald",
  outfit: "shirt",
  top: "#FFFFFF",
  topShade: "#DDE3EA",
  tie: "#2C3E66",
  glasses: "#1A202C",
  pants: "#2D3748",
};
const PIZZA_DOUGH: Partial<LeoLook> = {
  skin: "#C98B5E",
  hair: "#1F1A17",
  outfit: "shirt",
  top: "#FFFFFF",
  topShade: "#E2E8F0",
  apron: "#E3262E",
  pants: "#2D3748",
};
const PIZZA: Partial<LeoLook> = {
  skin: "#C98B5E",
  hair: "#1F1A17",
  outfit: "shirt",
  top: "#FFFFFF",
  topShade: "#E2E8F0",
  cap: "#E3262E",
  apron: "#E3262E",
  pants: "#2D3748",
};
const SCAM: Partial<LeoLook> = {
  skin: "#F0C8A0",
  hair: "#2A2A2A",
  hairStyle: "slick",
  outfit: "shirt",
  top: "#7E57C2",
  topShade: "#6A46B0",
  headset: true,
  pants: "#2D3748",
};
const MOM: Partial<LeoLook> = {
  skin: "#EDBE95",
  hair: "#B9B9C3",
  hairStyle: "bun",
  outfit: "shirt",
  top: "#B39DDB",
  topShade: "#9F87D0",
  glasses: "#8B4513",
  pants: "#4A5568",
};

type Cam = { pos: V3; target: V3; fov: number };

// ---------- a seated (or standing) person with an optional phone ----------
type PersonState = {
  look?: Partial<LeoLook>;
  pos?: V3; // hips
  rotY?: number;
  pose?: "sit" | "stand";
  expr: LeoExpression;
  phone?: "ear" | "hand" | "none";
  phoneSide?: -1 | 1;
  phoneHand?: V3; // phone hand target when phone = "hand"
  other?: V3; // the free hand
  hands?: { left: V3; right: V3; curl?: number }; // full override
  headTurn?: number;
  headTilt?: number;
  blush?: number;
  tears?: number;
  headChildren?: React.ReactNode;
  children?: React.ReactNode; // props in body space
};

const EAR_HAND = (side: -1 | 1): V3 => [side * 0.6, 1.74, 0.2];
const DESK_HAND = (side: -1 | 1): V3 => [side * 0.45, 0.68, 0.85];

const Person: React.FC<{ s: PersonState }> = ({ s }) => {
  const side = s.phoneSide ?? -1;
  const phone = s.phone ?? "none";
  let left: V3;
  let right: V3;
  let curl = 0.7;
  if (s.hands) {
    left = s.hands.left;
    right = s.hands.right;
    curl = s.hands.curl ?? 0.6;
  } else {
    const ph: V3 = phone === "ear" ? EAR_HAND(side) : phone === "hand" ? s.phoneHand ?? [-0.35, 1.35, 0.8] : DESK_HAND(side);
    const oth: V3 = s.other ?? DESK_HAND((-side) as -1 | 1);
    left = side === -1 ? ph : oth;
    right = side === -1 ? oth : ph;
  }
  const held = phone === "hand" ? handFrame(side, side === -1 ? left : right) : null;
  return (
    <group position={s.pos ?? [0, 1.0, 0]} rotation={[0, s.rotY ?? 0, 0]}>
      <Leo
        look={s.look}
        pose={s.pose ?? "sit"}
        holdingPhone={false}
        expression={s.expr}
        headTurn={s.headTurn ?? 0}
        headTilt={s.headTilt ?? 0}
        handTargets={{ left, right, curl }}
        blush={s.blush ?? 0}
        tears={s.tears ?? 0}
        headChildren={
          <>
            {phone === "ear" ? <EarPhone side={side} /> : null}
            {s.headChildren}
          </>
        }
      />
      {held ? (
        <group position={[held.palm[0], held.palm[1] + 0.1, held.palm[2] + 0.04]} rotation={[0.45, Math.PI, 0]}>
          <PhoneProp glow={0.7} />
        </group>
      ) : null}
      {s.children}
    </group>
  );
};

type BrainState = {
  pos: V3;
  expr: BrainExpression;
  alarm?: number;
  look?: V3;
  arms?: { left: V3; right: V3 };
  armsUp?: boolean;
  scale?: number;
  shake?: number;
};

const BrainAt: React.FC<{ b: BrainState; t: number }> = ({ b, t }) => (
  <Brain
    position={[b.pos[0] + Math.sin(t * 63) * 0.03 * (b.shake ?? 0), b.pos[1] + Math.sin(t * 51) * 0.02 * (b.shake ?? 0), b.pos[2]]}
    expression={b.expr}
    alarm={b.alarm ?? 0}
    look={b.look ?? [-0.5, -0.3, 0]}
    arms={b.arms}
    armsUp={b.armsUp}
    hover={!b.shake}
    scale={b.scale ?? 1.25}
  />
);

// ---------- canvases ----------
const Canvas3D: React.FC<{ w: number; h: number; cam: Cam; children: React.ReactNode }> = ({ w, h, cam, children }) => (
  <ThreeCanvas width={w} height={h} camera={{ position: [0, 3, 12], fov: 30, near: 0.1, far: 200 }} gl={{ antialias: true, alpha: true }} flat shadows>
    <Lights />
    <CameraRig position={cam.pos} target={cam.target} fov={cam.fov} />
    {children}
  </ThreeCanvas>
);

const W = 1080;
const H = 1920;
const PW = 620;
// divider runs from (610, 0) to (470, 1920)
const Panel: React.FC<{ side: "L" | "R"; cam: Cam; slide?: number; children: React.ReactNode }> = ({ side, cam, slide = 1, children }) => {
  const left = side === "L" ? 0 : 460;
  const clip = side === "L" ? "polygon(0px 0px, 610px 0px, 470px 1920px, 0px 1920px)" : "polygon(150px 0px, 620px 0px, 620px 1920px, 10px 1920px)";
  const dx = side === "R" ? (1 - easeOut(slide)) * 640 : (1 - easeOut(slide)) * -640;
  return (
    <div style={{ position: "absolute", left, top: 0, width: PW, height: H, clipPath: clip, translate: `${dx}px 0px`, overflow: "hidden" }}>
      <Canvas3D w={PW} h={H} cam={cam}>
        {children}
      </Canvas3D>
    </div>
  );
};

const Divider: React.FC<{ slide?: number }> = ({ slide = 1 }) => (
  <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: clamp(slide * 3) }}>
    <polygon points="601,0 619,0 479,1920 461,1920" fill="#FFFFFF" />
  </svg>
);

// ---------- 2D overlays ----------
const CallPill: React.FC<{ cx: number; y: number; label: string; sub?: string; ended?: boolean; appear?: number }> = ({ cx, y, label, sub, ended = false, appear = 1 }) => {
  if (appear <= 0) return null;
  return (
    <div style={{ position: "absolute", left: cx, top: y, translate: "-50% 0", scale: String(backOut(clamp(appear))), transformOrigin: "50% 0%" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          backgroundColor: ended ? "#E3262E" : "rgba(17,17,17,0.86)",
          color: "#FFFFFF",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          fontSize: 46,
          lineHeight: 1,
          padding: "14px 28px 16px",
          borderRadius: 40,
          boxShadow: "0 8px 0 rgba(0,0,0,0.18)",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ fontSize: 40 }}>{ended ? "✕" : "📞"}</span>
        <span>{ended ? "CALL ENDED" : label}</span>
        {sub && !ended ? <span style={{ opacity: 0.7, fontSize: 38 }}>{sub}</span> : null}
      </div>
    </div>
  );
};

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r < 10 ? "0" : ""}${r}`;
};

// Incoming-call banner under the title card (keeps faces clear).
const IncomingCall: React.FC<{ t: number; t0: number; tAnswer: number; name: string; emoji: string; color: string }> = ({ t, t0, tAnswer, name, emoji, color }) => {
  const inP = easeOut(seg(t, t0, t0 + 0.2));
  const outP = easeInOut(seg(t, tAnswer + 0.1, tAnswer + 0.3));
  if (inP <= 0 || outP >= 1) return null;
  const ringing = t < tAnswer;
  const buzz = ringing ? Math.sin(t * 70) * 1.4 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 540,
        top: 395,
        translate: `-50% ${(1 - inP) * -60 + outP * -120}px`,
        rotate: `${buzz}deg`,
        opacity: inP * (1 - outP),
        width: 900,
        height: 150,
        borderRadius: 75,
        backgroundColor: "rgba(20,22,30,0.92)",
        boxShadow: "0 16px 40px rgba(0,0,0,0.3)",
        display: "flex",
        alignItems: "center",
        padding: "0 22px",
        gap: 22,
        color: "#FFFFFF",
        fontFamily: oswald.fontFamily,
        boxSizing: "border-box",
      }}
    >
      <div style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, flexShrink: 0 }}>{emoji}</div>
      <div style={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 72, lineHeight: 1.0 }}>{name}</div>
        <div style={{ fontSize: 32, opacity: 0.7 }}>incoming call...</div>
      </div>
      <div style={{ width: 104, height: 104, borderRadius: 52, backgroundColor: "#E53E3E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, rotate: "135deg", flexShrink: 0 }}>📞</div>
      <div
        style={{
          width: 104,
          height: 104,
          borderRadius: 52,
          backgroundColor: "#38A169",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 50,
          flexShrink: 0,
          scale: String(ringing ? 1 + 0.1 * Math.max(0, Math.sin(t * 9)) : 1.15),
          boxShadow: ringing ? "none" : "0 0 0 14px rgba(56,161,105,0.4)",
        }}
      >
        📞
      </div>
    </div>
  );
};

const LIST = ["pizza guy", "scammers", "the dentist", "my landlord", "the mailman", "a pigeon?", "EVERYONE"];
const ListScroll: React.FC<{ t: number }> = ({ t }) => {
  const p = easeOut(seg(t, T.scroll[0], T.scroll[1]));
  if (p <= 0) return null;
  const full = 600;
  const h = 70 + full * p;
  return (
    <div style={{ position: "absolute", left: 640, top: 760, width: 330, rotate: "4deg", transformOrigin: "50% 0%" }}>
      <div style={{ height: 34, borderRadius: 17, backgroundColor: "#E8D9B5", boxShadow: "0 6px 0 rgba(0,0,0,0.15)" }} />
      <div style={{ height: h, marginTop: -10, marginLeft: 14, marginRight: 14, backgroundColor: "#FFF8E7", overflow: "hidden", boxShadow: "0 10px 20px rgba(0,0,0,0.2)", padding: "24px 26px 0" }}>
        <div style={{ fontFamily: oswald.fontFamily, fontWeight: 600, fontSize: 46, color: "#E3262E", lineHeight: 1.1, marginBottom: 10 }}>SAY IT TO:</div>
        {LIST.map((l, i) => (
          <div
            key={l}
            style={{
              fontFamily: oswald.fontFamily,
              fontWeight: 600,
              fontSize: i === LIST.length - 1 ? 52 : 40,
              color: i === LIST.length - 1 ? "#E3262E" : "#222222",
              lineHeight: 1.22,
              opacity: t > T.scroll[0] + 0.12 + i * 0.1 ? 1 : 0,
            }}
          >
            {i === LIST.length - 1 ? "♥ " : "• "}
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

const HeartPop: React.FC<{ t: number; t0: number; x: number; y: number }> = ({ t, t0, x, y }) => {
  const g = t - t0;
  if (g < 0) return null;
  return (
    <>
      {[0, 1, 2].map((k) => {
        const gg = g - k * 0.22;
        if (gg < 0) return null;
        const s = backOut(clamp(gg / 0.25));
        return (
          <div key={k} style={{ position: "absolute", left: x + (k - 1) * 90, top: y - gg * 120 - (k % 2) * 40, translate: "-50% -50%", fontSize: 76, scale: String(s), opacity: clamp(1.6 - gg) }}>
            💗
          </div>
        );
      })}
    </>
  );
};

// pizza dough flopped over the head, hanging lower on one side
const DrapedDough: React.FC = () => (
  <group position={[0.02, 0.42, 0.0]} rotation={[0.05, 0, 0.38]}>
    <Dough droop={0.8} scale={1.45} />
  </group>
);

// ---------- cameras ----------
const CAM_DESK: Cam = { pos: [0.55, 3.3, 9.5], target: [0.55, 2.6, 0], fov: 30 };
const CAM_COLD: Cam = { pos: [0.55, 3.3, 8.6], target: [0.55, 2.75, 0], fov: 30 };
const CAM_CLOSE: Cam = { pos: [0.6, 3.25, 7.0], target: [0.6, 2.95, 0], fov: 30 };
const CAM_PL: Cam = { pos: [0.14, 3.0, 11.5], target: [0.14, 2.48, 0], fov: 30 };
const CAM_PR: Cam = { pos: [-0.08, 3.0, 11.5], target: [-0.08, 2.48, 0], fov: 30 };
const CAM_DOOR: Cam = { pos: [0.15, 3.7, 14.5], target: [0.15, 3.15, -0.3], fov: 30 };

const BRAIN_DESK: V3 = [1.25, 3.6, 0.5];
const BRAIN_PANEL: V3 = [0.5, 3.92, 0.4];

const HAND_LOOK: V3 = [-0.48, 1.32, 0.85]; // phone held in front, looking at it

// ---------- composition ----------
export const Episode03: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return <EpisodeAt t={t} />;
};

const panicBrain = (t: number): BrainState => ({
  pos: [0.92, 3.62, 0.6],
  scale: 1.3,
  expr: "alarm",
  alarm: 0.6,
  shake: 1,
  look: [-0.6, -0.5, 0],
  arms: { left: [-0.34, 0.42 + Math.sin(t * 30) * 0.04, 0.3], right: [0.34, 0.42 + Math.sin(t * 30 + 1) * 0.04, 0.3] },
});

const ColdShot: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Canvas3D w={W} h={H} cam={CAM_COLD}>
      <DeskSet />
      <Person s={{ expr: "frozen", phone: "hand", phoneHand: HAND_LOOK, headTilt: 0.12, headTurn: -0.3, other: DESK_HAND(1) }} />
      <BrainAt t={t} b={panicBrain(t)} />
    </Canvas3D>
  </AbsoluteFill>
);

export const EpisodeAt: React.FC<{ t: number }> = ({ t }) => {
  let scene: React.ReactNode = null;
  const overlays: React.ReactNode[] = [];

  if (inScene(t, SCENES.cold)) {
    scene = <ColdShot t={t} />;
  } else if (inScene(t, SCENES.call)) {
    const slide = seg(t, SCENES.call[0], SCENES.call[0] + 0.3);
    const slip = t > 4.95;
    const hung = t > T.hangUp;
    scene = (
      <AbsoluteFill>
        <Panel side="L" cam={CAM_PL} slide={slide}>
          <DeskSet />
          <Person s={{ expr: hung ? "frozen" : t > 4.5 ? "calm" : "calm", phone: hung ? "hand" : "ear", phoneHand: lerp3(EAR_HAND(-1), HAND_LOOK, easeOut(seg(t, T.hangUp, T.hangUp + 0.2))), headTurn: 0.05 }} />
          <BrainAt t={t} b={{ pos: BRAIN_PANEL, expr: hung ? "alarm" : "calm", alarm: hung ? 0.3 : 0, scale: 0.85, look: [-0.6, -0.4, 0], armsUp: hung }} />
        </Panel>
        <Panel side="R" cam={CAM_PR} slide={slide}>
          <BossSet />
          <Person s={{ look: BOSS, expr: slip ? "frozen" : "calm", phone: "ear", phoneSide: 1, headTurn: -0.05, headTilt: slip ? -0.05 : 0 }} />
        </Panel>
        <Divider slide={slide} />
      </AbsoluteFill>
    );
    overlays.push(<CallPill key="pill" cx={800} y={420} label="BOSS" sub={fmt(252 + t)} ended={hung} appear={seg(t, SCENES.call[0] + 0.2, SCENES.call[0] + 0.45)} />);
  } else if (inScene(t, SCENES.backpedal)) {
    const up = easeOut(seg(t, T.callBack[0], T.callBack[1]));
    const yank = easeOut(seg(t, T.yank[0], T.yank[1]));
    const hand = lerp3(lerp3(HAND_LOOK, [-0.58, 1.72, 0.35], up), [-0.88, 1.2, 0.95], yank);
    const push = easeInOut(seg(t, SCENES.backpedal[0], SCENES.backpedal[1]));
    const cam: Cam = { pos: [0.35, 3.3, lerp(9.8, 8.8, push)], target: [0.35, 2.6, 0], fov: 30 };
    const flail = Math.sin(t * 22);
    scene = (
      <AbsoluteFill>
        <Canvas3D w={W} h={H} cam={cam}>
          <DeskSet />
          <Person s={{ expr: yank > 0.2 ? "panic" : "frozen", phone: "hand", phoneHand: hand, headTurn: lerp(-0.12, 0.45, yank), headTilt: lerp(0.18, -0.08, Math.max(up, yank)), other: DESK_HAND(1) }} />
          <BrainAt
            t={t}
            b={{
              pos: BRAIN_DESK,
              expr: "alarm",
              alarm: 0.45,
              look: [-0.7, -0.4, 0],
              arms: { left: [-0.72, 0.2 + flail * 0.25, 0.25], right: [0.72, 0.2 - flail * 0.25, 0.25] },
            }}
          />
        </Canvas3D>
      </AbsoluteFill>
    );
  } else if (inScene(t, SCENES.plan)) {
    const nod = t > 10.2 ? Math.max(0, Math.sin((t - 10.2) * 12)) * 0.1 * (1 - seg(t, 10.9, 11.2)) : 0;
    const raise = easeOut(seg(t, 9.25, 9.5));
    scene = (
      <AbsoluteFill>
        <Canvas3D w={W} h={H} cam={{ pos: [0.75, 3.35, 9.0], target: [0.7, 2.7, 0], fov: 30 }}>
          <DeskSet />
          <Person s={{ expr: t > 10.2 ? "calm" : "awkward_smile", phone: "hand", phoneHand: [-0.42, 0.8, 0.9], headTurn: 0.35, headTilt: nod - 0.05, other: DESK_HAND(1) }} />
          <BrainAt
            t={t}
            b={{
              pos: BRAIN_DESK,
              expr: "smug",
              look: [-0.4, -0.2, 0],
              arms: { left: lerp3([-0.72, -0.36, 0.2], [-0.45, 0.62, 0.3], raise), right: [0.55, -0.15, 0.45] },
            }}
          />
        </Canvas3D>
      </AbsoluteFill>
    );
    overlays.push(<ListScroll key="list" t={t} />);
  } else if (inScene(t, SCENES.pizza)) {
    const slide = seg(t, SCENES.pizza[0], SCENES.pizza[0] + 0.3);
    const said = t > 14.0;
    // dough spinning on his raised hand, then it flies up and lands on his head
    const fall = seg(t, T.doughFall[0], T.doughFall[1]);
    const spinHand: V3 = [0.62, 1.92, 0.42];
    const doughSpin: V3 = [0.7, 1.0 + 2.2, 0.5];
    const onHead = fall >= 1;
    const arc = Math.sin(Math.PI * fall) * 0.7;
    const doughPos = lerp3(doughSpin, [0.02, 1.0 + 1.93 + 0.4, 0.05], easeInOut(fall));
    doughPos[1] += arc;
    scene = (
      <AbsoluteFill>
        <Panel side="L" cam={CAM_PL} slide={slide}>
          <DeskSet />
          <Person s={{ expr: said ? "awkward_smile" : "calm", phone: "ear", headTurn: 0.05 }} />
          <BrainAt t={t} b={{ pos: BRAIN_PANEL, expr: "smug", scale: 0.85, look: [-0.6, -0.4, 0], arms: said ? { left: [-0.4, 0.55, 0.3], right: [0.72, -0.36, 0.2] } : undefined }} />
        </Panel>
        <Panel side="R" cam={CAM_PR} slide={slide}>
          <PizzaSet />
          <Person
            s={{
              look: onHead ? PIZZA_DOUGH : PIZZA,
              expr: said ? "frozen" : "calm",
              phone: "ear",
              phoneSide: -1,
              other: said ? lerp3(spinHand, [0.6, 1.1, 0.7], fall) : spinHand,
              headTurn: 0.05,
              headChildren: onHead ? <DrapedDough /> : null,
            }}
          />
          {!onHead ? (
            <group position={doughPos} rotation={[lerp(0.75, 0.2, fall), 0, lerp(0, 0.3, fall)]}>
              <group rotation={[0, t * 9, 0]}>
                <Dough droop={fall * 0.6} scale={lerp(0.62, 1.4, fall)} />
              </group>
            </group>
          ) : null}
        </Panel>
        <Divider slide={slide} />
      </AbsoluteFill>
    );
  } else if (inScene(t, SCENES.scam)) {
    const slide = seg(t, SCENES.scam[0], SCENES.scam[0] + 0.3);
    const frozen = t > T.scamFreeze;
    const crying = t > T.tears;
    const hungUp = t > 18.95;
    const type = Math.sin(t * 26) * 0.04;
    scene = (
      <AbsoluteFill>
        <Panel side="L" cam={CAM_PL} slide={slide}>
          <DeskSet />
          <Person s={{ expr: "calm", phone: hungUp ? "hand" : "ear", phoneHand: lerp3(EAR_HAND(-1), [-0.42, 0.8, 0.9], easeOut(seg(t, 18.95, 19.25))), headTurn: 0.05 }} />
          <BrainAt t={t} b={{ pos: BRAIN_PANEL, expr: "smug", scale: 0.85, look: [-0.6, -0.4, 0] }} />
        </Panel>
        <Panel side="R" cam={CAM_PR} slide={slide}>
          <CallCenterSet />
          <Person
            s={{
              look: SCAM,
              expr: crying ? "sad" : frozen ? "frozen" : "calm",
              hands: crying
                ? { left: [0.1, 0.92, 0.48], right: [0.45, 0.68, 0.85], curl: 0.5 }
                : { left: [-0.4, 0.7 + (frozen ? 0 : type), 0.85], right: [0.4, 0.7 - (frozen ? 0 : type), 0.85], curl: 0.9 },
              headTilt: crying ? 0.12 : 0,
              tears: crying ? (t - T.tears) * 0.9 : 0,
            }}
          />
        </Panel>
        <Divider slide={slide} />
      </AbsoluteFill>
    );
    overlays.push(<CallPill key="pill" cx={800} y={420} label="UNKNOWN" appear={seg(t, SCENES.scam[0] + 0.2, SCENES.scam[0] + 0.45)} ended={hungUp} />);
  } else if (inScene(t, SCENES.door)) {
    const give = easeInOut(seg(t, T.handoff[0], T.handoff[1]));
    const leoPos: V3 = [-1.2, 1.8, 0.2];
    const guyPos: V3 = [1.5, 1.8, -0.75];
    const leoRot = 0.7;
    const guyRot = -0.7;
    // pizza box in world space, moving from his hands to Leo's
    const boxGuy: V3 = [guyPos[0] - 0.55, 2.65, guyPos[2] + 0.6];
    const boxLeo: V3 = [leoPos[0] + 0.6, 2.62, leoPos[2] + 0.55];
    const box = lerp3(boxGuy, boxLeo, give);
    // hands on the box sides (body space): convert approx by using local offsets
    const guyHands = give < 0.5 ? { left: [-0.4, 0.78, 0.78] as V3, right: [0.4, 0.78, 0.78] as V3, curl: 0.4 } : { left: [-0.6, -0.12, 0.08] as V3, right: [0.6, -0.12, 0.08] as V3, curl: 0.45 };
    const leoReach = easeOut(seg(t, T.handoff[0] - 0.15, T.handoff[0] + 0.2));
    const leoHands =
      give > 0.5
        ? { left: [-0.4, 0.8, 0.8] as V3, right: [0.4, 0.8, 0.8] as V3, curl: 0.4 }
        : { left: lerp3([-0.6, -0.12, 0.08], [-0.4, 0.8, 1.0], leoReach), right: lerp3([0.6, -0.12, 0.08], [0.4, 0.8, 1.0], leoReach), curl: 0.4 };
    const working = t > 23.4;
    scene = (
      <AbsoluteFill>
        <Canvas3D w={W} h={H} cam={CAM_DOOR}>
          <DoorSet />
          <Person s={{ pos: leoPos, rotY: leoRot, pose: "stand", expr: t > 22.4 ? "awkward_smile" : "calm", hands: leoHands, headTurn: 0.1 }} />
          <Person
            s={{
              look: PIZZA_DOUGH,
              pos: guyPos,
              rotY: guyRot,
              pose: "stand",
              expr: t > 22.3 ? "awkward_smile" : "frozen",
              hands: guyHands,
              blush: t > 22.3 ? 0.9 : 0,
              headTurn: -0.1,
              headChildren: <DrapedDough />,
            }}
          />
          <PizzaBox position={box} rotation={[0, give * 1.3 - 0.6, 0]} scale={0.9} />
          <BrainAt
            t={t}
            b={{
              pos: [-0.2, 4.75, 0.6],
              expr: working ? "smug" : "calm",
              look: [0.6, -0.4, 0],
              armsUp: working,
              arms: working ? { left: [-0.6, 0.45 + Math.sin(t * 20) * 0.1, 0.2], right: [0.6, 0.45 - Math.sin(t * 20) * 0.1, 0.2] } : undefined,
              scale: 1.15,
            }}
          />
        </Canvas3D>
      </AbsoluteFill>
    );
  } else if (inScene(t, SCENES.ring) || inScene(t, SCENES.momRing)) {
    const mom = inScene(t, SCENES.momRing);
    const t0 = mom ? T.momRing : T.ring;
    const tAns = mom ? SCENES.momRing[1] - 0.12 : T.answer;
    const scared = !mom && t > T.ring + 0.15;
    scene = (
      <AbsoluteFill>
        <Canvas3D w={W} h={H} cam={CAM_DESK}>
          <DeskSet pizza />
          <Person s={{ expr: scared ? "frozen" : "calm", phone: "hand", phoneHand: [-0.38, 1.25 + (t < tAns ? Math.sin(t * 70) * 0.01 : 0), 0.85], headTilt: 0.2, other: DESK_HAND(1) }} />
          <BrainAt t={t} b={scared ? { pos: [1.2, 3.42, 0.5], expr: "alarm", alarm: 0.35, shake: 0.6, look: [-0.7, -0.5, 0], armsUp: true } : { pos: [1.2, 3.42, 0.5], expr: "calm", look: [-0.6, -0.4, 0] }} />
        </Canvas3D>
      </AbsoluteFill>
    );
    overlays.push(
      <IncomingCall key="inc" t={t} t0={t0} tAnswer={tAns} name={mom ? "MOM" : "BOSS"} emoji={mom ? "👩" : "👔"} color={mom ? "#F48FB1" : "#90A4AE"} />,
    );
  } else if (inScene(t, SCENES.bossBack)) {
    const slide = seg(t, SCENES.bossBack[0], SCENES.bossBack[0] + 0.3);
    const love = t > 28.15;
    scene = (
      <AbsoluteFill>
        <Panel side="L" cam={CAM_PL} slide={slide}>
          <DeskSet pizza />
          <Person s={{ expr: love ? "frozen" : "frozen", phone: "ear", headTurn: 0.05, blush: love ? 0.6 * seg(t, 28.2, 28.6) : 0 }} />
          <BrainAt t={t} b={{ pos: BRAIN_PANEL, expr: love ? "calm" : "alarm", alarm: love ? 0 : 0.35, shake: love ? 0 : 0.7, scale: 0.85, look: [-0.6, -0.4, 0] }} />
        </Panel>
        <Panel side="R" cam={CAM_PR} slide={slide}>
          <BossSet />
          <Person s={{ look: BOSS, expr: love ? "awkward_smile" : "calm", phone: "ear", phoneSide: 1, headTurn: love ? -0.2 : -0.05, headTilt: love ? 0.12 : 0, blush: love ? seg(t, 28.15, 28.5) : 0 }} />
        </Panel>
        <Divider slide={slide} />
      </AbsoluteFill>
    );
    overlays.push(<CallPill key="pill" cx={800} y={420} label="BOSS" sub={fmt(t - SCENES.bossBack[0])} appear={seg(t, SCENES.bossBack[0] + 0.2, SCENES.bossBack[0] + 0.45)} ended={t > 29.15} />);
  } else if (inScene(t, SCENES.dad)) {
    const push = easeInOut(seg(t, SCENES.dad[0], SCENES.dad[1]));
    scene = (
      <AbsoluteFill>
        <Canvas3D w={W} h={H} cam={{ pos: [CAM_CLOSE.pos[0], CAM_CLOSE.pos[1], lerp(7.4, 6.8, push)], target: CAM_CLOSE.target, fov: 30 }}>
          <DeskSet pizza />
          <Person s={{ expr: "frozen", phone: "hand", phoneHand: [-0.45, 1.2, 0.85], headTilt: 0.05, blush: 0.6, other: DESK_HAND(1) }} />
          <BrainAt t={t} b={{ pos: [0.98, 3.62, 0.5], expr: "calm", look: [0.1, -0.1, 0], arms: { left: [-0.3, 0.05, 0.45], right: [0.3, 0.05, 0.45] } }} />
        </Canvas3D>
      </AbsoluteFill>
    );
    overlays.push(<HeartPop key="hearts" t={t} t0={29.55} x={790} y={470} />);
  } else if (inScene(t, SCENES.mom)) {
    const slide = seg(t, SCENES.mom[0], SCENES.mom[0] + 0.3);
    const regards = t > 32.85;
    const hung = t > T.momHangUp;
    const stir = (t - SCENES.mom[0]) * 7;
    scene = (
      <AbsoluteFill>
        <Panel side="L" cam={CAM_PL} slide={slide}>
          <DeskSet pizza />
          <Person s={{ expr: regards ? "frozen" : "calm", phone: "ear", headTurn: 0.05, headTilt: regards ? -0.1 : 0 }} />
          <BrainAt t={t} b={{ pos: BRAIN_PANEL, expr: t > 33.6 ? "alarm" : "calm", alarm: t > 33.6 ? 0.4 : 0, scale: 0.85, look: [-0.6, -0.4, 0] }} />
        </Panel>
        <Panel side="R" cam={CAM_PR} slide={slide}>
          <KitchenSet />
          <Person
            s={{
              look: MOM,
              expr: regards ? "frozen" : "calm",
              phone: "ear",
              phoneSide: 1,
              other: regards ? [-0.55, 0.85, 0.9] : [-0.6 + Math.cos(stir) * 0.08, 0.9, 0.95 + Math.sin(stir) * 0.08],
              headTurn: -0.05,
            }}
          />
        </Panel>
        <Divider slide={slide} />
      </AbsoluteFill>
    );
    overlays.push(<CallPill key="pill" cx={800} y={420} label="MOM ❤️" appear={seg(t, SCENES.mom[0] + 0.2, SCENES.mom[0] + 0.45)} ended={hung} />);
  } else {
    scene = <ColdShot t={t} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#4F8DEA" }}>
      {scene}
      {overlays}
      <TitleCard text="He ended the call." top={265} size={62} />
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};

// Reel cover: the cold-open panic, title card in the 3:4 grid-safe centre.
export const Cover03: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#4F8DEA" }}>
    <AbsoluteFill>
      <Canvas3D w={W} h={H} cam={{ pos: [0.45, 3.4, 8.0], target: [0.45, 3.0, 0], fov: 30 }}>
        <DeskSet />
        <Person s={{ expr: "panic", phone: "hand", phoneHand: HAND_LOOK, headTilt: 0.15, headTurn: -0.1, other: DESK_HAND(1) }} />
        <BrainAt t={0.4} b={{ ...panicBrain(0.4), shake: 0 }} />
      </Canvas3D>
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center" }}>
      <div style={{ backgroundColor: "#FFFFFF", borderRadius: 36, padding: "24px 54px 30px", fontFamily: oswald.fontFamily, fontWeight: 600, fontSize: 104, lineHeight: 1.04, color: "#111111", textAlign: "center", boxShadow: "0 14px 36px rgba(0,0,0,0.25)" }}>
        “Love you, bye!”
        <br />
        <span style={{ color: "#E3262E" }}>to the boss.</span>
      </div>
    </div>
  </AbsoluteFill>
);
