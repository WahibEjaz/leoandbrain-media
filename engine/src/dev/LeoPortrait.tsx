import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Leo } from "../components/characters/Leo";
import { CameraRig } from "../components/scenes/CameraRig";

export const StudioLights: React.FC = () => (
  <>
    <ambientLight intensity={0.8} />
    <hemisphereLight args={["#FFFFFF", "#D8B898", 0.5]} />
    <directionalLight
      position={[-3, 5, 8]}
      intensity={2.0}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-4}
      shadow-camera-right={4}
      shadow-camera-top={5}
      shadow-camera-bottom={-3}
      shadow-bias={-0.0005}
      shadow-radius={4}
    />
    <directionalLight position={[5, 2, 6]} intensity={0.75} color="#F2F6FF" />
    <directionalLight position={[0, -1, 10]} intensity={0.45} color="#FFF4E8" />
  </>
);

// Leo approval stills on a plain blue studio backdrop: a close-up and a full body.
export const LeoPortrait: React.FC<{ shot: "close" | "full" }> = ({ shot }) => {
  const { width, height } = useVideoConfig();
  const close = shot === "close";
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #3F86E8 0%, #5E9DF0 60%, #78AEF2 100%)" }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0, 10], fov: 30 }}
        gl={{ antialias: true }}
        flat
        shadows
      >
        <StudioLights />
        {close ? (
          <CameraRig position={[0.3, 1.8, 5.0]} target={[0, 1.5, 0]} fov={30} />
        ) : (
          <CameraRig position={[0.2, 0.8, 10.5]} target={[0, 0.65, 0]} fov={30} />
        )}
        <Leo
          pose="stand"
          holdingPhone={false}
          expression={close ? "frozen" : "calm"}
          position={close ? [0, -0.15, 0] : [0, 0.45, 0]}
          rotationY={close ? 0.18 : 0.3}
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
