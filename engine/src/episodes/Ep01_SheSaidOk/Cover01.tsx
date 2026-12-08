import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Leo } from "../../components/characters/Leo";
import { Brain } from "../../components/characters/Brain";
import { RoomScene } from "../../components/scenes/RoomScene";
import { CameraRig } from "../../components/scenes/CameraRig";
import { Lights } from "../../dev/LookSetup";
import { oswald, montserrat } from "../../config/fonts";
import { THEME } from "../../config/theme";

// Reel cover: title card in the 3:4 grid-safe centre, characters big and readable.
export const Cover01: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.wall }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 2, 11], fov: 30 }} gl={{ antialias: true }} flat shadows>
        <Lights />
        <CameraRig position={[0.15, 2.3, 12.6]} target={[0.12, 2.0, 0]} fov={30} />
        <RoomScene plantWilt={0.4} />
        <Leo position={[-0.3, 1.0, 0.0]} rotationY={0.1} expression="frozen" headTilt={0.3} />
        <Brain position={[1.15, 3.55, 0.4]} expression="alarm" look={[-0.7, -0.7, 0]} alarm={0.3} armsUp hover={false} scale={1.2} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 600, top: 690, backgroundColor: "#E5E7EB", borderRadius: 50, padding: "20px 44px 30px", fontFamily: montserrat.fontFamily, fontWeight: 800, fontSize: 110, color: "#111827", boxShadow: "0 12px 0 rgba(0,0,0,0.15)" }}>
        ok.
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}>
        <div style={{ backgroundColor: "#FFFFFF", borderRadius: 36, padding: "24px 54px 30px", fontFamily: oswald.fontFamily, fontWeight: 600, fontSize: 118, lineHeight: 1.04, color: "#111111", textAlign: "center", boxShadow: "0 14px 36px rgba(0,0,0,0.25)" }}>
          She replied
          <br />
          “ok.”
        </div>
      </div>
    </AbsoluteFill>
  );
};
