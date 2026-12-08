import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Leo } from "../components/characters/Leo";
import { Brain } from "../components/characters/Brain";
import { RoomScene } from "../components/scenes/RoomScene";
import { CameraRig } from "../components/scenes/CameraRig";
import { TitleCard } from "../components/ui/TitleCard";
import { ChatBubble } from "../components/ui/ChatBubble";
import { Captions } from "../components/ui/Captions";
import { THEME } from "../config/theme";

// Soft, bright light from the upper left with a gentle front fill (reference style).
export const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.8} />
    <hemisphereLight args={["#FFFFFF", "#D8B898", 0.5]} />
    <directionalLight
      position={[-4, 7, 9]}
      intensity={2.0}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-6}
      shadow-camera-right={6}
      shadow-camera-top={7}
      shadow-camera-bottom={-2}
      shadow-bias={-0.0005}
      shadow-radius={4}
    />
    <directionalLight position={[5, 2, 6]} intensity={0.75} color="#F2F6FF" />
    <directionalLight position={[0, -1, 10]} intensity={0.45} color="#FFF4E8" />
  </>
);

// Approval still: the setup moment of Episode 1, with title, chat bubble and caption.
export const LookSetup: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: THEME.colors.wall }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 2, 13], fov: 30 }} gl={{ antialias: true }} flat shadows>
        <Lights />
        <CameraRig position={[0.1, 2.25, 13]} target={[0.1, 1.95, 0]} fov={30} />
        <RoomScene plantWilt={0.15} />
        <Leo position={[-0.3, 1.0, 0.0]} rotationY={0.1} expression="frozen" headTilt={0.3} />
        <Brain position={[1.15, 3.55, 0.4]} expression="alarm" look={[-0.7, -0.7, 0]} alarm={0.2} armsUp scale={1.25} />
      </ThreeCanvas>
      <TitleCard text="She replied “ok.”" />
      <ChatBubble text="ok." from="theirs" x={640} y={980} label="Her" />
      <Captions words={[{ text: "and" }, { text: "a" }, { text: "full stop.", highlight: true }]} />
    </AbsoluteFill>
  );
};
