import React, { useMemo } from "react";
import { CanvasTexture, CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { useCurrentFrame } from "remotion";
import { THEME } from "../../config/theme";
import { BRAIN, BrainExpression } from "../../config/characters";
import { Limb, V3 } from "./rig";

const C = THEME.colors;

const BrainTint = React.createContext<{ body: string; light: string }>({ body: C.brainBody, light: "#FF5C93" });

const Pink: React.FC<{ light?: boolean; alarm?: number }> = ({ light, alarm = 0 }) => {
  const tint = React.useContext(BrainTint);
  return (
  <meshStandardMaterial
    color={light ? tint.light : tint.body}
    emissive={alarm > 0 ? C.brainSirenRed : tint.body}
    emissiveIntensity={0.06 + alarm * 0.45}
    flatShading
    roughness={0.8}
    metalness={0}
  />
  );
};

const Flat: React.FC<{ color: string }> = ({ color }) => (
  <meshStandardMaterial color={color} flatShading roughness={0.8} metalness={0} />
);

// Lumpy low-poly brain: two hemispheres of overlapping lobes with a groove down the middle.
const LOBES: Array<[number, number, number, number, boolean]> = [
  // x, y, z, radius, lighter shade
  [-0.3, 0.06, 0.14, 0.34, false],
  [-0.32, 0.16, -0.2, 0.33, true],
  [-0.24, -0.16, -0.04, 0.3, true],
  [-0.14, 0.3, 0.02, 0.29, false],
  [-0.42, -0.06, -0.02, 0.26, false],
];

// Brain folds: wavy tubes projected onto an ellipsoid around the lobes, so it reads as a brain.
const ELL = new Vector3(0.74, 0.6, 0.58);
const onSurface = (x: number, y: number, z: number, push = 0.9) => {
  const v = new Vector3(x, y, z);
  const n = new Vector3(v.x / ELL.x, v.y / ELL.y, v.z / ELL.z).length();
  return v.multiplyScalar(push / n).add(new Vector3(0, 0.04, -0.04));
};
const foldPaths = (): Vector3[][] => {
  const paths: Vector3[][] = [];
  for (const side of [-1, 1]) {
    // top folds running front to back
    for (const [x0, amp] of [
      [0.16, 0.05],
      [0.36, 0.06],
    ] as const) {
      const pts: Vector3[] = [];
      for (let i = 0; i <= 8; i++) {
        const z = 0.18 - i * 0.075;
        pts.push(onSurface(side * (x0 + Math.sin(i * 1.7) * amp), 0.6, z));
      }
      paths.push(pts);
    }
    // side folds running front to back
    for (const [y0, amp] of [
      [0.18, 0.05],
      [-0.08, 0.06],
    ] as const) {
      const pts: Vector3[] = [];
      for (let i = 0; i <= 8; i++) {
        const z = 0.1 - i * 0.07;
        pts.push(onSurface(side * 0.8, y0 + Math.sin(i * 1.9 + side) * amp, z));
      }
      paths.push(pts);
    }
  }
  return paths;
};

const glowTexture = () => {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255, 64, 129, 0.55)");
  grad.addColorStop(0.45, "rgba(255, 64, 129, 0.22)");
  grad.addColorStop(1, "rgba(255, 64, 129, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return new CanvasTexture(c);
};

const FACE: Record<
  BrainExpression,
  { eye: number; pupil: number; browAngle: number; browY: number; lid: number; mouth: "smile" | "o" | "smirk" | "frown" }
> = {
  calm: { eye: 1, pupil: 0.06, browAngle: 0.12, browY: 0.22, lid: 0, mouth: "smile" },
  alarm: { eye: 1.25, pupil: 0.04, browAngle: -0.45, browY: 0.27, lid: 0, mouth: "o" },
  smug: { eye: 1, pupil: 0.06, browAngle: 0.28, browY: 0.2, lid: 1, mouth: "smirk" },
  sad: { eye: 1.05, pupil: 0.06, browAngle: -0.4, browY: 0.24, lid: 0.45, mouth: "frown" },
};

const BrainEye: React.FC<{ x: number; scale: number; pupil: number; lid: number; look: V3 }> = ({
  x,
  scale,
  lid,
  look,
}) => (
  <group position={[x + look[0] * 0.02, 0.08 + look[1] * 0.02, 0.5]} scale={scale}>
    <mesh scale={[1, 1.55, 0.5]}>
      <sphereGeometry args={[0.058, 16, 12]} />
      <meshStandardMaterial color="#15110F" roughness={0.5} />
    </mesh>
    {lid > 0 ? (
      // half-closed lid for the smug face
      <mesh position={[0, 0.105 - lid * 0.07, 0.01]} scale={[1.25, 0.6, 0.8]}>
        <sphereGeometry args={[0.075, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Pink />
      </mesh>
    ) : null}
  </group>
);

const BrainMouth: React.FC<{ shape: "smile" | "o" | "smirk" | "frown" }> = ({ shape }) => {
  const z = 0.5;
  if (shape === "frown") {
    return (
      <mesh position={[0, -0.2, z]} scale={[0.9, 0.7, 1]}>
        <torusGeometry args={[0.07, 0.018, 6, 16, Math.PI]} />
        <meshBasicMaterial color="#3A0A1E" />
      </mesh>
    );
  }
  if (shape === "o") {
    return (
      <mesh position={[0, -0.17, z]} scale={[0.8, 1.1, 0.4]}>
        <sphereGeometry args={[0.06, 14, 10]} />
        <meshBasicMaterial color="#3A0A1E" />
      </mesh>
    );
  }
  return (
    <mesh
      position={[shape === "smirk" ? 0.04 : 0, -0.14, z]}
      rotation={[0, 0, Math.PI + (shape === "smirk" ? 0.35 : 0)]}
      scale={[shape === "smirk" ? 0.9 : 1, shape === "smirk" ? 0.5 : 0.8, 1]}
    >
      <torusGeometry args={[0.07, 0.018, 6, 16, Math.PI]} />
      <meshBasicMaterial color="#3A0A1E" />
    </mesh>
  );
};

const CommanderCap: React.FC = () => (
  <group position={[0.06, 0.52, 0.12]} rotation={[-0.12, 0, -0.16]} scale={1.3}>
    <mesh>
      <cylinderGeometry args={[0.27, 0.23, 0.14, 8]} />
      <Flat color={C.brainCap} />
    </mesh>
    <mesh position={[0, -0.06, 0]}>
      <cylinderGeometry args={[0.24, 0.24, 0.05, 8]} />
      <Flat color="#1E2A47" />
    </mesh>
    {/* brim */}
    <mesh position={[0, -0.08, 0.22]} rotation={[0.25, 0, 0]} scale={[1, 0.25, 0.75]}>
      <cylinderGeometry args={[0.2, 0.2, 0.1, 8, 1, false, -Math.PI / 2, Math.PI]} />
      <Flat color="#141C30" />
    </mesh>
    {/* badge */}
    <mesh position={[0, 0.0, 0.25]}>
      <icosahedronGeometry args={[0.05, 0]} />
      <meshStandardMaterial color={C.brainCapBadge} emissive={C.brainCapBadge} emissiveIntensity={0.3} flatShading />
    </mesh>
  </group>
);

export type BrainProps = {
  position?: V3;
  rotation?: V3;
  expression?: BrainExpression;
  look?: V3; // pupil direction, -1..1
  hover?: boolean;
  cap?: boolean;
  glow?: boolean;
  alarm?: number; // 0..1, flashes red
  armsUp?: boolean;
  scale?: number;
  tint?: { body: string; light: string; fold?: string };
  bow?: boolean;
  arms?: { left: V3; right: V3 }; // custom hand targets (brain space)
  children?: React.ReactNode; // props held by the brain (brain space)
};

export const Brain: React.FC<BrainProps> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  expression = "calm",
  look = [0, 0, 0],
  hover = true,
  cap = true,
  glow = true,
  alarm = 0,
  armsUp = false,
  scale = 1,
  tint,
  bow = false,
  arms,
  children,
}) => {
  const frame = useCurrentFrame();
  const tex = useMemo(glowTexture, []);
  const folds = useMemo(
    () => foldPaths().map((pts) => new TubeGeometry(new CatmullRomCurve3(pts), 28, 0.03, 8, false)),
    [],
  );
  const f = FACE[expression];
  const bob = hover ? Math.sin(frame * BRAIN.hoverSpeed) * BRAIN.hoverAmplitude : 0;
  const s = BRAIN.size * scale;
  // little arms: shoulder to glove
  const armL: [V3, V3] = [[-0.5, -0.12, 0.1], arms ? arms.left : armsUp ? [-0.78, 0.25, 0.15] : [-0.72, -0.36, 0.2]];
  const armR: [V3, V3] = [[0.5, -0.12, 0.1], arms ? arms.right : armsUp ? [0.78, 0.25, 0.15] : [0.72, -0.36, 0.2]];
  const tintValue = tint ? { body: tint.body, light: tint.light } : { body: C.brainBody, light: "#FF5C93" };
  return (
    <BrainTint.Provider value={tintValue}>
    <group position={[position[0], position[1] + bob, position[2]]} rotation={rotation} scale={s}>
      {glow && alarm > 0 ? (
        <sprite position={[0, 0, -0.3]} scale={[2.4 + alarm, 2.4 + alarm, 1]}>
          <spriteMaterial map={tex} transparent depthWrite={false} />
        </sprite>
      ) : null}
      {/* lobes, mirrored */}
      {[-1, 1].map((side) =>
        LOBES.map(([x, y, z, r, light], i) => (
          <mesh key={`${side}-${i}`} position={[x * side, y, z]} castShadow>
            <icosahedronGeometry args={[r, 2]} />
            <Pink light={side > 0 ? !light : light} alarm={alarm} />
          </mesh>
        )),
      )}
      {/* folds */}
      {folds.map((g, i) => (
        <mesh key={`fold-${i}`} geometry={g}>
          <meshStandardMaterial color={tint?.fold ?? "#D81B60"} flatShading roughness={0.8} />
        </mesh>
      ))}
      {/* stem */}
      <mesh position={[0, -0.38, -0.08]}>
        <cylinderGeometry args={[0.07, 0.05, 0.18, 6]} />
        <Pink light alarm={alarm} />
      </mesh>
      {/* face */}
      <BrainEye x={-0.17} scale={f.eye} pupil={f.pupil} lid={f.lid} look={look} />
      <BrainEye x={0.17} scale={f.eye} pupil={f.pupil} lid={f.lid} look={look} />
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.17, f.browY, 0.53]} rotation={[0, 0, side * f.browAngle]}>
          <boxGeometry args={[0.15, 0.05, 0.05]} />
          <meshStandardMaterial color="#3B1220" roughness={0.7} flatShading />
        </mesh>
      ))}
      <BrainMouth shape={f.mouth} />
      {/* tiny arms with white gloves */}
      {[armL, armR].map(([a, b], i) => (
        <group key={i}>
          <Limb a={a} b={b} r1={0.035} r2={0.035} sides={5}>
            <Pink alarm={alarm} />
          </Limb>
          <mesh position={b} scale={[1, 1.15, 0.7]}>
            <icosahedronGeometry args={[0.065, 1]} />
            <Pink light alarm={alarm} />
          </mesh>
        </group>
      ))}
      {cap ? <CommanderCap /> : null}
      {bow ? (
        <group position={[0.32, 0.5, 0.15]} rotation={[0, 0, -0.35]}>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.13, 0, 0]} rotation={[0, 0, sd * Math.PI / 2]} scale={[1, 1.2, 0.6]}>
              <coneGeometry args={[0.11, 0.24, 6]} />
              <meshStandardMaterial color="#FFE14D" flatShading roughness={0.7} />
            </mesh>
          ))}
          <mesh>
            <icosahedronGeometry args={[0.06, 1]} />
            <meshStandardMaterial color="#F6C343" flatShading />
          </mesh>
        </group>
      ) : null}
      {children}
    </group>
    </BrainTint.Provider>
  );
};
