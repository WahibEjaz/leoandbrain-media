import React, { useMemo } from "react";
import { RBox, TextPlane } from "./CallSets";
import { THEME } from "../../config/theme";
import { V3 } from "../characters/rig";

// Sets and props for Ep07 (the family Christmas photo): the family living room with a decorated tree,
// presents and a snowy window, the fireplace wall with name stockings, and Mom's tablet.
// Same matte low-poly look as the other sets.

const C = THEME.colors;

const Mat: React.FC<{ color: string; ei?: number; rough?: number }> = ({ color, ei = 0, rough = 0.85 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} emissive={ei ? color : "#000000"} emissiveIntensity={ei} />
);

const WALL = "#F1DDB8";
const WAINSCOT = "#C98F5F";
const TRIM = "#FFF6E6";

// deterministic pseudo-random so the tree looks the same in every frame
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- the Christmas tree ----------
const TIERS: Array<{ y: number; r: number; h: number }> = [
  { y: 1.25, r: 1.35, h: 1.7 },
  { y: 2.3, r: 1.1, h: 1.55 },
  { y: 3.25, r: 0.85, h: 1.35 },
  { y: 4.1, r: 0.55, h: 1.05 },
];
const BULB_COLORS = ["#FFD54F", "#FF7043", "#4FC3F7", "#F06292", "#AED581"];
const BALL_COLORS = ["#D32F2F", "#FBC02D", "#1E88E5", "#D32F2F", "#FFFFFF"];

export const ChristmasTree: React.FC<{ position?: V3; t?: number; scale?: number }> = ({ position = [0, 0, 0], t = 0, scale = 1 }) => {
  const dots = useMemo(() => {
    const out: Array<{ p: V3; kind: "bulb" | "ball"; c: number }> = [];
    let k = 0;
    TIERS.forEach((tier, ti) => {
      const n = 9 - ti * 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ti * 0.6;
        const hy = 0.15 + rnd(k) * 0.55; // height inside the tier, from its base
        const rr = tier.r * (1 - hy / tier.h) * 0.98;
        const y = tier.y - tier.h / 2 + hy;
        out.push({ p: [Math.sin(a) * rr, y, Math.cos(a) * rr], kind: k % 2 ? "ball" : "bulb", c: k });
        k++;
      }
    });
    return out;
  }, []);
  return (
    <group position={position} scale={scale}>
      {/* pot and trunk */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.36, 0.5, 10]} />
        <Mat color="#B23A3A" />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.47, 0.47, 0.06, 10]} />
        <Mat color="#F6C343" />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.4, 7]} />
        <Mat color="#7A4E2D" />
      </mesh>
      {TIERS.map((tier, i) => (
        <mesh key={i} position={[0, tier.y, 0]} rotation={[0, i * 0.4, 0]} castShadow receiveShadow>
          <coneGeometry args={[tier.r, tier.h, 9]} />
          <Mat color={i % 2 ? "#2E7D4F" : "#2A7046"} />
        </mesh>
      ))}
      {dots.map((d, i) =>
        d.kind === "bulb" ? (
          <mesh key={i} position={d.p}>
            <icosahedronGeometry args={[0.065, 1]} />
            <Mat color={BULB_COLORS[d.c % BULB_COLORS.length]} ei={0.75 + 0.25 * Math.sin(t * 3 + i * 1.7)} rough={0.5} />
          </mesh>
        ) : (
          <mesh key={i} position={d.p} castShadow>
            <icosahedronGeometry args={[0.11, 1]} />
            <Mat color={BALL_COLORS[d.c % BALL_COLORS.length]} rough={0.45} />
          </mesh>
        ),
      )}
      {/* star */}
      <group position={[0, 4.78, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 5) * Math.PI * 2]} position={[0, 0, 0]}>
            <coneGeometry args={[0.1, 0.42, 4]} />
            <Mat color="#FFD54F" ei={0.5} rough={0.4} />
          </mesh>
        ))}
        <mesh>
          <icosahedronGeometry args={[0.13, 0]} />
          <Mat color="#FFD54F" ei={0.6} rough={0.4} />
        </mesh>
      </group>
    </group>
  );
};

// ---------- presents ----------
export const Present: React.FC<{ position: V3; size: V3; color: string; ribbon: string; rotY?: number }> = ({ position, size, color, ribbon, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <RBox p={[0, size[1] / 2, 0]} s={size} color={color} r={0.03} />
    <mesh position={[0, size[1] / 2, 0]}>
      <boxGeometry args={[size[0] * 0.2, size[1] + 0.012, size[2] + 0.012]} />
      <Mat color={ribbon} />
    </mesh>
    <mesh position={[0, size[1] / 2, 0]}>
      <boxGeometry args={[size[0] + 0.012, size[1] + 0.012, size[2] * 0.2]} />
      <Mat color={ribbon} />
    </mesh>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.09, size[1] + 0.06, 0]} rotation={[0, 0, sd * -0.6]} scale={[1, 0.6, 0.6]}>
        <icosahedronGeometry args={[0.09, 0]} />
        <Mat color={ribbon} />
      </mesh>
    ))}
  </group>
);

// ---------- couch (two seats) ----------
// Seated hips sit at about (+-0.6, 1.0, 0.05).
export const FamilyCouch: React.FC<{ color?: string; cushion?: string }> = ({ color = C.couchColor, cushion = C.couchCushion }) => (
  <group>
    <RBox p={[0, 0.42, 0]} s={[3.5, 0.55, 1.6]} color={color} r={0.1} />
    {[-0.85, 0.85].map((x) => (
      <RBox key={x} p={[x, 0.82, 0.08]} s={[1.68, 0.28, 1.45]} color={cushion} r={0.12} />
    ))}
    <RBox p={[0, 1.22, -0.8]} s={[3.5, 1.45, 0.22]} color={color} r={0.1} />
    {[-0.84, 0.84].map((x) => (
      <RBox key={x} p={[x, 1.42, -0.55]} s={[1.62, 1.0, 0.36]} rot={[-0.1, 0, 0]} color={cushion} r={0.14} />
    ))}
    {[-1.84, 1.84].map((x) => (
      <RBox key={x} p={[x, 0.75, 0]} s={[0.42, 1.2, 1.6]} color={color} r={0.14} />
    ))}
    {/* a red and a green cushion */}
    <RBox p={[-1.45, 1.25, -0.35]} s={[0.55, 0.55, 0.2]} rot={[-0.2, 0.3, 0.15]} color="#C62F3A" r={0.1} />
    <RBox p={[1.45, 1.25, -0.35]} s={[0.55, 0.55, 0.2]} rot={[-0.2, -0.3, -0.15]} color="#2E8B57" r={0.1} />
  </group>
);

// ---------- window with snow falling outside ----------
const SnowWindow: React.FC<{ position: V3; t: number }> = ({ position, t }) => {
  const flakes = useMemo(() => Array.from({ length: 26 }).map((_, i) => ({ x: (rnd(i) - 0.5) * 1.2, y0: rnd(i + 50) * 1.6, sp: 0.25 + rnd(i + 99) * 0.25 })), []);
  return (
    <group position={position}>
      <RBox p={[0, 0, 0]} s={[1.5, 1.9, 0.1]} color={TRIM} r={0.03} cast={false} />
      <mesh position={[0, 0, 0.055]}>
        <planeGeometry args={[1.3, 1.7]} />
        <meshStandardMaterial color="#26407A" emissive="#26407A" emissiveIntensity={0.35} />
      </mesh>
      {/* snowy roofs far away */}
      <mesh position={[0, -0.62, 0.06]}>
        <planeGeometry args={[1.3, 0.46]} />
        <meshStandardMaterial color="#E8F0FF" emissive="#E8F0FF" emissiveIntensity={0.25} />
      </mesh>
      {flakes.map((f, i) => {
        const y = 0.8 - ((f.y0 + t * f.sp) % 1.6);
        return (
          <mesh key={i} position={[f.x + Math.sin(t * 1.3 + i) * 0.03, y, 0.07]}>
            <circleGeometry args={[0.022, 6]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        );
      })}
      <RBox p={[0, 0, 0.08]} s={[0.07, 1.7, 0.04]} color={TRIM} r={0.01} cast={false} />
      <RBox p={[0, 0.1, 0.08]} s={[1.3, 0.07, 0.04]} color={TRIM} r={0.01} cast={false} />
      <RBox p={[0, -1.0, 0.14]} s={[1.7, 0.09, 0.34]} color={TRIM} r={0.02} />
    </group>
  );
};

// a swag of garland with red bows
const Garland: React.FC<{ from: V3; to: V3; sag?: number; n?: number }> = ({ from, to, sag = 0.35, n = 14 }) => (
  <group>
    {Array.from({ length: n + 1 }).map((_, i) => {
      const u = i / n;
      const p: V3 = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u - Math.sin(u * Math.PI) * sag, from[2] + (to[2] - from[2]) * u];
      return (
        <mesh key={i} position={p} rotation={[i, i * 0.7, 0]}>
          <icosahedronGeometry args={[0.13, 0]} />
          <Mat color={i % 2 ? "#2E7D4F" : "#256B42"} />
        </mesh>
      );
    })}
    {[from, to].map((p, i) => (
      <group key={i} position={[p[0], p[1], p[2] + 0.08]}>
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * 0.1, 0, 0]} rotation={[0, 0, sd * Math.PI / 2]} scale={[1, 1.1, 0.5]}>
            <coneGeometry args={[0.09, 0.2, 5]} />
            <Mat color="#D32F2F" />
          </mesh>
        ))}
        <mesh>
          <icosahedronGeometry args={[0.05, 0]} />
          <Mat color="#B71C1C" />
        </mesh>
      </group>
    ))}
  </group>
);

const Floor: React.FC<{ z?: number }> = ({ z = 4 }) => (
  <group>
    {Array.from({ length: 22 }).map((_, i) => (
      <mesh key={i} position={[-9.9 + i * 0.9, 0, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.905, 14]} />
        <meshStandardMaterial color={i % 2 ? C.floor : C.floorAlt} roughness={0.9} />
      </mesh>
    ))}
  </group>
);

const BackWall: React.FC<{ z: number }> = ({ z }) => (
  <group>
    <mesh position={[0, 5, z]} receiveShadow>
      <planeGeometry args={[22, 10]} />
      <meshStandardMaterial color={WALL} roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.7, z + 0.02]} receiveShadow>
      <planeGeometry args={[22, 1.4]} />
      <meshStandardMaterial color={WAINSCOT} roughness={0.95} />
    </mesh>
    <RBox p={[0, 1.42, z + 0.05]} s={[22, 0.09, 0.08]} color={TRIM} r={0.02} cast={false} />
    <RBox p={[0, 0.08, z + 0.05]} s={[22, 0.16, 0.08]} color={TRIM} r={0.02} cast={false} />
  </group>
);

// fairy lights strung across the wall
const FairyLights: React.FC<{ from: V3; to: V3; sag?: number; n?: number; t: number }> = ({ from, to, sag = 0.35, n = 18, t }) => (
  <group>
    {Array.from({ length: n + 1 }).map((_, i) => {
      const u = i / n;
      const p: V3 = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u - Math.sin(u * Math.PI) * sag, from[2]];
      const tw = 0.7 + 0.3 * Math.sin(t * 4 + i * 2.1);
      return (
        <group key={i}>
          <mesh position={p}>
            <icosahedronGeometry args={[0.07, 1]} />
            <Mat color={BULB_COLORS[i % BULB_COLORS.length]} ei={tw} rough={0.5} />
          </mesh>
          {i < n ? (
            <mesh position={[p[0] + (to[0] - from[0]) / n / 2, p[1] + 0.05, p[2] - 0.01]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.008, 0.008, Math.abs(to[0] - from[0]) / n, 4]} />
              <Mat color="#2F4F3A" />
            </mesh>
          ) : null}
        </group>
      );
    })}
  </group>
);

// The family living room. The couch is centred at the origin facing +z; standing people go behind it (z about -1.35)
// or beside its right arm (x about 2.5).
export const XmasRoom: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <group>
    <BackWall z={-2.7} />
    <Floor />
    <mesh position={[0.3, 0.012, 1.3]} scale={[1, 1, 0.5]} receiveShadow>
      <cylinderGeometry args={[3.2, 3.2, 0.02, 24]} />
      <meshStandardMaterial color="#F1E4CF" roughness={1} />
    </mesh>
    <FamilyCouch />
    <ChristmasTree position={[-2.95, 0, -1.85]} t={t} />
    <Present position={[-2.0, 0, -0.95]} size={[0.6, 0.45, 0.5]} color="#1E88E5" ribbon="#FFD54F" rotY={0.3} />
    <Present position={[-2.35, 0, -0.35]} size={[0.45, 0.35, 0.45]} color="#D32F2F" ribbon="#FFFFFF" rotY={-0.4} />
    <FairyLights from={[-1.9, 4.75, -2.62]} to={[1.6, 4.75, -2.62]} sag={0.32} n={16} t={t} />
    <SnowWindow position={[4.7, 3.3, -2.66]} t={t} />
    <pointLight position={[-2.4, 3.2, -0.6]} intensity={5} distance={5} color="#FFC870" />
  </group>
);

// ---------- the fireplace wall (Mom's side of the room) ----------
const STOCKINGS: Array<{ name: string; color: string }> = [
  { name: "GRAN", color: "#C62F3A" },
  { name: "DAD", color: "#2E8B57" },
  { name: "MOM", color: "#C62F3A" },
  { name: "MIA", color: "#2E8B57" },
  { name: "LEO", color: "#86CFB3" },
];

const Stocking: React.FC<{ position: V3; color: string; name: string }> = ({ position, color, name }) => (
  <group position={position}>
    <RBox p={[0, -0.35, 0]} s={[0.34, 0.6, 0.12]} color={color} r={0.06} />
    <RBox p={[0.1, -0.68, 0.0]} s={[0.46, 0.24, 0.12]} color={color} r={0.08} />
    <RBox p={[0, -0.02, 0.01]} s={[0.42, 0.16, 0.15]} color="#FFFFFF" r={0.05} />
    <TextPlane text={name} p={[0, -0.02, 0.09]} w={0.4} h={0.13} color="#B71C1C" />
  </group>
);

export const FireplaceWall: React.FC<{ t?: number }> = ({ t = 0 }) => {
  const flame = 0.8 + 0.2 * Math.sin(t * 11) * Math.sin(t * 7.3 + 1);
  return (
    <group>
      <BackWall z={-2.4} />
      <Floor />
      {/* fireplace */}
      <group position={[0.15, 0, -2.2]}>
        <RBox p={[0, 1.15, 0]} s={[3.0, 2.3, 0.5]} color="#B5563F" r={0.05} />
        <RBox p={[0, 0.82, 0.22]} s={[1.6, 1.3, 0.12]} color="#2B1A14" r={0.04} cast={false} />
        <RBox p={[0, 2.38, 0.12]} s={[3.4, 0.18, 0.8]} color={TRIM} r={0.04} />
        {/* logs and fire */}
        <RBox p={[-0.2, 0.32, 0.3]} s={[0.8, 0.18, 0.18]} rot={[0, 0.3, 0]} color="#6D4527" r={0.06} />
        <RBox p={[0.2, 0.32, 0.3]} s={[0.8, 0.18, 0.18]} rot={[0, -0.3, 0]} color="#5D3A20" r={0.06} />
        {[-0.22, 0.0, 0.22].map((x, i) => (
          <mesh key={i} position={[x, 0.62 + (i === 1 ? 0.06 : 0), 0.32]} scale={[1, flame * (i === 1 ? 1.25 : 1), 1]}>
            <coneGeometry args={[0.15, 0.55, 6]} />
            <Mat color={i === 1 ? "#FFD54F" : "#FF8A3D"} ei={0.9} rough={0.5} />
          </mesh>
        ))}
        <pointLight position={[0, 0.8, 0.9]} intensity={3.5 * flame} distance={4} color="#FFB060" />
        {STOCKINGS.map((s, i) => (
          <Stocking key={s.name} position={[-1.3 + i * 0.65, 2.25, 0.45]} color={s.color} name={s.name} />
        ))}
        <Garland from={[-1.65, 2.55, 0.5]} to={[1.65, 2.55, 0.5]} sag={0.12} n={16} />
      </group>
      {/* wreath */}
      <group position={[-1.9, 3.95, -2.35]}>
        <mesh>
          <torusGeometry args={[0.42, 0.14, 6, 14]} />
          <Mat color="#2A7046" />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[Math.sin(i) * 0.42, Math.cos(i) * 0.42, 0.12]}>
            <icosahedronGeometry args={[0.05, 0]} />
            <Mat color="#D32F2F" />
          </mesh>
        ))}
        <group position={[0, -0.42, 0.14]}>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.11, 0, 0]} rotation={[0, 0, sd * Math.PI / 2]} scale={[1, 1.1, 0.5]}>
              <coneGeometry args={[0.1, 0.22, 5]} />
              <Mat color="#D32F2F" />
            </mesh>
          ))}
        </group>
      </group>
      <ChristmasTree position={[2.6, 0, -1.6]} t={t} scale={0.9} />
    </group>
  );
};

// ---------- Mom's tablet (held up to take the photo; we see its back) ----------
export const Tablet: React.FC<{ position: V3; rotation?: V3; flash?: number }> = ({ position, rotation = [0, 0, 0], flash = 0 }) => (
  <group position={position} rotation={rotation}>
    <RBox p={[0, 0, 0]} s={[0.95, 0.68, 0.05]} color="#E7A1B5" r={0.05} />
    <RBox p={[0, 0, -0.012]} s={[0.88, 0.61, 0.04]} color="#2D3748" r={0.04} cast={false} />
    <mesh position={[-0.36, 0.24, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.02, 12]} />
      <Mat color="#1A202C" />
    </mesh>
    <mesh position={[-0.24, 0.26, 0.03]}>
      <circleGeometry args={[0.025, 8]} />
      <meshStandardMaterial color="#FFF8E1" emissive="#FFF8E1" emissiveIntensity={0.4 + flash * 3} />
    </mesh>
  </group>
);
