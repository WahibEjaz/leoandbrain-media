import React from "react";
import { V3 } from "../characters/rig";
import { RBox, TextPlane } from "./CallSets";

// Sets for Ep06 (the walk home): an office front, the inside of a wig shop looking out at the street,
// the outside backdrop seen from that shop, a flat-block hallway with two front doors, and a tumbleweed.
// Same matte low-poly look as the other sets.

const Mat: React.FC<{ color: string; ei?: number; rough?: number }> = ({ color, ei = 0, rough = 0.85 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} emissive={ei ? color : "#000000"} emissiveIntensity={ei} />
);

// ---------- office front (sits in front of a street building, facade plane z ~ 0.1) ----------
export const OfficeFront: React.FC<{ x?: number }> = ({ x = 0 }) => (
  <group position={[x, 0, 0]}>
    <RBox p={[0, 4.2, 0.12]} s={[9.6, 8.4, 0.2]} color="#9FB3C8" r={0.04} />
    {/* window grid */}
    {[-3.4, -1.7, 1.7, 3.4].map((wx) =>
      [5.6, 7.4].map((wy) => <RBox key={`${wx}-${wy}`} p={[wx, wy, 0.25]} s={[1.3, 1.25, 0.06]} color="#5B7FA6" r={0.03} />),
    )}
    {/* entrance: dark glass doors with a steel frame */}
    <RBox p={[0, 2.25, 0.24]} s={[3.2, 4.5, 0.08]} color="#3E4C5E" r={0.03} />
    <RBox p={[-0.78, 2.15, 0.3]} s={[1.4, 4.1, 0.04]} color="#7FA6C4" r={0.02} />
    <RBox p={[0.78, 2.15, 0.3]} s={[1.4, 4.1, 0.04]} color="#7FA6C4" r={0.02} />
    <RBox p={[-0.2, 2.2, 0.36]} s={[0.06, 0.8, 0.06]} color="#D9DEE5" r={0.02} />
    <RBox p={[0.2, 2.2, 0.36]} s={[0.06, 0.8, 0.06]} color="#D9DEE5" r={0.02} />
    {/* sign */}
    <RBox p={[1.0, 5.0, 0.3]} s={[3.0, 0.7, 0.1]} color="#26313F" r={0.04} />
    <TextPlane text="OFFICE" p={[1.0, 5.0, 0.36]} w={2.6} h={0.55} color="#FFFFFF" />
    {/* step */}
    <RBox p={[0, 0.06, 0.9]} s={[4.0, 0.12, 1.2]} color="#C9C3B8" r={0.02} />
    {/* little potted shrubs */}
    {[-2.4, 2.4].map((sx) => (
      <group key={sx} position={[sx, 0, 0.8]}>
        <RBox p={[0, 0.4, 0]} s={[0.7, 0.8, 0.7]} color="#4A5568" r={0.05} />
        <mesh position={[0, 1.15, 0]} castShadow>
          <icosahedronGeometry args={[0.55, 1]} />
          <Mat color="#4CB866" />
        </mesh>
      </group>
    ))}
  </group>
);

// ---------- wig shop, seen from inside: front wall with a big window at z = 0, camera at -z looking out ----------
const WIG_COLORS = { afro: "#FF5FA2", blonde: "#F5D46B", mullet: "#8B4A2B", blue: "#58B8F0" };

const MannequinHead: React.FC<{ p: V3; wig: keyof typeof WIG_COLORS; tilt?: number }> = ({ p, wig, tilt = 0 }) => {
  const c = WIG_COLORS[wig];
  return (
    <group position={p} rotation={[0, Math.PI, tilt]}>
      {/* calm closed eyes and a small mouth, so it reads as a head */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 0.12, 0.24, 0.33]} rotation={[0, sd * 0.35, 0]}>
          <boxGeometry args={[0.11, 0.025, 0.03]} />
          <meshStandardMaterial color="#8A7F78" />
        </mesh>
      ))}
      <mesh position={[0, 0.05, 0.35]}>
        <boxGeometry args={[0.08, 0.025, 0.03]} />
        <meshStandardMaterial color="#C98B8B" />
      </mesh>
      {/* stand */}
      <mesh position={[0, -0.65, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 0.9, 8]} />
        <Mat color="#2D3748" />
      </mesh>
      <mesh position={[0, -1.08, 0]}>
        <cylinderGeometry args={[0.32, 0.36, 0.08, 10]} />
        <Mat color="#2D3748" />
      </mesh>
      {/* neck + head (faces the street, so we see the back) */}
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[0.13, 0.16, 0.3, 8]} />
        <Mat color="#E9E1DA" />
      </mesh>
      <mesh position={[0, 0.22, 0]} scale={[1, 1.12, 1]} castShadow>
        <icosahedronGeometry args={[0.34, 2]} />
        <Mat color="#E9E1DA" />
      </mesh>
      {wig === "afro" ? (
        <mesh position={[0, 0.36, -0.04]} castShadow>
          <icosahedronGeometry args={[0.62, 1]} />
          <Mat color={c} />
        </mesh>
      ) : null}
      {wig === "blonde" ? (
        <group>
          <mesh position={[0, 0.34, -0.03]} scale={[1.08, 1.0, 1.08]} castShadow>
            <icosahedronGeometry args={[0.38, 1]} />
            <Mat color={c} />
          </mesh>
          <RBox p={[0, -0.12, -0.12]} s={[0.78, 0.95, 0.32]} color={c} r={0.14} />
        </group>
      ) : null}
      {wig === "mullet" ? (
        <group>
          <mesh position={[0, 0.42, -0.02]} scale={[1.05, 0.72, 1.05]} castShadow>
            <icosahedronGeometry args={[0.38, 1]} />
            <Mat color={c} />
          </mesh>
          <RBox p={[0, -0.05, -0.28]} s={[0.56, 0.7, 0.18]} color={c} r={0.08} />
        </group>
      ) : null}
      {wig === "blue" ? (
        <mesh position={[0, 0.62, -0.02]} scale={[0.75, 1.5, 0.75]} castShadow>
          <icosahedronGeometry args={[0.38, 1]} />
          <Mat color={c} />
        </mesh>
      ) : null}
    </group>
  );
};

export const WigShopInside: React.FC = () => {
  const wall = "#F7C6D0";
  return (
    <group>
      {/* front wall around the window opening x -2.6..2.6, y 1.1..5.7 */}
      <RBox p={[-5.3, 4.5, 0]} s={[5.4, 9, 0.3]} color={wall} r={0.02} />
      <RBox p={[5.3, 4.5, 0]} s={[5.4, 9, 0.3]} color={wall} r={0.02} />
      <RBox p={[0, 7.35, 0]} s={[5.2, 3.3, 0.3]} color={wall} r={0.02} />
      <RBox p={[0, 0.55, 0]} s={[5.2, 1.1, 0.3]} color={wall} r={0.02} />
      {/* window trim */}
      <RBox p={[0, 5.72, -0.17]} s={[5.5, 0.14, 0.08]} color="#FFFFFF" r={0.02} />
      <RBox p={[0, 1.12, -0.17]} s={[5.5, 0.14, 0.08]} color="#FFFFFF" r={0.02} />
      <RBox p={[-2.68, 3.42, -0.17]} s={[0.14, 4.7, 0.08]} color="#FFFFFF" r={0.02} />
      <RBox p={[2.68, 3.42, -0.17]} s={[0.14, 4.7, 0.08]} color="#FFFFFF" r={0.02} />
      {/* glass with two soft reflection streaks */}
      <mesh position={[0, 3.42, 0.05]}>
        <planeGeometry args={[5.2, 4.6]} />
        <meshBasicMaterial color="#DDF3FF" transparent opacity={0.1} depthWrite={false} />
      </mesh>
      {[
        [-1.6, 0.5],
        [1.9, 0.28],
      ].map(([sx, w], i) => (
        <mesh key={i} position={[sx, 3.6, 0.04]} rotation={[0, 0, -0.55]}>
          <planeGeometry args={[w, 6]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.16} depthWrite={false} />
        </mesh>
      ))}
      {/* the shop's name, painted inside above the window */}
      <RBox p={[-0.5, 1.25, -1.37]} s={[2.6, 0.3, 0.04]} color="#E3477A" r={0.04} />
      <TextPlane text="WIG WORLD" p={[-0.5, 1.25, -1.4]} w={2.3} h={0.26} color="#FFFFFF" rot={[0, Math.PI, 0]} />
      {/* display platform and the wigs */}
      <RBox p={[0, 1.25, -0.75]} s={[5.2, 0.3, 1.2]} color="#FFFFFF" r={0.05} />
      <MannequinHead p={[-2.25, 2.55, -0.75]} wig="afro" />
      <MannequinHead p={[-1.1, 2.45, -0.9]} wig="mullet" tilt={0.04} />
      <MannequinHead p={[0.05, 2.5, -0.8]} wig="blue" />
      <MannequinHead p={[1.2, 2.55, -0.7]} wig="blonde" tilt={-0.03} />
      {/* floor inside */}
      <mesh position={[0, 0.0, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 8]} />
        <meshStandardMaterial color="#E9D3D8" roughness={0.95} />
      </mesh>
    </group>
  );
};

// the street outside the wig shop: pavement, road and the buildings across it (they face the shop)
const FAR = [
  { x: -9.5, w: 6.5, h: 12, c: "#F2C14E" },
  { x: -2.7, w: 6.6, h: 15, c: "#8FC1E3" },
  { x: 4.2, w: 6.8, h: 11, c: "#F28C8C" },
  { x: 11.2, w: 6.6, h: 14, c: "#A7D9A0" },
];
export const ShopOutside: React.FC<{ night?: number }> = ({ night = 0 }) => (
  <group>
    <mesh position={[0, 0, 3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 6]} />
      <meshStandardMaterial color="#D9D4CC" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.1, 6.05]}>
      <boxGeometry args={[40, 0.2, 0.3]} />
      <Mat color="#BFB8AE" />
    </mesh>
    <mesh position={[0, -0.02, 11]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 10]} />
      <meshStandardMaterial color="#5A606B" roughness={1} />
    </mesh>
    {[-12, -4, 4, 12].map((dx) => (
      <mesh key={dx} position={[dx, -0.01, 11]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.5, 0.25]} />
        <meshStandardMaterial color="#F2F2F2" />
      </mesh>
    ))}
    <mesh position={[0, 0, 19]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[40, 6]} />
      <meshStandardMaterial color="#D9D4CC" />
    </mesh>
    {FAR.map((b, i) => (
      <group key={i} position={[b.x, 0, 22 + b.h * 0]}>
        <mesh position={[0, b.h / 2, 3]}>
          <boxGeometry args={[b.w, b.h, 6]} />
          <Mat color={b.c} />
        </mesh>
        {Array.from({ length: Math.floor((b.h - 2) / 2.8) }).map((_, r) =>
          [0, 1, 2].map((c) => (
            <mesh key={`${r}-${c}`} position={[-b.w / 2 + (c + 0.5) * (b.w / 3), 2.4 + r * 2.8, -0.01]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.1, 1.4]} />
              <meshStandardMaterial color={(r + c + i) % 3 === 0 ? "#FFD27A" : "#5B7FA6"} emissive="#FFD27A" emissiveIntensity={(r + c + i) % 3 === 0 ? 0.25 + night * 0.6 : 0} />
            </mesh>
          )),
        )}
      </group>
    ))}
  </group>
);

// ---------- hallway with two front doors: 4A (x -1.55) and 4B (x 1.55); wall at z = -0.5 ----------
const DOOR_W = 1.5;
const DOOR_H = 4.6;
export const DOOR_X = { a: -1.55, b: 1.55 };

const FlatDoor: React.FC<{ x: number; label: string; open: number; hinge: -1 | 1 }> = ({ x, label, open, hinge }) => (
  <group position={[x, 0, -0.5]}>
    {/* frame */}
    {[-1, 1].map((s) => (
      <RBox key={s} p={[s * (DOOR_W / 2 + 0.08), DOOR_H / 2, 0.05]} s={[0.16, DOOR_H + 0.1, 0.22]} color="#FFFFFF" r={0.02} />
    ))}
    <RBox p={[0, DOOR_H + 0.08, 0.05]} s={[DOOR_W + 0.32, 0.16, 0.22]} color="#FFFFFF" r={0.02} />
    {/* the flat behind the door */}
    <mesh position={[0, DOOR_H / 2, -1.6]}>
      <planeGeometry args={[DOOR_W + 0.6, DOOR_H + 0.4]} />
      <meshStandardMaterial color="#F4E3C3" roughness={0.95} emissive="#F4E3C3" emissiveIntensity={0.15} />
    </mesh>
    <mesh position={[0, 0.01, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[DOOR_W, 1.6]} />
      <meshStandardMaterial color="#B98F68" roughness={0.95} />
    </mesh>
    {/* the door, hinged at one edge, swings into the flat */}
    <group position={[hinge * (DOOR_W / 2), 0, 0]} rotation={[0, hinge * open * 1.5, 0]}>
      <group position={[-hinge * (DOOR_W / 2), 0, 0]}>
        <RBox p={[0, DOOR_H / 2, 0]} s={[DOOR_W - 0.04, DOOR_H - 0.04, 0.12]} color="#2F6F73" r={0.03} />
        {/* panels */}
        <RBox p={[0, DOOR_H * 0.7, 0.07]} s={[DOOR_W - 0.5, 1.4, 0.03]} color="#2A6467" r={0.02} />
        <RBox p={[0, DOOR_H * 0.28, 0.07]} s={[DOOR_W - 0.5, 1.5, 0.03]} color="#2A6467" r={0.02} />
        {/* number plate */}
        <RBox p={[hinge * 0.25, DOOR_H - 0.5, 0.09]} s={[0.66, 0.42, 0.03]} color="#D9A441" r={0.04} />
        <TextPlane text={label} p={[hinge * 0.25, DOOR_H - 0.5, 0.11]} w={0.56} h={0.34} color="#3B2A10" />
        {/* handle */}
        <mesh position={[-hinge * (DOOR_W / 2 - 0.2), 2.2, 0.1]}>
          <sphereGeometry args={[0.08, 8, 6]} />
          <Mat color="#F6C343" />
        </mesh>
      </group>
    </group>
    {/* doormat */}
    <RBox p={[0, 0.03, 0.75]} s={[1.3, 0.05, 0.8]} color="#A0522D" r={0.02} />
  </group>
);

export const Hallway: React.FC<{ openA?: number; openB?: number }> = ({ openA = 0, openB = 0 }) => {
  const wall = "#EFD9B4";
  const trim = "#C79B6B";
  const ax = DOOR_X.a;
  const bx = DOOR_X.b;
  const half = DOOR_W / 2;
  return (
    <group>
      {/* back wall in pieces around the two doorways */}
      <RBox p={[(ax - half - 9) / 2, 4.5, -0.65]} s={[9 + ax - half, 9, 0.3]} color={wall} r={0.01} cast={false} />
      <RBox p={[0, 4.5, -0.65]} s={[bx - half - (ax + half), 9, 0.3]} color={wall} r={0.01} cast={false} />
      <RBox p={[(bx + half + 9) / 2, 4.5, -0.65]} s={[9 - bx - half, 9, 0.3]} color={wall} r={0.01} cast={false} />
      <RBox p={[ax, (DOOR_H + 9) / 2, -0.65]} s={[DOOR_W, 9 - DOOR_H, 0.3]} color={wall} r={0.01} cast={false} />
      <RBox p={[bx, (DOOR_H + 9) / 2, -0.65]} s={[DOOR_W, 9 - DOOR_H, 0.3]} color={wall} r={0.01} cast={false} />
      {/* skirting and dado rail */}
      <RBox p={[0, 0.15, -0.46]} s={[18, 0.3, 0.08]} color={trim} r={0.01} cast={false} />
      <FlatDoor x={ax} label="4A" open={openA} hinge={-1} />
      <FlatDoor x={bx} label="4B" open={openB} hinge={1} />
      {/* wall lamp and a plant between the doors */}
      <RBox p={[0, 4.6, -0.42]} s={[0.5, 0.5, 0.18]} color="#FFF3C4" r={0.12} ei={0.6} />
      <RBox p={[0, 0.45, -0.1]} s={[0.6, 0.9, 0.6]} color="#E3477A" r={0.08} />
      <mesh position={[0, 1.35, -0.1]} castShadow>
        <icosahedronGeometry args={[0.55, 1]} />
        <Mat color="#4CB866" />
      </mesh>
      {/* floor */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[-9 + i * 2 + 1, 0, 3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.98, 8]} />
          <meshStandardMaterial color={i % 2 ? "#B98F68" : "#B08660"} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- tumbleweed ----------
export const Tumbleweed: React.FC<{ position: V3; spin: number; scale?: number }> = ({ position, spin, scale = 1 }) => (
  <group position={position} rotation={[-spin, 0, spin * 0.3]} scale={scale}>
    {[0, 1, 2].map((k) => (
      <mesh key={k} rotation={[k * 0.9, k * 1.3, k * 0.4]}>
        <icosahedronGeometry args={[0.55 - k * 0.06, 1]} />
        <meshStandardMaterial color={k === 1 ? "#B88A4E" : "#C9A063"} wireframe />
      </mesh>
    ))}
  </group>
);
