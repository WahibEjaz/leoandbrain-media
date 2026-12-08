import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Leo } from "../components/characters/Leo";
import { Brain } from "../components/characters/Brain";
import { THEME } from "../config/theme";

export const CharTest: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.wall }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.6, 15], fov: 30 }} gl={{ antialias: true }} flat>
        <ambientLight intensity={0.55} />
        <hemisphereLight args={["#FFF6EC", "#F3D9C4", 0.8]} />
        <directionalLight position={[3, 6, 6]} intensity={1.7} />
        <directionalLight position={[-5, 2, 4]} intensity={0.5} color="#E6F0FF" />
        <Brain position={[-1.2, 2.9, 0]} expression="calm" />
        <Brain position={[1.2, 2.9, 0]} expression="alarm" alarm={0.4} armsUp />
        <Brain position={[0, 1.3, 0]} expression="smug" look={[0.6, 0, 0]} cap={false} />
        <group position={[0, -2.2, 0]} rotation={[0, -0.3, 0]}>
          <Leo pose="sit" holdingPhone expression="frozen" headTilt={0.22} />
        </group>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
