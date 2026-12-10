import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V3 } from "../characters/rig";

const M: React.FC<{ c: string; r?: number }> = ({ c, r = 0.75 }) => (
  <meshStandardMaterial color={c} flatShading roughness={r} metalness={0} />
);

const RB: React.FC<{ s: V3; p?: V3; rot?: V3; c: string; r?: number }> = ({ s, p = [0, 0, 0], rot = [0, 0, 0], c, r = 0.05 }) => {
  const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 2, r), [s[0], s[1], s[2], r]);
  return (
    <mesh geometry={g} position={p} rotation={rot} castShadow receiveShadow>
      <M c={c} />
    </mesh>
  );
};

// Open suitcase. lid: 0 = closed, 1 = fully open (about 100 degrees).
export const Suitcase: React.FC<{ position?: V3; rotation?: V3; scale?: number; lid?: number; color?: string }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  lid = 1,
  color = "#2F80ED",
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <RB s={[1.6, 0.42, 1.0]} p={[0, 0.21, 0]} c={color} r={0.08} />
    <RB s={[1.46, 0.08, 0.86]} p={[0, 0.39, 0]} c="#EAF2FF" r={0.02} />
    {/* clothes inside */}
    <RB s={[0.6, 0.12, 0.5]} p={[-0.35, 0.46, 0.05]} c="#F2994A" r={0.04} />
    <RB s={[0.55, 0.1, 0.45]} p={[0.36, 0.45, -0.05]} c="#27AE60" r={0.04} />
    <group position={[0, 0.42, -0.5]} rotation={[-lid * 1.75, 0, 0]}>
      <RB s={[1.6, 0.14, 1.0]} p={[0, 0.0, 0.5]} c={color} r={0.06} />
    </group>
    {/* two latches on the front */}
    {[-0.45, 0.45].map((x) => (
      <mesh key={x} position={[x, 0.33, 0.51]}>
        <boxGeometry args={[0.14, 0.08, 0.03]} />
        <meshStandardMaterial color="#F6C343" roughness={0.4} metalness={0.3} />
      </mesh>
    ))}
  </group>
);

// A paper file / document (thin box with a coloured tab).
export const PaperFile: React.FC<{ position?: V3; rotation?: V3; scale?: number; tab?: string }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  tab = "#F2C94C",
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow>
      <boxGeometry args={[0.42, 0.56, 0.02]} />
      <M c="#FFFFFF" />
    </mesh>
    <mesh position={[0, 0.3, 0]}>
      <boxGeometry args={[0.18, 0.06, 0.025]} />
      <M c={tab} />
    </mesh>
    {[0.12, 0.04, -0.04, -0.12].map((y) => (
      <mesh key={y} position={[-0.02, y, 0.012]}>
        <boxGeometry args={[0.28, 0.025, 0.002]} />
        <meshBasicMaterial color="#A0AEC0" />
      </mesh>
    ))}
  </group>
);

// Tea mug, handle on the right.
export const Mug: React.FC<{ position?: V3; rotation?: V3; scale?: number; steam?: number }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow>
      <cylinderGeometry args={[0.16, 0.14, 0.32, 12]} />
      <M c="#FFFFFF" r={0.5} />
    </mesh>
    <mesh position={[0, 0.145, 0]}>
      <cylinderGeometry args={[0.135, 0.135, 0.02, 12]} />
      <M c="#A0522D" />
    </mesh>
    <mesh position={[0.19, 0.0, 0]} rotation={[0, 0, 0]}>
      <torusGeometry args={[0.08, 0.025, 6, 10]} />
      <M c="#FFFFFF" r={0.5} />
    </mesh>
  </group>
);

// Low-poly pigeon (faces +z). flap 0..1 opens the wings.
export const Pigeon: React.FC<{ position?: V3; rotation?: V3; scale?: number; flap?: number; snow?: number }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  flap = 0,
  snow = 0,
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.22, 0]} scale={[0.85, 0.75, 1.15]} castShadow>
      <icosahedronGeometry args={[0.26, 1]} />
      <M c="#8E9AAF" />
    </mesh>
    {/* green-purple neck sheen */}
    <mesh position={[0, 0.4, 0.16]} scale={[0.8, 0.8, 0.8]}>
      <icosahedronGeometry args={[0.15, 1]} />
      <M c="#6C8F7E" />
    </mesh>
    <mesh position={[0, 0.55, 0.24]} castShadow>
      <icosahedronGeometry args={[0.13, 1]} />
      <M c="#7D879C" />
    </mesh>
    <mesh position={[0, 0.53, 0.39]} rotation={[Math.PI / 2, 0, 0]}>
      <coneGeometry args={[0.035, 0.1, 5]} />
      <M c="#F2A33A" />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.075, 0.58, 0.33]}>
        <sphereGeometry args={[0.022, 8, 6]} />
        <meshBasicMaterial color="#111111" />
      </mesh>
    ))}
    {/* wings */}
    {[-1, 1].map((s) => (
      <group key={`w${s}`} position={[s * 0.18, 0.3, -0.02]} rotation={[0, 0, s * (0.2 + flap * 1.2)]}>
        <mesh position={[s * 0.06, 0, -0.04]} scale={[0.35, 0.6, 1.1]}>
          <icosahedronGeometry args={[0.24, 0]} />
          <M c="#76829A" />
        </mesh>
      </group>
    ))}
    {/* tail */}
    <mesh position={[0, 0.2, -0.32]} rotation={[0.5, 0, 0]} scale={[1, 0.25, 1]}>
      <coneGeometry args={[0.12, 0.3, 4]} />
      <M c="#5F6B80" />
    </mesh>
    {/* feet */}
    {[-1, 1].map((s) => (
      <mesh key={`f${s}`} position={[s * 0.07, 0.03, 0.05]}>
        <boxGeometry args={[0.04, 0.06, 0.1]} />
        <M c="#E07A5F" />
      </mesh>
    ))}
    {snow > 0 ? (
      <mesh position={[0, 0.5 + 0.18, 0.05]} scale={[0.9, 0.35 * snow + 0.1, 1.1]}>
        <icosahedronGeometry args={[0.2, 1]} />
        <M c="#F7FBFF" r={0.95} />
      </mesh>
    ) : null}
  </group>
);
