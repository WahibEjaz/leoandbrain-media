import React, { useMemo } from "react";
import { RBox, TextPlane } from "./CallSets";
import { V3 } from "../characters/rig";

// Sets and props for Ep09 (the week after Christmas, Mom's leftovers box): Leo's kitchen with a stove,
// a smoke alarm and leftover Christmas bits, Mom's front door in daylight, food boxes with lids,
// a lonely chicken nugget, a burnt "lasagna" brick, pan flames and smoke puffs.

const Mat: React.FC<{ color: string; ei?: number; rough?: number }> = ({ color, ei = 0, rough = 0.85 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} emissive={ei ? color : "#000000"} emissiveIntensity={ei} />
);

const rnd = (i: number, k: number) => {
  const x = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- food box (a clear plastic tub with a coloured snap lid) ----------
export const BOX = { w: 0.92, h: 0.34, d: 0.64 };
export type BoxFill = "empty" | "nugget" | "brick" | "food";
const FOOD = [
  { base: "#F3E3BE", top: "#E9D29F", bits: "#7FB24A" }, // rice with peas
  { base: "#C8452C", top: "#E0623F", bits: "#F2D16B" }, // pasta in sauce
  { base: "#E89A3C", top: "#F0B25A", bits: "#FFF3D6" }, // curry
  { base: "#6FA84B", top: "#8BC15F", bits: "#E8473B" }, // salad
  { base: "#B5652F", top: "#C97C43", bits: "#F6E7C1" }, // roast and potatoes
];

export const Nugget: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow scale={[1.25, 0.62, 0.95]}>
      <icosahedronGeometry args={[0.13, 1]} />
      <Mat color="#D99A3A" />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[(rnd(i, 1) - 0.5) * 0.22, 0.06, (rnd(i, 2) - 0.5) * 0.14]} scale={0.35}>
        <icosahedronGeometry args={[0.06, 0]} />
        <Mat color="#E8B356" />
      </mesh>
    ))}
  </group>
);

// the burnt lasagna: a black, cracked brick with a few embers
export const Brick: React.FC<{ position?: V3; rotation?: V3; scale?: number; ember?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, ember = 0.6 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <RBox p={[0, 0, 0]} s={[0.74, 0.24, 0.5]} color="#211C1A" r={0.05} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <mesh key={i} position={[(rnd(i, 3) - 0.5) * 0.6, 0.12, (rnd(i, 4) - 0.5) * 0.36]} scale={[1, 0.5, 1]}>
        <icosahedronGeometry args={[0.07 + rnd(i, 5) * 0.05, 0]} />
        <Mat color={i % 2 ? "#2B2522" : "#161210"} />
      </mesh>
    ))}
    {[0, 1, 2].map((i) => (
      <mesh key={`e${i}`} position={[(rnd(i, 6) - 0.5) * 0.5, 0.125, (rnd(i, 7) - 0.5) * 0.3]}>
        <sphereGeometry args={[0.025, 6, 4]} />
        <meshStandardMaterial color="#FF6A1A" emissive="#FF4A00" emissiveIntensity={ember * 2} />
      </mesh>
    ))}
  </group>
);

type BoxProps = {
  position?: V3;
  rotation?: V3;
  scale?: number;
  lid?: number; // 0 shut .. 1 flipped open (hinged at the back)
  fill?: BoxFill;
  food?: number; // which food (index into FOOD)
  lidColor?: string;
  label?: string | null;
  noLid?: boolean;
};
// a clear plastic tub with half see-through walls, so what is inside (or nothing) reads at phone size
export const GlassBox: React.FC<BoxProps> = (p) => {
  const { w, h, d } = BOX;
  const { position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, lid = 0, fill = "empty", food = 0, lidColor = "#3D7FE0", label = "MOM", noLid = false } = p;
  const f = FOOD[food % FOOD.length];
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {fill === "nugget" ? <Nugget position={[0.05, -h / 2 + 0.07, 0.02]} rotation={[0, 0.5, 0]} scale={1.15} /> : null}
      {fill === "brick" ? <Brick position={[0, -h / 2 + 0.14, 0]} /> : null}
      {fill === "food" ? (
        <group>
          <RBox p={[0, -h / 2 + 0.12, 0]} s={[w - 0.08, 0.22, d - 0.08]} color={f.base} r={0.04} cast={false} />
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[(rnd(i + food * 7, 1) - 0.5) * (w - 0.25), -h / 2 + 0.24, (rnd(i + food * 7, 2) - 0.5) * (d - 0.25)]} scale={[1, 0.6, 1]}>
              <icosahedronGeometry args={[0.07 + rnd(i, 3) * 0.04, 0]} />
              <Mat color={i % 2 ? f.bits : f.top} />
            </mesh>
          ))}
        </group>
      ) : null}
      {/* floor of the tub */}
      <mesh position={[0, -h / 2 + 0.012, 0]} receiveShadow>
        <boxGeometry args={[w - 0.03, 0.024, d - 0.03]} />
        <meshStandardMaterial color="#D3E4F0" roughness={0.4} />
      </mesh>
      {/* walls: frosted, half see-through */}
      {(
        [
          [[0, 0, d / 2 - 0.012], [w, h, 0.024]],
          [[0, 0, -d / 2 + 0.012], [w, h, 0.024]],
          [[w / 2 - 0.012, 0, 0], [0.024, h, d]],
          [[-w / 2 + 0.012, 0, 0], [0.024, h, d]],
        ] as [V3, V3][]
      ).map(([pp, ss], i) => (
        <mesh key={i} position={pp}>
          <boxGeometry args={ss} />
          <meshStandardMaterial color="#E4F1FA" roughness={0.25} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      ))}
      {/* rim */}
      <RBox p={[0, h / 2 - 0.015, d / 2 - 0.015]} s={[w, 0.03, 0.03]} color="#CFE2EF" r={0.01} cast={false} />
      <RBox p={[0, h / 2 - 0.015, -d / 2 + 0.015]} s={[w, 0.03, 0.03]} color="#CFE2EF" r={0.01} cast={false} />
      <RBox p={[w / 2 - 0.015, h / 2 - 0.015, 0]} s={[0.03, 0.03, d]} color="#CFE2EF" r={0.01} cast={false} />
      <RBox p={[-w / 2 + 0.015, h / 2 - 0.015, 0]} s={[0.03, 0.03, d]} color="#CFE2EF" r={0.01} cast={false} />
      {label ? (
        <group position={[0, -0.02, d / 2 + 0.004]}>
          <mesh>
            <planeGeometry args={[0.5, 0.17]} />
            <meshStandardMaterial color="#F2E3B3" roughness={0.9} />
          </mesh>
          <TextPlane text={label} p={[0, 0, 0.003]} w={0.46} h={0.15} color="#1E2A44" weight={900} />
        </group>
      ) : null}
      {noLid ? null : (
        <group position={[0, h / 2, -d / 2]} rotation={[-lid * 1.95, 0, 0]}>
          <RBox p={[0, 0.03, d / 2]} s={[w + 0.06, 0.07, d + 0.06]} color={lidColor} r={0.03} />
          <RBox p={[0, 0.075, d / 2]} s={[w - 0.2, 0.03, d - 0.2]} color={lidColor} r={0.02} cast={false} />
        </group>
      )}
    </group>
  );
};

// ---------- pan, flames and smoke ----------
export const FryingPan: React.FC<{ position?: V3; rotation?: V3; scale?: number; brick?: boolean }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, brick = false }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow>
      <cylinderGeometry args={[0.5, 0.42, 0.1, 18]} />
      <Mat color="#2E3440" rough={0.6} />
    </mesh>
    <mesh position={[0, 0.051, 0]}>
      <cylinderGeometry args={[0.45, 0.45, 0.01, 18]} />
      <Mat color="#3B4252" rough={0.5} />
    </mesh>
    {/* handle (points to +x) */}
    <RBox p={[0.82, 0.03, 0]} s={[0.66, 0.07, 0.12]} color="#1F232B" r={0.03} />
    {brick ? <Brick position={[0, 0.16, 0]} scale={0.95} /> : null}
  </group>
);

export const Flames: React.FC<{ position: V3; t: number; k: number; scale?: number }> = ({ position, t, k, scale = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <group position={position} scale={scale}>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const r = i === 0 ? 0 : 0.22 + rnd(i, 1) * 0.12;
        const fl = 0.75 + 0.35 * Math.sin(t * (18 + i * 3) + i * 1.7);
        const hgt = (0.55 + rnd(i, 2) * 0.55) * fl * k * (i === 0 ? 1.5 : 1);
        return (
          <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]}>
            <mesh position={[0, hgt / 2, 0]} rotation={[0, 0, Math.sin(t * 9 + i) * 0.15]}>
              <coneGeometry args={[0.16 * (0.7 + k * 0.3), hgt, 6]} />
              <meshStandardMaterial color="#FF7A1A" emissive="#FF5A00" emissiveIntensity={1.2} flatShading />
            </mesh>
            <mesh position={[0, hgt * 0.32, 0.02]}>
              <coneGeometry args={[0.09, hgt * 0.62, 6]} />
              <meshStandardMaterial color="#FFD54F" emissive="#FFC107" emissiveIntensity={1.4} flatShading />
            </mesh>
          </group>
        );
      })}
      <pointLight position={[0, 0.6, 0.4]} color="#FF8A2A" intensity={6 * k} distance={6} decay={1.6} />
    </group>
  );
};

// grey puffs that rise, grow and fade
export const SmokePuffs: React.FC<{ origin: V3; t: number; t0: number; t1?: number; n?: number; rise?: number; dark?: number; seed?: number; spread?: number; life?: number }> = ({
  origin,
  t,
  t0,
  t1 = 99,
  n = 10,
  rise = 1.6,
  dark = 0.4,
  seed = 1,
  spread = 0.5,
  life = 1.1,
}) => {
  if (t < t0) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const span = Math.max(0.15, Math.min(t1 - t0, 3));
    const born = t0 + (i / n) * span * 0.9 + rnd(i + seed, 1) * span * 0.1;
    const g = (t - born) / life;
    if (g < 0 || g > 1 || born > t1) continue;
    const x = origin[0] + (rnd(i + seed, 2) - 0.5) * spread + Math.sin(g * 3 + i) * 0.15 * g;
    const y = origin[1] + g * rise;
    const z = origin[2] + (rnd(i + seed, 3) - 0.5) * spread * 0.6;
    const s = 0.18 + g * 0.45 + rnd(i + seed, 4) * 0.1;
    const shade = Math.round(70 + (1 - dark) * 120 + rnd(i, 5) * 20);
    out.push(
      <mesh key={i} position={[x, y, z]} scale={s}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={`rgb(${shade},${shade},${shade + 6})`} flatShading roughness={1} transparent opacity={0.85 * (1 - g) ** 0.8} depthWrite={false} />
      </mesh>,
    );
  }
  return <group>{out}</group>;
};

export const SmokeAlarm: React.FC<{ position: V3; t: number; on: boolean }> = ({ position, t, on }) => {
  const blink = on && Math.sin(t * Math.PI * 6) > 0;
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.32, 0.34, 0.12, 16]} />
        <Mat color="#F4F4F0" />
      </mesh>
      <mesh position={[0, 0, 0.065]}>
        <circleGeometry args={[0.2, 16]} />
        <Mat color="#E2E2DC" />
      </mesh>
      <mesh position={[0.17, -0.12, 0.07]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshStandardMaterial color={blink ? "#FF2020" : "#7A2020"} emissive={blink ? "#FF0000" : "#000000"} emissiveIntensity={blink ? 2.5 : 0} />
      </mesh>
      {blink ? <pointLight position={[0, -0.2, 0.4]} color="#FF2020" intensity={3} distance={4} decay={1.5} /> : null}
    </group>
  );
};

// ---------- Leo's kitchen ----------
const Poinsettia: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.16, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.15, 0.32, 10]} />
      <Mat color="#C9A227" />
    </mesh>
    {Array.from({ length: 7 }).map((_, i) => {
      const a = (i / 7) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.17, 0.45 + (i % 2) * 0.06, Math.sin(a) * 0.17]} rotation={[0.6 * Math.sin(a), a, 0.6 * Math.cos(a)]} scale={[1, 0.35, 0.6]}>
          <icosahedronGeometry args={[0.16, 0]} />
          <Mat color={i % 3 === 2 ? "#2E7D4F" : "#D62F3A"} />
        </mesh>
      );
    })}
    <mesh position={[0, 0.5, 0]}>
      <icosahedronGeometry args={[0.06, 0]} />
      <Mat color="#F6C343" />
    </mesh>
  </group>
);

const Tinsel: React.FC<{ y: number; x0: number; x1: number; z: number }> = ({ y, x0, x1, z }) => {
  const n = Math.round((x1 - x0) / 0.16);
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + (i / (n - 1)) * (x1 - x0);
        const sag = Math.sin(((i % 9) / 8) * Math.PI) * 0.18;
        return (
          <mesh key={i} position={[x, y - sag, z]} rotation={[i, i * 0.7, 0]}>
            <icosahedronGeometry args={[0.07, 0]} />
            <Mat color={["#E3262E", "#2E9E5B", "#F6C343"][i % 3]} ei={0.15} />
          </mesh>
        );
      })}
    </group>
  );
};

export const KITCHEN = { wallZ: -1.7, counterY: 1.95, counterZ: -1.05, stoveX: 1.55 };

export const LeoKitchen: React.FC<{ t: number; alarm?: boolean; pan?: boolean }> = ({ t, alarm = false, pan = true }) => {
  const { wallZ: wz, counterY: cy, counterZ: cz, stoveX: sx } = KITCHEN;
  return (
    <group>
      {/* wall and floor */}
      <mesh position={[0, 5, wz]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial color="#4F8DEA" roughness={0.95} />
      </mesh>
      {Array.from({ length: 12 }).map((_, i) =>
        Array.from({ length: 8 }).map((__, j) => (
          <mesh key={`${i}-${j}`} position={[-6.6 + i * 1.2, 0, wz + 0.6 + j * 1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[1.2, 1.2]} />
            <meshStandardMaterial color={(i + j) % 2 ? "#F4EFE6" : "#E2D8C8"} roughness={0.9} />
          </mesh>
        )),
      )}
      {/* splashback tiles behind the counter */}
      <mesh position={[0, cy + 0.85, wz + 0.02]}>
        <planeGeometry args={[9, 1.7]} />
        <meshStandardMaterial color="#EAF2FB" roughness={0.6} />
      </mesh>
      {Array.from({ length: 23 }).map((_, i) => (
        <mesh key={`g${i}`} position={[-4.4 + i * 0.4, cy + 0.85, wz + 0.03]}>
          <planeGeometry args={[0.02, 1.7]} />
          <meshStandardMaterial color="#C9D8EA" />
        </mesh>
      ))}
      {/* base cabinets and worktop */}
      <RBox p={[0, cy / 2, cz]} s={[8.4, cy - 0.06, 1.2]} color="#F7F4EE" r={0.04} />
      {[-3.2, -2.0, -0.8, 0.4].map((x) => (
        <group key={x}>
          <RBox p={[x, cy / 2 + 0.05, cz + 0.61]} s={[1.1, cy - 0.35, 0.04]} color="#FFFFFF" r={0.02} cast={false} />
          <RBox p={[x + 0.38, cy - 0.35, cz + 0.65]} s={[0.06, 0.32, 0.05]} color="#8ED1C0" r={0.02} cast={false} />
        </group>
      ))}
      <RBox p={[0, cy, cz]} s={[8.6, 0.1, 1.32]} color="#C8955F" r={0.03} />
      {/* oven under the hob */}
      <RBox p={[sx, cy / 2, cz + 0.62]} s={[1.3, cy - 0.3, 0.06]} color="#2E3440" r={0.03} cast={false} />
      <mesh position={[sx, cy / 2 + 0.05, cz + 0.66]}>
        <planeGeometry args={[0.9, 0.55]} />
        <meshStandardMaterial color="#5A6270" emissive="#3A2A1A" emissiveIntensity={0.2} />
      </mesh>
      <RBox p={[sx, cy - 0.32, cz + 0.68]} s={[0.9, 0.06, 0.06]} color="#C9CED6" r={0.02} cast={false} />
      {/* hob */}
      <RBox p={[sx, cy + 0.07, cz]} s={[1.3, 0.05, 0.95]} color="#1E2128" r={0.02} />
      {[-0.32, 0.32].map((dx) => (
        <mesh key={dx} position={[sx + dx, cy + 0.1, cz + 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.13, 0.2, 14]} />
          <meshStandardMaterial color="#5A5F6A" />
        </mesh>
      ))}
      {/* knobs */}
      {[-0.45, -0.15, 0.15, 0.45].map((dx) => (
        <mesh key={dx} position={[sx + dx, cy - 0.12, cz + 0.68]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.05, 10]} />
          <Mat color="#E9ECEF" />
        </mesh>
      ))}
      {pan ? <FryingPan position={[sx - 0.1, cy + 0.15, cz + 0.15]} rotation={[0, 0.35, 0]} scale={0.9} /> : null}
      {/* range hood */}
      <RBox p={[sx, 5.0, wz + 0.45]} s={[1.4, 0.5, 0.85]} color="#C9CED6" r={0.05} />
      <RBox p={[sx, 5.8, wz + 0.25]} s={[0.55, 1.2, 0.45]} color="#BFC5CE" r={0.04} />
      {/* upper cabinets */}
      {[-3.0, -1.8, -0.6].map((x) => (
        <group key={x}>
          <RBox p={[x, 5.15, wz + 0.3]} s={[1.12, 1.4, 0.55]} color="#F7F4EE" r={0.04} />
          <RBox p={[x + 0.4, 4.7, wz + 0.6]} s={[0.05, 0.28, 0.05]} color="#8ED1C0" r={0.02} cast={false} />
        </group>
      ))}
      <Tinsel y={4.42} x0={-3.55} x1={-0.05} z={wz + 0.62} />
      {/* window on the right of the hood, snowy garden outside */}
      <group position={[3.4, 4.35, wz + 0.04]}>
        <RBox p={[0, 0, 0]} s={[1.6, 1.5, 0.08]} color="#FFFFFF" r={0.03} cast={false} />
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.42, 1.32]} />
          <meshStandardMaterial color="#BFE3FF" emissive="#BFE3FF" emissiveIntensity={0.2} />
        </mesh>
        <mesh position={[0, -0.45, 0.05]}>
          <planeGeometry args={[1.42, 0.4]} />
          <meshStandardMaterial color="#F4F7FB" emissive="#F4F7FB" emissiveIntensity={0.2} />
        </mesh>
        <RBox p={[0, 0, 0.06]} s={[0.05, 1.32, 0.03]} color="#FFFFFF" r={0.01} cast={false} />
      </group>
      {/* fridge on the left with a Christmas card and magnets */}
      <RBox p={[-4.9, 2.9, -0.95]} s={[1.5, 5.8, 1.35]} color="#F1F3F5" r={0.12} />
      <RBox p={[-4.35, 3.6, -0.26]} s={[0.06, 1.0, 0.06]} color="#ADB5BD" r={0.02} cast={false} />
      <group position={[-4.85, 4.0, -0.26]} rotation={[0, 0, 0.06]}>
        <RBox p={[0, 0, 0]} s={[0.55, 0.7, 0.02]} color="#C62F3A" r={0.01} cast={false} />
        <mesh position={[0, 0.02, 0.015]}>
          <coneGeometry args={[0.17, 0.38, 3]} />
          <meshStandardMaterial color="#2E9E5B" />
        </mesh>
        <mesh position={[0, 0.24, 0.02]}>
          <circleGeometry args={[0.035, 5]} />
          <meshStandardMaterial color="#F6C343" />
        </mesh>
      </group>
      {/* counter bits: poinsettia, a tin of leftover cookies, a tea towel */}
      <Poinsettia position={[-2.6, cy + 0.05, cz]} />
      <group position={[-1.6, cy + 0.05, cz - 0.1]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.28, 16]} />
          <Mat color="#1F5E9E" />
        </mesh>
        <mesh position={[0, 0.285, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.03, 16]} />
          <Mat color="#E3262E" />
        </mesh>
      </group>
      <RBox p={[sx + 0.38, cy - 0.45, cz + 0.72]} s={[0.36, 0.6, 0.02]} color="#E3262E" r={0.01} cast={false} />
      <SmokeAlarm position={[0.2, 6.15, wz + 0.08]} t={t} on={alarm} />
    </group>
  );
};

// ---------- Mom's front door in daylight ----------
export const MOMDOOR = { doorX: 1.0, wallZ: -0.4, doorW: 1.7, doorH: 5.0, wallTop: 7.2 };

const Wreath: React.FC = () => (
  <group>
    {Array.from({ length: 14 }).map((_, i) => {
      const a = (i / 14) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.02]} rotation={[0, 0, a]}>
          <icosahedronGeometry args={[0.17, 0]} />
          <Mat color={i % 2 ? "#2E7D4F" : "#256B42"} />
        </mesh>
      );
    })}
    {[0.6, 2.2, 3.9, 5.1].map((a, i) => (
      <mesh key={i} position={[Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0.16]}>
        <sphereGeometry args={[0.055, 8, 6]} />
        <Mat color="#E3262E" />
      </mesh>
    ))}
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.13, -0.42, 0.14]} rotation={[0, 0, sd * -0.5]} scale={[1, 0.6, 0.5]}>
        <icosahedronGeometry args={[0.13, 0]} />
        <Mat color="#E3262E" />
      </mesh>
    ))}
  </group>
);

export const MomDoorstep: React.FC<{ open?: number }> = ({ open = 1 }) => {
  const { doorX: dx, wallZ: wz, doorW: W, doorH: H, wallTop: top } = MOMDOOR;
  const left = dx - W / 2;
  const right = dx + W / 2;
  const wall = "#F0DDBA";
  const board = "#E2CBA2";
  const bricks = useMemo(() => {
    const out: { p: V3; c: string }[] = [];
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 26; i++) out.push({ p: [-7 + i * 0.56 + (r % 2) * 0.28, 0.2 + r * 0.26, wz + 0.04], c: rnd(i, r) > 0.5 ? "#B5523B" : "#A84A35" });
    return out;
  }, [wz]);
  return (
    <group>
      {/* hallway behind the door */}
      <mesh position={[dx, 3, wz - 2.6]}>
        <planeGeometry args={[4, 7]} />
        <meshStandardMaterial color="#F7D9A7" roughness={0.95} />
      </mesh>
      <mesh position={[dx, 0.01, wz - 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, 2.6]} />
        <meshStandardMaterial color="#B9875A" roughness={0.9} />
      </mesh>
      <group position={[dx + 0.3, 3.9, wz - 2.55]}>
        <RBox p={[0, 0, 0]} s={[0.9, 0.7, 0.05]} color="#8A5A3B" r={0.02} cast={false} />
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.72, 0.52]} />
          <meshStandardMaterial color="#9AD0EC" />
        </mesh>
        <mesh position={[0.05, -0.12, 0.035]}>
          <circleGeometry args={[0.16, 3]} />
          <meshStandardMaterial color="#6FA84B" />
        </mesh>
      </group>
      {/* wall in pieces round the doorway */}
      <RBox p={[(left - 7) / 2, top / 2, wz - 0.15]} s={[left + 7, top, 0.3]} color={wall} r={0.01} cast={false} />
      <RBox p={[(right + 7) / 2, top / 2, wz - 0.15]} s={[7 - right, top, 0.3]} color={wall} r={0.01} cast={false} />
      <RBox p={[dx, (H + top) / 2, wz - 0.15]} s={[W, top - H, 0.3]} color={wall} r={0.01} cast={false} />
      {Array.from({ length: 14 }).map((_, i) => (
        <React.Fragment key={i}>
          <RBox p={[(left - 7) / 2, 1.0 + i * 0.48, wz + 0.02]} s={[left + 7, 0.05, 0.04]} color={board} r={0.01} cast={false} />
          <RBox p={[(right + 7) / 2, 1.0 + i * 0.48, wz + 0.02]} s={[7 - right, 0.05, 0.04]} color={board} r={0.01} cast={false} />
        </React.Fragment>
      ))}
      {bricks.map((b, i) => (b.p[0] > left - 0.3 && b.p[0] < right + 0.3 ? null : <RBox key={i} p={b.p} s={[0.52, 0.22, 0.06]} color={b.c} r={0.01} cast={false} />))}
      {/* door frame */}
      <RBox p={[left - 0.08, H / 2, wz + 0.05]} s={[0.16, H + 0.1, 0.2]} color="#FFFFFF" r={0.02} />
      <RBox p={[right + 0.08, H / 2, wz + 0.05]} s={[0.16, H + 0.1, 0.2]} color="#FFFFFF" r={0.02} />
      <RBox p={[dx, H + 0.1, wz + 0.05]} s={[W + 0.32, 0.2, 0.2]} color="#FFFFFF" r={0.02} />
      {/* the door (teal), hinged on the right, swung inside */}
      <group position={[right, 0, wz - 0.1]} rotation={[0, -open * 1.4, 0]}>
        <group position={[-W / 2, 0, 0]}>
          <RBox p={[0, H / 2, 0]} s={[W - 0.04, H - 0.04, 0.12]} color="#2F8F83" r={0.03} />
          <RBox p={[0, H * 0.72, 0.07]} s={[W - 0.5, 1.5, 0.03]} color="#287A70" r={0.02} />
          <RBox p={[0, H * 0.25, 0.07]} s={[W - 0.5, 1.4, 0.03]} color="#287A70" r={0.02} />
          <mesh position={[-W / 2 + 0.22, 2.45, 0.12]}>
            <sphereGeometry args={[0.09, 8, 6]} />
            <Mat color="#F6C343" />
          </mesh>
          <group position={[0, 3.6, 0.1]}>
            <Wreath />
          </group>
        </group>
      </group>
      {/* step and doormat */}
      <RBox p={[dx, 0.06, wz + 0.7]} s={[W + 1.0, 0.12, 1.2]} color="#CFC7BC" r={0.03} cast={false} />
      <RBox p={[dx, 0.14, wz + 0.75]} s={[1.4, 0.04, 0.8]} color="#A0522D" r={0.02} cast={false} />
      <TextPlane text="HOME" p={[dx, 0.165, wz + 0.75]} w={1.1} h={0.4} color="#F6E7C1" rot={[-Math.PI / 2, 0, 0]} />
      {/* front path / porch floor */}
      <mesh position={[0, 0.0, 3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 8]} />
        <meshStandardMaterial color="#D9D1C4" roughness={0.95} />
      </mesh>
      {/* window with curtains on the left */}
      <group position={[-2.6, 3.9, wz + 0.04]}>
        <RBox p={[0, 0, 0]} s={[1.9, 1.8, 0.1]} color="#FFFFFF" r={0.03} cast={false} />
        <mesh position={[0, 0, 0.055]}>
          <planeGeometry args={[1.7, 1.6]} />
          <meshStandardMaterial color="#FBE7C6" emissive="#FBE7C6" emissiveIntensity={0.25} />
        </mesh>
        {[-1, 1].map((sd) => (
          <RBox key={sd} p={[sd * 0.62, 0, 0.08]} s={[0.42, 1.6, 0.04]} color="#E37B8C" r={0.02} cast={false} />
        ))}
        <RBox p={[0, -0.98, 0.18]} s={[2.1, 0.12, 0.35]} color="#FFFFFF" r={0.02} />
        {/* window box flowers */}
        <RBox p={[0, -1.15, 0.25]} s={[1.8, 0.28, 0.35]} color="#8A5A3B" r={0.02} />
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} position={[-0.75 + i * 0.25, -0.92, 0.28]}>
            <icosahedronGeometry args={[0.11, 0]} />
            <Mat color={i % 2 ? "#E3262E" : "#2E7D4F"} />
          </mesh>
        ))}
      </group>
      {/* potted plant beside the door */}
      <group position={[right + 0.75, 0, wz + 0.45]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.24, 0.7, 12]} />
          <Mat color="#C8693B" />
        </mesh>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} position={[(rnd(i, 1) - 0.5) * 0.35, 0.95 + rnd(i, 2) * 0.45, (rnd(i, 3) - 0.5) * 0.3]}>
            <icosahedronGeometry args={[0.26, 0]} />
            <Mat color={i % 2 ? "#3F8F4F" : "#2F7A40"} />
          </mesh>
        ))}
      </group>
      {/* house number */}
      <TextPlane text="12" p={[right + 0.75, 4.2, wz + 0.04]} w={0.5} h={0.4} color="#2F3A4A" bg="#FFFFFF" />
    </group>
  );
};
