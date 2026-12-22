import React, { useMemo } from "react";
import { LatheGeometry, Quaternion, Vector2, Vector3 } from "three";
import { THEME } from "../../config/theme";
import { LEO, LeoExpression } from "../../config/characters";
import { Limb, reach, solveJoint, V3 } from "./rig";

const C = THEME.colors;

// Optional look overrides so side characters can reuse the same build. Leo's own look is the default.
export type LeoLook = {
  skin: string;
  hair: string;
  top: string;
  topShade: string;
  pants: string;
  shoe: string;
  hairStyle: "leo" | "bun" | "bald" | "slick" | "pony";
  // side-character extras (all optional; Leo uses none of them)
  outfit?: "hoodie" | "shirt" | "sweater"; // shirt = collar, no hood, pocket or drawstrings; sweater = knitted Christmas jumper
  knit?: string; // sweater pattern colour (band, snowflake, hem, cuffs)
  tie?: string; // tie color (shirt outfit)
  apron?: string; // apron color
  glasses?: string; // frame color
  cap?: string; // baseball cap color
  headset?: boolean; // call-centre headset with mic
};
const LEO_LOOK: LeoLook = {
  skin: C.leoSkin,
  hair: C.leoHair,
  top: C.leoHoodie,
  topShade: C.leoHoodieShade,
  pants: C.leoPants,
  shoe: C.leoShoe,
  hairStyle: "leo",
};
const LookCtx = React.createContext<LeoLook>(LEO_LOOK);
const useLook = () => React.useContext(LookCtx);

// Matte, flat-shaded material: every surface shows soft low-poly facets.
const Mat: React.FC<{ color: string; rough?: number }> = ({ color, rough = 0.78 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} />
);

export type LeoPose = "sit" | "stand";

export type LeoProps = {
  position?: V3;
  rotationY?: number;
  pose?: LeoPose;
  expression?: LeoExpression;
  holdingPhone?: boolean;
  headTilt?: number; // + looks down
  headTurn?: number; // + turns to his left (screen right)
  phoneGlow?: number;
  hands?: HandsPreset;
  look?: Partial<LeoLook>; // side characters only; Leo keeps the default
  handTargets?: { left: V3; right: V3; curl?: number; twist?: number }; // custom hand positions (body space)
  stride?: number; // walk/jog phase in radians (stand pose only)
  strideAmp?: number;
  snow?: number; // 0..1 snow piled on head and shoulders
  blush?: number; // 0..1 pink cheeks
  tears?: number; // 0..1 tear drops running down
  headChildren?: React.ReactNode; // props attached to the head (head space)
};

// ---------- Head ----------

type Face = {
  browAngle: number; // + inner ends up (worried), - inner ends down (stern)
  browY: number;
  eyeScale: [number, number];
  eyeScaleR?: [number, number]; // the other eye, when it differs (a wink)
  mouth: "flat" | "smile" | "awkward" | "open" | "frown" | "shout" | "tongue";
};

const FACE: Record<LeoExpression, Face> = {
  calm: { browAngle: -0.16, browY: 0.115, eyeScale: [1, 1], mouth: "smile" },
  awkward_smile: { browAngle: 0.28, browY: 0.13, eyeScale: [1, 0.92], mouth: "awkward" },
  frozen: { browAngle: 0.05, browY: 0.16, eyeScale: [1.1, 1.2], mouth: "flat" },
  panic: { browAngle: 0.42, browY: 0.17, eyeScale: [1.15, 1.3], mouth: "open" },
  sad: { browAngle: 0.5, browY: 0.15, eyeScale: [1, 0.85], mouth: "frown" },
  blink: { browAngle: 0.1, browY: 0.11, eyeScale: [1.15, 0.12], mouth: "open" },
  shout: { browAngle: -0.05, browY: 0.18, eyeScale: [1.15, 1.25], mouth: "shout" },
  deadpan: { browAngle: -0.02, browY: 0.08, eyeScale: [1.1, 0.5], mouth: "flat" },
  silly: { browAngle: 0.3, browY: 0.16, eyeScale: [1.15, 1.3], eyeScaleR: [1.2, 0.12], mouth: "tongue" },
};

const R = LEO.headRadius;
// Front surface depth of the head at (x, y), so features sit on the face.
const faceZ = (x: number, y: number, inset = 0.01) =>
  Math.sqrt(Math.max(0, R * R - x * x - (y / 1.06) ** 2)) * 0.97 - inset;

const Eye: React.FC<{ x: number; scale: [number, number] }> = ({ x, scale }) => (
  <mesh position={[x, -0.01, faceZ(x, -0.01, 0.02)]} rotation={[0, x * 0.9, x > 0 ? -0.08 : 0.08]} scale={[scale[0], 1.55 * scale[1], 0.5]}>
    <sphereGeometry args={[0.048, 16, 12]} />
    <meshStandardMaterial color="#15110F" roughness={0.5} metalness={0} />
  </mesh>
);

const Brow: React.FC<{ side: -1 | 1; f: Face }> = ({ side, f }) => {
  const x = side * 0.2;
  return (
    <mesh
      position={[x, f.browY, faceZ(x, f.browY, 0.0)]}
      rotation={[-0.2, side * 0.35, side * -f.browAngle]}
    >
      <boxGeometry args={[0.17, 0.055, 0.05]} />
      <meshStandardMaterial color="#3B2418" roughness={0.7} flatShading />
    </mesh>
  );
};

const Mouth: React.FC<{ shape: Face["mouth"] }> = ({ shape }) => {
  const y = -0.27;
  const z = faceZ(0, y, 0.01);
  const dark = "#5A2A22";
  if (shape === "open") {
    return (
      <mesh position={[0, y - 0.01, z - 0.01]} scale={[0.9, 1.3, 0.4]}>
        <sphereGeometry args={[0.06, 14, 10]} />
        <meshStandardMaterial color="#4A1E1A" roughness={0.6} />
      </mesh>
    );
  }
  if (shape === "shout") {
    return (
      <group position={[0, y - 0.04, z - 0.015]}>
        <mesh scale={[2.15, 2.35, 0.45]}>
          <sphereGeometry args={[0.065, 16, 12]} />
          <meshStandardMaterial color="#4A1E1A" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.098, 0.014]} scale={[1.75, 0.36, 0.3]}>
          <sphereGeometry args={[0.065, 12, 8]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.078, 0.014]} scale={[1.35, 0.5, 0.3]}>
          <sphereGeometry args={[0.065, 12, 8]} />
          <meshStandardMaterial color="#E86A7A" roughness={0.6} />
        </mesh>
      </group>
    );
  }
  if (shape === "tongue") {
    return (
      <group position={[0.02, y, z - 0.01]}>
        <mesh scale={[1.1, 0.75, 0.4]}>
          <sphereGeometry args={[0.06, 14, 10]} />
          <meshStandardMaterial color="#4A1E1A" roughness={0.6} />
        </mesh>
        <mesh position={[0.01, -0.075, 0.035]} rotation={[0.5, 0, 0.15]} scale={[0.85, 1.25, 0.45]}>
          <sphereGeometry args={[0.065, 14, 10]} />
          <meshStandardMaterial color="#F06C84" roughness={0.6} />
        </mesh>
      </group>
    );
  }
  if (shape === "flat") {
    return (
      <mesh position={[0, y, z]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.12, 0.022, 0.03]} />
        <meshStandardMaterial color={dark} roughness={0.6} />
      </mesh>
    );
  }
  const awkward = shape === "awkward";
  const frown = shape === "frown";
  return (
    <mesh
      position={[awkward ? 0.035 : 0, y + (frown ? -0.02 : 0.02), z]}
      rotation={[-0.3, 0, (frown ? 0 : Math.PI) + (awkward ? 0.2 : 0)]}
      scale={[awkward ? 1.15 : 1, awkward ? 0.45 : 0.7, 1]}
    >
      <torusGeometry args={[0.075, 0.017, 6, 16, Math.PI]} />
      <meshStandardMaterial color={dark} roughness={0.6} />
    </mesh>
  );
};

// Short low-poly hair: a solid helmet plus a chunky fringe swept to one side.
const HAIR: Array<{ p: V3; r: V3; s: V3; size: number }> = [
  { p: [0.05, 0.46, 0.3], r: [0.6, 0.0, -0.28], s: [1.75, 0.5, 1.0], size: 0.27 },
  { p: [-0.3, 0.38, 0.33], r: [0.8, 0.35, 0.5], s: [0.95, 0.45, 0.85], size: 0.2 },
  { p: [0.38, 0.36, 0.3], r: [0.7, -0.5, -0.8], s: [1.0, 0.42, 0.8], size: 0.19 },
];

// Second hair style for side characters: centre-parted fringe, side locks and a high bun.
const HAIR_BUN: Array<{ p: V3; r: V3; s: V3; size: number }> = [
  { p: [-0.2, 0.44, 0.31], r: [0.7, 0.3, 0.55], s: [1.25, 0.45, 0.9], size: 0.22 },
  { p: [0.2, 0.44, 0.31], r: [0.7, -0.3, -0.55], s: [1.25, 0.45, 0.9], size: 0.22 },
  { p: [-0.52, 0.12, -0.02], r: [0, 0, 0.12], s: [0.5, 1.25, 0.85], size: 0.26 },
  { p: [0.52, 0.12, -0.02], r: [0, 0, -0.12], s: [0.5, 1.25, 0.85], size: 0.26 },
  { p: [0, 0.66, -0.22], r: [0.3, 0, 0], s: [1, 0.85, 1], size: 0.24 },
];

// Ponytail for side characters: the bun's fringe and side locks, with a tail hanging at the back.
const HAIR_PONY: Array<{ p: V3; r: V3; s: V3; size: number }> = [
  { p: [-0.2, 0.44, 0.31], r: [0.7, 0.3, 0.55], s: [1.25, 0.45, 0.9], size: 0.22 },
  { p: [0.2, 0.44, 0.31], r: [0.7, -0.3, -0.55], s: [1.25, 0.45, 0.9], size: 0.22 },
  { p: [-0.53, 0.1, -0.02], r: [0, 0, 0.12], s: [0.5, 1.3, 0.85], size: 0.26 },
  { p: [0.53, 0.1, -0.02], r: [0, 0, -0.12], s: [0.5, 1.3, 0.85], size: 0.26 },
  { p: [0, 0.32, -0.6], r: [0.3, 0, 0], s: [0.8, 0.8, 0.8], size: 0.2 },
  { p: [0, -0.05, -0.78], r: [-0.35, 0, 0], s: [0.65, 1.7, 0.65], size: 0.22 },
];

// Slick side-parted hair (no fringe).
const HAIR_SLICK: Array<{ p: V3; r: V3; s: V3; size: number }> = [
  { p: [0.06, 0.5, 0.2], r: [0.35, 0, -0.12], s: [1.7, 0.42, 1.15], size: 0.27 },
  { p: [0.0, 0.42, -0.25], r: [0.2, 0, 0], s: [1.6, 0.6, 1.1], size: 0.3 },
];
// Bald top with a horseshoe of hair around the sides and back.
const HAIR_BALD: Array<{ p: V3; r: V3; s: V3; size: number }> = [
  { p: [-0.53, 0.06, -0.1], r: [0, 0, 0.1], s: [0.42, 0.95, 1.1], size: 0.25 },
  { p: [0.53, 0.06, -0.1], r: [0, 0, -0.1], s: [0.42, 0.95, 1.1], size: 0.25 },
  { p: [0, 0.08, -0.5], r: [0, 0, 0], s: [1.5, 0.85, 0.5], size: 0.3 },
];

const Snow = "#F7FBFF";

const Accessories: React.FC = () => {
  const L = useLook();
  return (
    <>
      {L.glasses ? (
        <group>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.18, -0.01, faceZ(sd * 0.18, -0.01, -0.035)]} rotation={[0, sd * 0.25, 0]}>
              <torusGeometry args={[0.1, 0.018, 6, 16]} />
              <meshStandardMaterial color={L.glasses} roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 0.01, faceZ(0, 0.01, -0.05)]}>
            <boxGeometry args={[0.1, 0.022, 0.022]} />
            <meshStandardMaterial color={L.glasses} roughness={0.5} />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={`arm${sd}`} position={[sd * 0.5, 0.0, 0.12]} rotation={[0, sd * 0.25, 0]}>
              <boxGeometry args={[0.02, 0.02, 0.4]} />
              <meshStandardMaterial color={L.glasses} roughness={0.5} />
            </mesh>
          ))}
        </group>
      ) : null}
      {L.cap ? (
        <group position={[0, 0.3, 0.0]} rotation={[-0.12, 0, 0]}>
          <mesh scale={[1.08, 0.92, 1.08]} castShadow>
            <sphereGeometry args={[R, 14, 8, 0, Math.PI * 2, 0, 1.45]} />
            <Mat color={L.cap} />
          </mesh>
          <mesh position={[0, 0.02, 0.62]} rotation={[0.18, 0, 0]} scale={[1, 1, 1]}>
            <cylinderGeometry args={[0.42, 0.42, 0.04, 14, 1, false, -Math.PI / 2, Math.PI]} />
            <Mat color={L.cap} />
          </mesh>
          <mesh position={[0, R * 0.92, 0]}>
            <icosahedronGeometry args={[0.06, 1]} />
            <Mat color={L.cap} />
          </mesh>
        </group>
      ) : null}
      {L.headset ? (
        <group>
          <mesh position={[0, 0.08, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.68, 0.03, 6, 24, Math.PI]} />
            <meshStandardMaterial color="#2D3748" roughness={0.5} />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.66, -0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.15, 0.15, 0.1, 12]} />
              <meshStandardMaterial color="#2D3748" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[-0.52, -0.22, 0.3]} rotation={[0.9, 0.5, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.55, 6]} />
            <meshStandardMaterial color="#2D3748" roughness={0.5} />
          </mesh>
          <mesh position={[-0.3, -0.36, 0.5]}>
            <icosahedronGeometry args={[0.05, 1]} />
            <meshStandardMaterial color="#1A202C" roughness={0.5} />
          </mesh>
        </group>
      ) : null}
    </>
  );
};

export const Head: React.FC<{
  expression: LeoExpression;
  tilt: number;
  turn: number;
  y?: number;
  snow?: number;
  blush?: number;
  tears?: number;
  children?: React.ReactNode;
}> = ({ expression, tilt, turn, y = LEO.headY, snow = 0, blush = 0, tears = 0, children }) => {
  const f = FACE[expression];
  const L = useLook();
  const hair = L.hairStyle === "bun" ? HAIR_BUN : L.hairStyle === "pony" ? HAIR_PONY : L.hairStyle === "slick" ? HAIR_SLICK : L.hairStyle === "bald" ? HAIR_BALD : HAIR;
  return (
    <group position={[0, y, 0.02]} rotation={[tilt, turn, 0]}>
      <mesh scale={[1, 1.06, 0.97]} castShadow receiveShadow>
        <icosahedronGeometry args={[R, 3]} />
        <Mat color={L.skin} rough={0.82} />
      </mesh>
      {/* ears */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.6, -0.03, -0.04]} rotation={[0, s * 0.3, 0]} scale={[0.45, 1, 0.75]}>
          <icosahedronGeometry args={[0.13, 1]} />
          <Mat color={L.skin} />
        </mesh>
      ))}
      {/* hair */}
      {L.hairStyle !== "bald" ? (
        <mesh position={[0, 0.06, -0.03]} rotation={[-0.3, 0, 0]} scale={[1.04, 1.04, 1.05]} castShadow>
          <sphereGeometry args={[R + 0.02, 14, 8, 0, Math.PI * 2, 0, 1.42]} />
          <Mat color={L.hair} />
        </mesh>
      ) : null}
      {hair.map((h, i) => (
        <mesh key={i} position={h.p} rotation={h.r} scale={h.s} castShadow>
          <icosahedronGeometry args={[h.size, 1]} />
          <Mat color={L.hair} />
        </mesh>
      ))}
      {L.hairStyle === "bun" || L.hairStyle === "pony"
        ? [-1, 1].map((sd) => (
            // small lashes at the outer corners
            <mesh key={`lash${sd}`} position={[sd * 0.245, 0.06, faceZ(0.245, 0.06, 0.0)]} rotation={[0, sd * 0.5, sd * -0.6]}>
              <boxGeometry args={[0.07, 0.022, 0.03]} />
              <meshStandardMaterial color="#15110F" roughness={0.6} />
            </mesh>
          ))
        : null}
      {snow > 0 ? (
        <mesh position={[0.02, 0.6 + snow * 0.06, -0.02]} scale={[1.05 * (0.6 + 0.4 * snow), 0.18 + 0.45 * snow, 1.0 * (0.6 + 0.4 * snow)]} castShadow>
          <icosahedronGeometry args={[0.5, 1]} />
          <Mat color={Snow} rough={0.95} />
        </mesh>
      ) : null}
      <Eye x={-0.18} scale={f.eyeScale} />
      <Eye x={0.18} scale={f.eyeScaleR ?? f.eyeScale} />
      <Brow side={-1} f={f} />
      <Brow side={1} f={f} />
      <Mouth shape={f.mouth} />
      {blush > 0
        ? [-1, 1].map((sd) => (
            <mesh key={`blush${sd}`} position={[sd * 0.3, -0.15, faceZ(sd * 0.3, -0.15, -0.004)]} rotation={[0, sd * 0.5, 0]} scale={[1, 0.6, 0.2]}>
              <sphereGeometry args={[0.08, 12, 8]} />
              <meshStandardMaterial color="#FF7A9A" transparent opacity={0.75 * Math.min(1, blush)} roughness={0.8} />
            </mesh>
          ))
        : null}
      {tears > 0
        ? [-1, 1].map((sd) => {
            const k = (tears * 1.7 + (sd > 0 ? 0.35 : 0)) % 1;
            const ty = -0.08 - k * 0.3;
            const tx = sd * (0.2 + k * 0.03);
            return (
              <mesh key={`tear${sd}`} position={[tx, ty, faceZ(tx, ty, -0.02)]} scale={[0.8, 1.2, 0.6]}>
                <sphereGeometry args={[0.045, 10, 8]} />
                <meshStandardMaterial color="#6EC6FF" emissive="#6EC6FF" emissiveIntensity={0.2} roughness={0.2} />
              </mesh>
            );
          })
        : null}
      <Accessories />
      {children}
    </group>
  );
};

// ---------- Body ----------

// Hoodie torso as a lathe profile: waist, chest, sloped shoulders.
const useTorsoGeometry = () =>
  useMemo(() => {
    const pts = [
      [0.0, -0.02],
      [0.44, -0.02],
      [0.46, 0.25],
      [0.48, 0.7],
      [0.52, 1.0],
      [0.5, 1.18],
      [0.38, 1.3],
      [0.2, 1.36],
      [0.0, 1.37],
    ].map(([x, y]) => new Vector2(x, y * 0.85));
    return new LatheGeometry(pts, 12);
  }, []);

// Christmas jumper details: roll neck, a knitted chest band with diamonds and a snowflake on the front.
const SweaterKnit: React.FC = () => {
  const L = useLook();
  const knit = L.knit ?? "#F4F1EA";
  return (
    <group>
      <mesh position={[0, 1.1, 0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]}>
        <torusGeometry args={[0.215, 0.06, 6, 14]} />
        <Mat color={L.topShade} />
      </mesh>
      <mesh position={[0, 0.74, 0]} scale={[1, 1, 0.665]}>
        <cylinderGeometry args={[0.508, 0.506, 0.15, 14]} />
        <Mat color={knit} />
      </mesh>
      {[-0.32, -0.16, 0, 0.16, 0.32].map((x, i) => (
        <mesh key={i} position={[x, 0.74, Math.sqrt(Math.max(0, 0.507 ** 2 - x * x)) * 0.665 + 0.005]} rotation={[0, x * 1.3, Math.PI / 4]}>
          <boxGeometry args={[0.065, 0.065, 0.02]} />
          <Mat color={i % 2 ? "#2E8B57" : L.top} />
        </mesh>
      ))}
      <group position={[0, 0.4, 0.308]} rotation={[-0.04, 0, 0]}>
        {[0, Math.PI / 3, -Math.PI / 3].map((r, i) => (
          <mesh key={i} rotation={[0, 0, r]}>
            <boxGeometry args={[0.04, 0.24, 0.02]} />
            <Mat color={knit} />
          </mesh>
        ))}
        <mesh>
          <icosahedronGeometry args={[0.035, 0]} />
          <Mat color={knit} />
        </mesh>
      </group>
    </group>
  );
};

const Torso: React.FC = () => {
  const geo = useTorsoGeometry();
  const L = useLook();
  return (
    <group>
      <mesh geometry={geo} scale={[1, 1, 0.64]} castShadow receiveShadow>
        <Mat color={L.top} />
      </mesh>
      {/* jeans waist under the hoodie hem */}
      <mesh position={[0, -0.06, 0]} scale={[1, 1, 0.66]}>
        <cylinderGeometry args={[0.42, 0.42, 0.16, 12]} />
        <Mat color={L.pants} />
      </mesh>
      {/* hoodie hem band */}
      <mesh position={[0, 0.02, 0]} scale={[1, 1, 0.66]}>
        <cylinderGeometry args={[0.455, 0.455, 0.09, 12]} />
        <Mat color={L.outfit === "sweater" ? L.knit ?? "#F4F1EA" : L.topShade} />
      </mesh>
      {L.outfit === "sweater" ? (
        <SweaterKnit />
      ) : L.outfit === "shirt" ? (
        <>
          {/* collar points */}
          {[-1, 1].map((sd) => (
            <mesh key={`col${sd}`} position={[sd * 0.12, 1.02, 0.24]} rotation={[0.35, 0, sd * 0.9]}>
              <boxGeometry args={[0.2, 0.11, 0.03]} />
              <Mat color={L.topShade} />
            </mesh>
          ))}
          {L.tie ? (
            <group>
              <mesh position={[0, 0.98, 0.29]} scale={[1, 0.9, 0.6]}>
                <icosahedronGeometry args={[0.065, 0]} />
                <Mat color={L.tie} />
              </mesh>
              <mesh position={[0, 0.66, 0.325]} rotation={[0.08, 0, 0]}>
                <cylinderGeometry args={[0.09, 0.04, 0.6, 4]} />
                <Mat color={L.tie} />
              </mesh>
            </group>
          ) : null}
        </>
      ) : (
        <>
          {/* kangaroo pocket */}
          <mesh position={[0, 0.27, 0.29]} rotation={[0.05, 0, 0]}>
            <boxGeometry args={[0.5, 0.22, 0.04]} />
            <Mat color={L.topShade} />
          </mesh>
          {/* hood lying behind the neck */}
          <mesh position={[0, 1.05, -0.16]} rotation={[Math.PI / 2 - 0.55, 0, 0]} scale={[1.05, 0.9, 0.8]} castShadow>
            <torusGeometry args={[0.25, 0.1, 6, 12]} />
            <Mat color={L.top} />
          </mesh>
          {/* drawstrings */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.08, 0.95, 0.29]} rotation={[0.15, 0, 0]}>
              <cylinderGeometry args={[0.016, 0.016, 0.22, 6]} />
              <Mat color="#FFFFFF" />
            </mesh>
          ))}
        </>
      )}
      {L.apron ? (
        <mesh position={[0, 0.42, 0.315]} rotation={[0.04, 0, 0]}>
          <boxGeometry args={[0.62, 0.78, 0.03]} />
          <Mat color={L.apron} />
        </mesh>
      ) : null}
      {/* neck */}
      <mesh position={[0, 1.24, 0.02]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.26, 10]} />
        <Mat color={L.skin} />
      </mesh>
    </group>
  );
};

// A low-poly mitten-style hand with defined fingers, pointing along -Y in its own space.
const Hand: React.FC<{ curl?: number }> = ({ curl = 0.5 }) => {
  const L = useLook();
  return (
  <group>
    <mesh position={[0, -0.07, 0]} scale={[1, 1.1, 0.6]}>
      <icosahedronGeometry args={[0.105, 1]} />
      <Mat color={L.skin} />
    </mesh>
    {[-0.054, -0.018, 0.018, 0.054].map((x, i) => (
      <group key={i} position={[x, -0.15, 0.01]} rotation={[curl, 0, 0]}>
        <mesh position={[0, -0.045, 0]}>
          <capsuleGeometry args={[0.03, 0.06, 3, 7]} />
          <Mat color={L.skin} />
        </mesh>
      </group>
    ))}
    <group position={[0.09, -0.06, 0.03]} rotation={[0.4, 0, 0.6]}>
      <mesh position={[0, -0.04, 0]}>
        <capsuleGeometry args={[0.032, 0.05, 3, 7]} />
        <Mat color={L.skin} />
      </mesh>
    </group>
  </group>
  );
};

const Arm: React.FC<{ side: -1 | 1; hand: V3; curl?: number; twist?: number }> = ({ side, hand, curl, twist }) => {
  const L = useLook();
  const shoulder: V3 = [side * LEO.shoulderX, LEO.shoulderY, 0];
  const wrist = reach(shoulder, hand, (LEO.upperArm + LEO.forearm) * 0.995);
  const elbow = solveJoint(shoulder, wrist, LEO.upperArm, LEO.forearm, [side * 0.45, -1, -0.25]);
  // orient the hand along the forearm
  const quat = useMemo(() => {
    const d = new Vector3(wrist[0] - elbow[0], wrist[1] - elbow[1], wrist[2] - elbow[2]).normalize();
    return new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), d);
  }, [wrist, elbow]);
  return (
    <group>
      <mesh position={[shoulder[0] * 0.94, shoulder[1] - 0.02, shoulder[2]]} castShadow>
        <icosahedronGeometry args={[0.155, 1]} />
        <Mat color={L.top} />
      </mesh>
      <Limb a={shoulder} b={elbow} r1={0.155} r2={0.135} sides={9}>
        <Mat color={L.top} />
      </Limb>
      <mesh position={elbow}>
        <icosahedronGeometry args={[0.135, 1]} />
        <Mat color={L.top} />
      </mesh>
      <Limb a={elbow} b={wrist} r1={0.135} r2={0.125} sides={9}>
        <Mat color={L.top} />
      </Limb>
      {/* cuff */}
      <mesh position={wrist} quaternion={quat}>
        <cylinderGeometry args={[0.118, 0.118, 0.07, 9]} />
        <Mat color={L.outfit === "sweater" ? L.knit ?? "#F4F1EA" : L.topShade} />
      </mesh>
      <group position={wrist} quaternion={quat}>
        <group rotation={[0, side * (twist ?? 0), 0]}>
          <Hand curl={curl} />
        </group>
      </group>
    </group>
  );
};

const LEG_POSES: Record<LeoPose, { hip: V3; knee: V3; ankle: V3 }> = {
  sit: { hip: [LEO.hipX, -0.05, 0.05], knee: [LEO.hipX + 0.03, -0.05, 0.85], ankle: [LEO.hipX + 0.04, -0.82, 0.9] },
  stand: { hip: [LEO.hipX, -0.05, 0], knee: [LEO.hipX, -0.84, 0.03], ankle: [LEO.hipX, -1.62, 0] },
};

const Shoe: React.FC = () => (
  <group>
    <mesh position={[0, 0.03, 0.07]} scale={[0.82, 0.5, 1.4]} castShadow>
      <icosahedronGeometry args={[0.17, 1]} />
      <Mat color={useLook().shoe} />
    </mesh>
    <mesh position={[0, -0.045, 0.07]}>
      <boxGeometry args={[0.24, 0.045, 0.42]} />
      <Mat color="#CBD5E0" />
    </mesh>
  </group>
);

const Leg: React.FC<{ side: -1 | 1; pose: LeoPose; stride?: number; amp?: number }> = ({ side, pose, stride, amp = 1 }) => {
  const p = LEG_POSES[pose];
  const L = useLook();
  const m = (v: V3): V3 => [v[0] * side, v[1], v[2]];
  const hip = m(p.hip);
  let knee = m(p.knee);
  let ankle = m(p.ankle);
  if (pose === "stand" && stride !== undefined) {
    // simple walk/jog cycle: forward leg lifts its knee, back leg kicks its heel up
    const sw = Math.sin(stride + (side === 1 ? Math.PI : 0)) * amp;
    const fwd = Math.max(0, sw);
    const back = Math.max(0, -sw);
    knee = [knee[0], knee[1] + fwd * 0.28, knee[2] + sw * 0.32];
    ankle = [ankle[0], ankle[1] + back * 0.4 + fwd * 0.16, ankle[2] + sw * 0.22 - back * 0.38];
  }
  return (
    <group>
      <mesh position={hip}>
        <icosahedronGeometry args={[0.21, 1]} />
        <Mat color={L.pants} />
      </mesh>
      <Limb a={hip} b={knee} r1={0.21} r2={0.18} sides={9}>
        <Mat color={L.pants} />
      </Limb>
      <mesh position={knee}>
        <icosahedronGeometry args={[0.172, 2]} />
        <Mat color={L.pants} />
      </mesh>
      <Limb a={knee} b={ankle} r1={0.175} r2={0.16} sides={9}>
        <Mat color={L.pants} />
      </Limb>
      <group position={[ankle[0], ankle[1] - 0.1, ankle[2]]}>
        <Shoe />
      </group>
    </group>
  );
};

// ---------- Phone and poses ----------

const PHONE_POS: V3 = [0, 0.92, 0.68];

const Phone: React.FC<{ glow: number }> = ({ glow }) => (
  <group position={PHONE_POS} rotation={[-0.6, 0, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.22, 0.4, 0.035]} />
      <meshStandardMaterial color={C.phone} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0, -0.019]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[0.19, 0.36]} />
      <meshStandardMaterial color={C.phoneScreen} emissive={C.phoneScreen} emissiveIntensity={glow} />
    </mesh>
  </group>
);

// Where a hand ends up for a body-space target: the palm centre and the hand's orientation (fingers along -Y).
export const handFrame = (side: -1 | 1, hand: V3): { palm: V3; quat: Quaternion } => {
  const shoulder: V3 = [side * LEO.shoulderX, LEO.shoulderY, 0];
  const wrist = reach(shoulder, hand, (LEO.upperArm + LEO.forearm) * 0.995);
  const elbow = solveJoint(shoulder, wrist, LEO.upperArm, LEO.forearm, [side * 0.45, -1, -0.25]);
  const d = new Vector3(wrist[0] - elbow[0], wrist[1] - elbow[1], wrist[2] - elbow[2]).normalize();
  const quat = new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), d);
  return { palm: [wrist[0] + d.x * 0.11, wrist[1] + d.y * 0.11, wrist[2] + d.z * 0.11], quat };
};

export type HandsPreset = "phone" | "rest" | "panic" | "sides";

const HANDS: Record<HandsPreset, { left: V3; right: V3; curl: number; twist?: number }> = {
  phone: { left: [-0.13, 0.85, 0.66], right: [0.13, 0.85, 0.66], curl: 1.1 },
  rest: { left: [-0.45, 0.05, 0.75], right: [0.45, 0.05, 0.75], curl: 0.8 },
  panic: { left: [-0.75, 1.8, 0.3], right: [0.75, 1.8, 0.3], curl: 0.2 },
  sides: { left: [-0.6, -0.12, 0.08], right: [0.6, -0.12, 0.08], curl: 0.45, twist: -Math.PI / 2 },
};

export const Leo: React.FC<LeoProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  pose = "sit",
  expression = "calm",
  holdingPhone = true,
  headTilt = 0,
  headTurn = 0,
  phoneGlow = 0.6,
  hands,
  look,
  handTargets,
  stride,
  strideAmp = 1,
  snow = 0,
  blush = 0,
  tears = 0,
  headChildren,
}) => {
  const preset: HandsPreset = hands ?? (holdingPhone ? "phone" : pose === "stand" ? "sides" : "rest");
  const h = handTargets ? { curl: 0.5, ...handTargets } : HANDS[preset];
  const value = useMemo(() => ({ ...LEO_LOOK, ...(look ?? {}) }), [look]);
  return (
    <LookCtx.Provider value={value}>
    <group position={position} rotation={[0, rotationY, 0]}>
      <Torso />
      <Arm side={-1} hand={h.left} curl={h.curl} twist={h.twist} />
      <Arm side={1} hand={h.right} curl={h.curl} twist={h.twist} />
      <Leg side={-1} pose={pose} stride={stride} amp={strideAmp} />
      <Leg side={1} pose={pose} stride={stride} amp={strideAmp} />
      {holdingPhone ? <Phone glow={phoneGlow} /> : null}
      <Head expression={expression} tilt={headTilt} turn={headTurn} snow={snow} blush={blush} tears={tears}>
        {headChildren}
      </Head>
      {snow > 0
        ? [-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.42, 1.2 + snow * 0.04, 0]} scale={[0.75 * snow + 0.2, 0.12 + 0.2 * snow, 0.6 * snow + 0.2]}>
              <icosahedronGeometry args={[0.32, 1]} />
              <Mat color={Snow} rough={0.95} />
            </mesh>
          ))
        : null}
    </group>
    </LookCtx.Provider>
  );
};
