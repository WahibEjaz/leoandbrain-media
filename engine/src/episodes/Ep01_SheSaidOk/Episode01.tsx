import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Leo } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { RoomScene } from "../../components/scenes/RoomScene";
import { CameraRig } from "../../components/scenes/CameraRig";
import { Suitcase, PaperFile, Mug } from "../../components/scenes/Props";
import { TitleCard } from "../../components/ui/TitleCard";
import { ChatThread, ChatMsg } from "../../components/ui/ChatThread";
import { Corkboard, Card, Str } from "../../components/ui/Corkboard";
import { TimedCaptions } from "../../components/ui/TimedCaptions";
import { Lights } from "../../dev/LookSetup";
import { oswald } from "../../config/fonts";
import { THEME } from "../../config/theme";
import { V3 } from "../../components/characters/rig";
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
const inScene = (t: number, s: readonly [number, number]) => t >= s[0] && t < s[1];

const HQ_BG = "linear-gradient(180deg, #5B4BD6 0%, #7462E6 55%, #8F7FF0 100%)";
const HQ_NIGHT = "linear-gradient(180deg, #3A2E9E 0%, #4B3DB8 60%, #5D4FCB 100%)";
const HER_BG = "linear-gradient(180deg, #F27BA5 0%, #F69BBB 55%, #F9B8CE 100%)";

const Canvas3D: React.FC<{ children: React.ReactNode; shadows?: boolean }> = ({ children, shadows = true }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 2, 12], fov: 30 }} gl={{ antialias: true, alpha: true }} flat shadows={shadows}>
      <Lights />
      {children}
    </ThreeCanvas>
  );
};

const Floor: React.FC<{ color: string; y?: number }> = ({ color, y = 0 }) => (
  <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <circleGeometry args={[6, 40]} />
    <meshStandardMaterial color={color} roughness={1} />
  </mesh>
);

// ---------- Scene A: Brain HQ, panic packing ----------
const ScenePacking: React.FC<{ t: number; her?: boolean }> = ({ t, her = false }) => {
  const shake = Math.sin(t * 47) * 0.03;
  const flap = Math.floor(t * 7) % 2 === 0;
  const arms: { left: V3; right: V3 } = flap
    ? { left: [-0.85, 0.35, 0.3], right: [0.72, -0.45, 0.45] }
    : { left: [-0.72, -0.45, 0.45], right: [0.85, 0.35, 0.3] };
  const lid = her ? easeOut(seg(t, T.herLid - SCENES.her[0], T.herLid - SCENES.her[0] + 0.25)) : 1;
  const papers = her ? [] : [0, 1, 2, 3, 4, 5];
  return (
    <AbsoluteFill style={{ background: her ? HER_BG : HQ_BG }}>
      <Canvas3D>
        <CameraRig position={[shake, 2.0 + shake, 12]} target={[0, 1.4, 0]} fov={30} />
        <Floor color={her ? "#F7A9C4" : "#7E6EEB"} />
        <Suitcase position={[0, 0, 0.4]} scale={1.0} lid={lid} color={her ? "#EC4899" : "#2F80ED"} />
        {papers.map((k) => {
          const ph = (t * 1.6 + k / 6) % 1;
          const x = Math.sin(k * 2.1) * 0.9 * (1 - ph);
          const y = lerp(2.1, 0.55, ph) + Math.sin(ph * Math.PI) * 0.6;
          return <PaperFile key={k} position={[x, y, 0.6 + ph * 0.2]} rotation={[0.3, ph * 6 + k, ph * 4]} scale={0.8} tab={["#F2C94C", "#EB5757", "#27AE60"][k % 3]} />;
        })}
        <Brain
          position={[0, 2.5, 0.2]}
          scale={1.7}
          expression="alarm"
          alarm={0.25}
          arms={arms}
          hover={false}
          cap={!her}
          bow={her}
          tint={her ? { body: "#B794F4", light: "#D6BCFA", fold: "#805AD5" } : undefined}
        />
      </Canvas3D>
    </AbsoluteFill>
  );
};

// ---------- Couch scenes ----------
const Couch: React.FC<{
  t: number;
  cam: { pos: V3; target: V3 };
  leoExpr: "calm" | "awkward_smile" | "frozen" | "panic";
  brainExpr: "calm" | "alarm" | "smug";
  brainAlarm?: number;
  armsUp?: boolean;
  wilt: number;
  hoverBrain?: boolean;
  headTilt?: number;
}> = ({ t, cam, leoExpr, brainExpr, brainAlarm = 0, armsUp = false, wilt, hoverBrain = true, headTilt = 0.3 }) => (
  <AbsoluteFill style={{ backgroundColor: THEME.colors.wall }}>
    <Canvas3D>
      <CameraRig position={cam.pos} target={cam.target} fov={30} />
      <RoomScene plantWilt={wilt} />
      <Leo position={[-0.3, 1.0, 0.0]} rotationY={0.1} expression={leoExpr} headTilt={headTilt} phoneGlow={0.7} />
      <Brain
        position={[1.15, 3.55, 0.4]}
        expression={brainExpr}
        look={brainExpr === "alarm" ? [-0.7, -0.7, 0] : [-0.5, -0.4, 0]}
        alarm={brainAlarm}
        armsUp={armsUp}
        hover={hoverBrain}
        scale={1.25}
      />
    </Canvas3D>
    {/* keep time in the tree so React re-renders per frame */}
    <div style={{ display: "none" }}>{t}</div>
  </AbsoluteFill>
);

// ---------- Scene C: magnifying the full stop ----------
const SceneMagnify: React.FC<{ t: number; g: number }> = ({ t, g }) => {
  const bubble = backOut(seg(g, 9.85, 10.25));
  const lens = easeOut(seg(g, 10.35, 10.85));
  const fill = Math.pow(seg(g, T.dotFillStart, SCENES.magnify[1] - 0.05), 2.2);
  const shake = g > 13.6 && g < T.dotFillStart ? Math.sin(g * 60) * 8 : 0;
  const chipA = backOut(seg(g, 11.35, 11.6));
  const chipB = backOut(seg(g, 12.6, 12.85));
  const dotScale = 1 + lens * 1.1 + fill * 80;
  return (
    <AbsoluteFill style={{ background: HQ_BG }}>
      <Canvas3D shadows={false}>
        <CameraRig position={[0, 2.2, 10]} target={[0, 2.0, 0]} fov={30} />
        <Brain
          position={[0, 2.85, 0]}
          rotation={[0.22, 0, 0]}
          scale={1.55}
          expression="alarm"
          alarm={0.15 + fill}
          arms={{ left: [-0.55, -0.6, 0.55], right: [0.55, -0.6, 0.55] }}
          look={[0, -0.9, 0]}
          hover
        />
      </Canvas3D>
      {/* the message bubble with its tiny, terrifying full stop */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", translate: `${shake}px 0` }}>
        <div
          style={{
            scale: String(0.4 + 0.6 * bubble),
            opacity: clamp(bubble * 2),
            backgroundColor: "#E5E7EB",
            borderRadius: 90,
            padding: "40px 90px 60px 90px",
            display: "flex",
            alignItems: "flex-end",
            gap: 10,
            fontFamily: oswald.fontFamily,
            fontWeight: 600,
            fontSize: 240,
            lineHeight: 0.9,
            color: "#111827",
            boxShadow: "0 18px 0 rgba(0,0,0,0.15)",
          }}
        >
          <span>ok</span>
          <div style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#0B0B0F", marginBottom: 14, scale: String(dotScale), zIndex: 5 }} />
        </div>
      </div>
      {/* magnifying glass */}
      {lens > 0 && fill < 0.4 ? (
        <svg
          width="420"
          height="420"
          viewBox="0 0 420 420"
          style={{ position: "absolute", left: 656 - 150 + (1 - lens) * 500, top: 1192 - 150 + Math.sin(g * 5) * 6, opacity: 1 - fill * 2 }}
        >
          <line x1="250" y1="250" x2="390" y2="390" stroke="#4A3426" strokeWidth="34" strokeLinecap="round" />
          <circle cx="150" cy="150" r="128" fill="rgba(210,235,255,0.28)" stroke="#2D3748" strokeWidth="20" />
          <circle cx="110" cy="105" r="30" fill="rgba(255,255,255,0.45)" />
        </svg>
      ) : null}
      {/* crossed-out alternatives */}
      {[
        { a: chipA, x: 120, glyph: "!" },
        { a: chipB, x: 760, glyph: "🙂" },
      ].map((c, i) =>
        c.a > 0 && fill < 0.3 ? (
          <div
            key={i}
            style={{
              position: "absolute",
              left: c.x,
              top: 730,
              width: 200,
              height: 200,
              borderRadius: 40,
              backgroundColor: "#FFFFFF",
              scale: String(c.a),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: oswald.fontFamily,
              fontWeight: 600,
              fontSize: 130,
              color: "#111827",
              boxShadow: "0 12px 0 rgba(0,0,0,0.15)",
            }}
          >
            {c.glyph}
            <svg width="200" height="200" style={{ position: "absolute", inset: 0 }}>
              <line x1="30" y1="30" x2="170" y2="170" stroke="#E11D2E" strokeWidth="18" strokeLinecap="round" />
              <line x1="170" y1="30" x2="30" y2="170" stroke="#E11D2E" strokeWidth="18" strokeLinecap="round" />
            </svg>
          </div>
        ) : null,
      )}
      {/* the dot swallows the screen */}
      {fill > 0.92 ? <AbsoluteFill style={{ backgroundColor: "#0B0B0F", opacity: seg(fill, 0.92, 1) }} /> : null}
    </AbsoluteFill>
  );
};

// ---------- Scene D: the investigation board ----------
const BOARD_W = 960;
const CARDS: Omit<Card, "appear">[] = [
  { x: 480, y: 300, w: 320, h: 210, rot: -2, text: "“ok.”", big: true },
  { x: 175, y: 135, w: 250, h: 150, rot: -7, text: "replied in", sub: "3 MINUTES" },
  { x: 790, y: 140, w: 240, h: 150, rot: 6, text: "no emoji", sub: "not even one" },
  { x: 170, y: 520, w: 270, h: 180, rot: 4, text: "playlist:", sub: "NEW BEGINNINGS" },
  { x: 800, y: 515, w: 230, h: 150, rot: -5, text: "seen", sub: "9:41 PM" },
];
const SWAMP: Omit<Card, "appear"> = { x: 480, y: 700, w: 360, h: 290, rot: -3, text: "SIMULATION #4,000", sub: "outcome: swamp", swamp: true };

const SceneBoard: React.FC<{ t: number; g: number }> = ({ g }) => {
  const slide = easeOut(seg(g, SCENES.board[0], SCENES.board[0] + 0.3));
  const cards: Card[] = CARDS.map((c, i) => ({ ...c, appear: seg(g, T.boardCards[i], T.boardCards[i] + 0.2) }));
  const swampA = seg(g, T.swampSlam, T.swampSlam + 0.14);
  cards.push({ ...SWAMP, appear: swampA });
  const strings: Str[] = CARDS.slice(1).map((c, i) => ({ from: [480, 300], to: [c.x, c.y], progress: seg(g, T.strings[i], T.strings[i] + 0.35) }));
  strings.push({ from: [480, 300], to: [SWAMP.x, SWAMP.y], progress: seg(g, T.swampSlam - 0.25, T.swampSlam) });
  const panic = g > 17.4 ? 0.2 + 0.3 * Math.abs(Math.sin(g * 6)) : 0.1;
  const slamShake = g > T.swampSlam && g < T.swampSlam + 0.35 ? Math.sin(g * 80) * 10 * (1 - seg(g, T.swampSlam, T.swampSlam + 0.35)) : 0;
  const flap = Math.floor(g * 5) % 2 === 0;
  return (
    <AbsoluteFill style={{ background: HQ_NIGHT, translate: `${slamShake}px ${slamShake * 0.6}px` }}>
      <Corkboard top={330} height={900} cards={cards} strings={strings} slide={slide} />
      <Canvas3D shadows={false}>
        <CameraRig position={[0, 0, 10]} target={[0, 0, 0]} fov={30} />
        <Brain
          position={[0.75, -0.55, 1]}
          scale={1.05}
          expression="alarm"
          alarm={g > T.swampSlam ? 0.7 : panic}
          arms={flap ? { left: [-0.85, 0.45, 0.2], right: [0.6, -0.3, 0.4] } : { left: [-0.95, 0.3, 0.2], right: [0.6, -0.36, 0.45] }}
          look={[-0.8, 0.6, 0]}
          hover
        />
      </Canvas3D>
      <div style={{ display: "none" }}>{BOARD_W}</div>
    </AbsoluteFill>
  );
};

// ---------- Scene F2: smug with tea ----------
const SceneSmug: React.FC<{ g: number }> = ({ g }) => {
  const kick = easeInOut(seg(g, T.kick, T.kick + 0.45));
  const sip = Math.sin(seg(g, T.sip, T.sip + 0.6) * Math.PI);
  return (
    <AbsoluteFill style={{ background: HQ_BG }}>
      <Canvas3D>
        <CameraRig position={[0, 2.0, 9.2]} target={[0, 1.7, 0]} fov={30} />
        <Floor color="#7E6EEB" />
        <Suitcase position={[lerp(0.9, -6.5, kick), 0, 0.5]} rotation={[0, 0, kick * 2.2]} scale={1.1} lid={0} />
        <Brain position={[0, 2.45, 0.2]} scale={1.7} expression="smug" hover arms={{ left: [-0.7, -0.4, 0.3], right: [0.4, -0.05 + sip * 0.12, 0.6] }}>
          <Mug position={[0.33, 0.05 + sip * 0.1, 0.75]} rotation={[0, 0, sip * 0.6]} scale={0.95} />
        </Brain>
      </Canvas3D>
    </AbsoluteFill>
  );
};

// ---------- Composition ----------
export const Episode01: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  let scene: React.ReactNode = null;
  let thread: React.ReactNode = null;

  if (inScene(t, SCENES.packing)) {
    scene = <ScenePacking t={t} />;
  } else if (inScene(t, SCENES.couchText)) {
    const p = easeInOut(seg(t, SCENES.couchText[0], SCENES.couchText[1]));
    const after = t >= T.okArrives;
    scene = (
      <Couch
        t={t}
        cam={{ pos: [lerp(0.1, 0.15, p), lerp(2.25, 2.35, p), lerp(13, 11.4, p)], target: [0.12, lerp(1.95, 2.05, p), 0] }}
        leoExpr={after ? "frozen" : "calm"}
        brainExpr={after ? "alarm" : "calm"}
        brainAlarm={after ? 0.2 : 0}
        armsUp={after}
        wilt={0.05 + 0.4 * seg(t, T.okArrives, T.okArrives + 1.2)}
        headTilt={0.32}
      />
    );
    const lines = Math.round(lerp(2, 9, seg(t, T.longMsgStart, T.longMsgSent)));
    const msgs: ChatMsg[] = [
      { from: "me", lines, appear: seg(t, T.longMsgStart, T.longMsgStart + 0.3) },
      { from: "them", text: "ok.", appear: seg(t, T.okArrives, T.okArrives + 0.3), emphasizePeriod: t > T.fullStopHit ? 1 - 0.4 * seg(t, T.fullStopHit, T.fullStopHit + 0.4) : 0 },
    ];
    thread = <ChatThread msgs={msgs} x={610} y={640} width={420} />;
  } else if (inScene(t, SCENES.magnify)) {
    scene = <SceneMagnify t={t} g={t} />;
  } else if (inScene(t, SCENES.board)) {
    scene = <SceneBoard t={t} g={t} />;
  } else if (inScene(t, SCENES.dots) || inScene(t, SCENES.relief)) {
    const relief = t >= SCENES.relief[0];
    scene = (
      <Couch
        t={t}
        cam={{ pos: [0.3, 2.65, 9.4], target: [0.3, 2.35, 0] }}
        leoExpr={relief ? "awkward_smile" : "frozen"}
        brainExpr={relief ? "calm" : "alarm"}
        brainAlarm={relief ? 0 : 0.35}
        armsUp={!relief}
        hoverBrain={relief}
        wilt={relief ? 0.45 * (1 - seg(t, T.twistMsg + 0.1, T.twistMsg + 0.6)) : 0.45}
        headTilt={0.3}
      />
    );
    const msgs: ChatMsg[] = [{ from: "them", text: "ok.", appear: 1 }];
    if (!relief) {
      if (t >= T.dotsAppear) msgs.push({ from: "them", dots: (t - T.dotsAppear) % 1, appear: seg(t, T.dotsAppear, T.dotsAppear + 0.2) });
    } else {
      msgs.push({ from: "them", text: "sorry was driving!! can't wait for friday 😊", appear: seg(t, T.twistMsg, T.twistMsg + 0.25) });
    }
    thread = <ChatThread msgs={msgs} x={600} y={720} width={440} />;
  } else if (inScene(t, SCENES.smug)) {
    scene = <SceneSmug g={t} />;
  } else if (inScene(t, SCENES.reply)) {
    scene = (
      <Couch t={t} cam={{ pos: [0.2, 2.45, 11.2], target: [0.15, 2.1, 0] }} leoExpr="awkward_smile" brainExpr="smug" wilt={0} headTilt={0.3} />
    );
    const msgs: ChatMsg[] = [
      { from: "them", text: "sorry was driving!! can't wait for friday 😊", appear: 1 },
      { from: "me", text: "ok.", appear: seg(t, T.replySent, T.replySent + 0.25) },
    ];
    thread = <ChatThread msgs={msgs} x={600} y={700} width={430} />;
  } else {
    scene = <ScenePacking t={t - SCENES.her[0]} her />;
  }

  const tension = inScene(t, SCENES.dots) ? 0.55 : 0;
  const isHer = t >= SCENES.her[0];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {scene}
      {thread}
      {tension > 0 ? (
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 45%, rgba(10,8,30,${tension}) 100%)` }} />
      ) : null}
      {isHer ? (
        <TitleCard text="Meanwhile, her brain..." top={265} size={62} />
      ) : (
        <TitleCard text="She replied “ok.”" top={265} size={62} />
      )}
      <TimedCaptions t={t} lines={LINES} top={1330} />
    </AbsoluteFill>
  );
};
