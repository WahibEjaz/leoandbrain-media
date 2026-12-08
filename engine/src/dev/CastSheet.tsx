import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Leo, Head } from "../components/characters/Leo";
import { Brain } from "../components/characters/Brain";
import { CameraRig } from "../components/scenes/CameraRig";
import { oswald } from "../config/fonts";
import { Lights } from "./LookSetup";
import { LeoExpression, BrainExpression } from "../config/characters";

const Label: React.FC<{ text: string; x: number; y: number; size?: number; color?: string }> = ({
  text,
  x,
  y,
  size = 46,
  color = "#FFFFFF",
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      translate: "-50% 0",
      fontFamily: oswald.fontFamily,
      fontWeight: 600,
      fontSize: size,
      color,
      letterSpacing: 1,
      whiteSpace: "nowrap",
      textShadow: "0 2px 6px rgba(0,0,0,0.35)",
    }}
  >
    {text}
  </div>
);

const LEO_FACES: LeoExpression[] = ["calm", "awkward_smile", "frozen", "panic"];
const BRAIN_FACES: BrainExpression[] = ["calm", "alarm", "smug"];

// Character sheet for approval: full bodies on top, expressions below.
export const CastSheet: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #3F86E8 0%, #5E9DF0 60%, #78AEF2 100%)" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 19.5], fov: 30 }} gl={{ antialias: true }} flat shadows>
        <Lights />
        <CameraRig position={[0, 0.2, 19.5]} target={[0, 0.2, 0]} fov={30} />
        <group position={[-1.3, 1.2, 0]} rotation={[0, 0.25, 0]}>
          <Leo pose="stand" holdingPhone={false} expression="calm" />
        </group>
        <Brain position={[1.5, 2.4, 0]} expression="calm" scale={1.8} hover={false} />
        {LEO_FACES.map((e, i) => (
          <group key={e} position={[-2.1 + i * 1.4, -1.9, 0]} rotation={[0, 0.12, 0]} scale={0.8}>
            <Head expression={e} tilt={0} turn={0} y={0} />
          </group>
        ))}
        {BRAIN_FACES.map((e, i) => (
          <Brain
            key={e}
            position={[-1.9 + i * 1.9, -3.6, 0]}
            expression={e}
            alarm={e === "alarm" ? 0.3 : 0}
            armsUp={e === "alarm"}
            hover={false}
            cap={e !== "smug"}
            scale={1.15}
          />
        ))}
      </ThreeCanvas>
      <Label text="LEO AND HIS BRAIN" x={540} y={70} size={84} />
      <Label text="LEO" x={301} y={1112} />
      <Label text="HIS BRAIN" x={816} y={706} />
      {["CALM", "AWKWARD", "FROZEN", "PANIC"].map((t, i) => (
        <Label key={t} text={t} x={154 + i * 257} y={1442} size={32} />
      ))}
      {["CALM", "ALARM", "SMUG"].map((t, i) => (
        <Label key={t} text={t} x={191 + i * 349} y={1760} size={32} />
      ))}
    </AbsoluteFill>
  );
};
