import React, { useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { THEME } from "../../config/theme";
import { V3 } from "../characters/rig";

const C = THEME.colors;

const Mat: React.FC<{ color: string; ei?: number }> = ({ color, ei }) => (
  <meshStandardMaterial
    color={color}
    flatShading
    roughness={0.85}
    metalness={0}
    emissive={ei ? color : "#000000"}
    emissiveIntensity={ei ?? 0}
  />
);

// Soft-cornered box, like the furniture in the reference style.
const RBox: React.FC<{ p: V3; s: V3; color: string; r?: number; rot?: V3; cast?: boolean }> = ({
  p,
  s,
  color,
  r = 0.08,
  rot,
  cast = true,
}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 3, r), [s[0], s[1], s[2], r]);
  return (
    <mesh geometry={geo} position={p} rotation={rot ?? [0, 0, 0]} castShadow={cast} receiveShadow>
      <Mat color={color} />
    </mesh>
  );
};

// Couch: Leo sits on the left cushion with his hips at about (-0.3, 1.0, 0.0).
const Couch: React.FC = () => (
  <group>
    <RBox p={[0, 0.42, 0]} s={[4.3, 0.55, 1.6]} color={C.couchColor} r={0.1} />
    {[-1.05, 1.05].map((x) => (
      <RBox key={x} p={[x, 0.82, 0.08]} s={[2.06, 0.28, 1.45]} color={C.couchCushion} r={0.12} />
    ))}
    <RBox p={[0, 1.22, -0.8]} s={[4.3, 1.45, 0.22]} color={C.couchColor} r={0.1} />
    {[-1.03, 1.03].map((x) => (
      <RBox key={x} p={[x, 1.42, -0.55]} s={[2.0, 1.0, 0.36]} rot={[-0.1, 0, 0]} color={C.couchCushion} r={0.14} />
    ))}
    {[-2.24, 2.24].map((x) => (
      <RBox key={x} p={[x, 0.75, 0]} s={[0.42, 1.2, 1.6]} color={C.couchColor} r={0.14} />
    ))}
    {[-1.95, 1.95].map((x) =>
      [-0.6, 0.6].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.08, z]}>
          <cylinderGeometry args={[0.06, 0.045, 0.16, 8]} />
          <Mat color={C.wood} />
        </mesh>
      )),
    )}
  </group>
);

// Background gag: the plant wilts as the panic rises (wilt 0 = proud, 1 = collapsed).
const Plant: React.FC<{ wilt: number; position: V3 }> = ({ wilt, position }) => {
  const leaves = [-0.9, -0.45, 0, 0.45, 0.9];
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.15, 0.4, 10]} />
        <Mat color={C.plantPot} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <cylinderGeometry args={[0.215, 0.215, 0.04, 10]} />
        <Mat color="#C4623F" />
      </mesh>
      {leaves.map((a, i) => {
        const droop = 0.2 + Math.abs(a) * 0.4 + wilt * 1.5;
        return (
          <group key={i} position={[0, 0.42, 0]} rotation={[0, a * 1.6 + 0.3, 0]}>
            <group rotation={[0, 0, Math.sign(a || 0.3) * Math.min(droop, 2.4)]}>
              <mesh position={[0, 0.34, 0]} scale={[0.5, 1, 0.2]} castShadow>
                <icosahedronGeometry args={[0.26, 1]} />
                <Mat color={wilt > 0.5 ? "#8DA65A" : C.plantLeaf} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};

const PictureFrame: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <RBox p={[0, 0, 0]} s={[1.3, 0.95, 0.07]} color={C.frame} r={0.02} cast={false} />
    <mesh position={[0, 0, 0.04]}>
      <planeGeometry args={[1.12, 0.77]} />
      <meshStandardMaterial color="#FDF4E7" />
    </mesh>
    <mesh position={[-0.22, 0.06, 0.045]}>
      <circleGeometry args={[0.19, 20]} />
      <meshStandardMaterial color="#F6A04D" />
    </mesh>
    <mesh position={[0.22, -0.08, 0.046]} rotation={[0, 0, 0.3]}>
      <planeGeometry args={[0.32, 0.32]} />
      <meshStandardMaterial color={C.leoHoodie} />
    </mesh>
    <mesh position={[0.02, -0.22, 0.047]}>
      <planeGeometry args={[0.82, 0.07]} />
      <meshStandardMaterial color="#4A5568" />
    </mesh>
  </group>
);

const Window: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <RBox p={[0, 0, 0]} s={[1.3, 1.6, 0.08]} color={C.frame} r={0.03} cast={false} />
    {[
      [-0.3, 0.37],
      [0.3, 0.37],
      [-0.3, -0.37],
      [0.3, -0.37],
    ].map(([x, y]) => (
      <mesh key={`${x}${y}`} position={[x, y, 0.045]}>
        <planeGeometry args={[0.55, 0.68]} />
        <meshStandardMaterial color={C.windowSky} emissive={C.windowSky} emissiveIntensity={0.15} />
      </mesh>
    ))}
    <RBox p={[0, -0.86, 0.1]} s={[1.5, 0.08, 0.32]} color={C.frame} r={0.02} />
  </group>
);

export type RoomProps = { plantWilt?: number };

export const RoomScene: React.FC<RoomProps> = ({ plantWilt = 0 }) => (
  <group>
    {/* back wall */}
    <mesh position={[0, 4, -1.0]} receiveShadow>
      <planeGeometry args={[18, 10]} />
      <meshStandardMaterial color={C.wall} roughness={0.95} />
    </mesh>
    <RBox p={[0, 0.09, -0.97]} s={[18, 0.18, 0.06]} color="#FFFFFF" r={0.01} cast={false} />
    {/* floor planks */}
    {Array.from({ length: 20 }).map((_, i) => (
      <mesh key={i} position={[-9 + i * 0.9, 0, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.905, 10]} />
        <meshStandardMaterial color={i % 2 ? C.floor : C.floorAlt} roughness={0.9} />
      </mesh>
    ))}
    {/* rug */}
    <mesh position={[0, 0.012, 1.4]} scale={[1, 1, 0.5]} receiveShadow>
      <cylinderGeometry args={[2.7, 2.7, 0.02, 24]} />
      <meshStandardMaterial color={C.rug} roughness={1} />
    </mesh>
    <Couch />
    <Window position={[-1.75, 3.15, -0.95]} />
    <Plant wilt={plantWilt} position={[-1.45, 2.33, -0.85]} />
    <PictureFrame position={[1.55, 2.62, -0.95]} />
  </group>
);
