import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Leo } from "../components/characters/Leo";
import { Brain } from "../components/characters/Brain";
import { CameraRig } from "../components/scenes/CameraRig";
import { oswald } from "../config/fonts";
import { Lights } from "./LookSetup";

const BG = "linear-gradient(180deg, #3F86E8 0%, #5E9DF0 60%, #78AEF2 100%)";

// Profile picture (square, reads inside a small circle): Leo's face with the Brain hovering by his head.
export const ProfilePic: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 2, 8], fov: 30 }} gl={{ antialias: true }} flat shadows>
        <Lights />
        <CameraRig position={[0.2, 2.3, 5.3]} target={[0.25, 2.2, 0]} fov={30} />
        <Leo pose="stand" holdingPhone={false} expression="awkward_smile" position={[-0.15, 0, 0]} rotationY={0.15} />
        <Brain position={[0.82, 2.72, 0.4]} expression="alarm" look={[-0.8, -0.4, 0]} alarm={0.15} armsUp hover={false} scale={0.85} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// YouTube banner 2560x1440. Everything important sits in the centre safe area (about 1546x423).
export const YTBanner: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 2, 20], fov: 22 }} gl={{ antialias: true }} flat shadows>
        <Lights />
        <CameraRig position={[0, 1.6, 20]} target={[0, 1.6, 0]} fov={22} />
        <group position={[-3.4, 0.65, 0]} rotation={[0, 0.35, 0]} scale={0.75}>
          <Leo pose="stand" holdingPhone expression="frozen" headTilt={0.2} />
        </group>
        <Brain position={[3.45, 2.0, 0.3]} expression="alarm" look={[-0.9, 0, 0]} alarm={0.2} armsUp hover={false} scale={1.0} />
      </ThreeCanvas>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 585,
          textAlign: "center",
          fontFamily: oswald.fontFamily,
          fontWeight: 600,
          color: "#FFFFFF",
          textShadow: "0 6px 24px rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ fontSize: 122, lineHeight: 1 }}>LEO AND HIS BRAIN</div>
        <div style={{ fontSize: 52, marginTop: 22, opacity: 0.95 }}>He overthinks. His brain makes it worse.</div>
      </div>
    </AbsoluteFill>
  );
};
