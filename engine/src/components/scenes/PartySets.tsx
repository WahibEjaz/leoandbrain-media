import React, { useMemo } from "react";
import * as THREE from "three";
import { RBox, TextPlane } from "./CallSets";
import { noisy, Practical } from "./Cinematic";
import { V3 } from "../characters/rig";

// Sets and props for Ep11 (New Year's Eve, the midnight countdown): a friend's flat at a house party.
// Back wall at z -3 with a big night window in the middle, the host's TV clock on the wall to the right,
// a HAPPY NEW YEAR banner, gold and black balloons, string lights, a floor lamp, a snack table on the left,
// a tall potted cactus wearing a party hat, a big fluffy dog and falling confetti.
// Same matte low-poly look as the other sets; set surfaces use the cinematic noisy() materials.

const Mat: React.FC<{ color: string; ei?: number; rough?: number; metal?: number }> = ({ color, ei = 0, rough = 0.85, metal = 0 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={metal} emissive={ei ? color : "#000000"} emissiveIntensity={ei} />
);
const Glow: React.FC<{ color: string; k?: number }> = ({ color, k = 2.2 }) => <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(k)} toneMapped={false} />;

export const PARTY = { wallZ: -3.0, winX: 1.45, winY0: 1.7, winY1: 5.5, tvX: 2.95, tvY: 4.6, tableX: -4.1, tableZ: -1.75 };

// set materials, made once (cinematic effects 1, 3, 5)
const M = {
  wall: noisy("#4A63C9", { amount: 0.06, scale: 1.4, rough: [0.75, 0.95] }),
  floor: noisy("#B98251", { amount: 0.22, scale: 1.8, rough: [0.4, 0.8], bump: 0.25 }),
  rug: noisy("#F1E4CF", { amount: 0.1, scale: 3, rough: [0.9, 1.0], bump: 0.3 }),
  pot: noisy("#C8663B", { amount: 0.2, scale: 4, rough: [0.6, 0.95], bump: 0.4 }),
  cactus: noisy("#3E9A57", { amount: 0.16, scale: 5, rough: [0.5, 0.85], bump: 0.2 }),
  table: noisy("#8A5A36", { amount: 0.22, scale: 2.5, rough: [0.35, 0.8], bump: 0.3 }),
  cloth: noisy("#FFFFFF", { amount: 0.04, scale: 3, rough: [0.8, 1.0] }),
  skyline: noisy("#1F2850", { amount: 0.15, scale: 1.2, rough: [0.9, 1.0] }),
};

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- back wall around the window, the window and the night outside ----------
const NightOutside: React.FC = () => {
  const stars = useMemo(() => Array.from({ length: 26 }).map((_, i) => [(rnd(i) - 0.5) * 3.4, 3.2 + rnd(i + 40) * 2.6, -5.9] as V3), []);
  const towers = useMemo(
    () =>
      Array.from({ length: 9 }).map((_, i) => {
        const w = 0.45 + rnd(i + 7) * 0.4;
        const h = 1.2 + rnd(i + 19) * 2.0;
        return { x: -1.8 + i * 0.45 + rnd(i) * 0.15, w, h, z: -5.2 - rnd(i + 3) * 0.4 };
      }),
    [],
  );
  return (
    <group>
      <mesh position={[0, 3.6, -6.0]}>
        <planeGeometry args={[6, 6]} />
        <meshBasicMaterial color="#17204A" toneMapped={false} />
      </mesh>
      {stars.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.018 + rnd(i + 80) * 0.016, 6, 4]} />
          <Glow color="#FFFFFF" k={1.6} />
        </mesh>
      ))}
      <mesh position={[0.85, 4.75, -5.85]}>
        <circleGeometry args={[0.26, 20]} />
        <Glow color="#FFF2C4" k={1.25} />
      </mesh>
      {towers.map((tw, i) => (
        <group key={i} position={[tw.x, 1.5, tw.z]}>
          <mesh position={[0, tw.h / 2, 0]} material={M.skyline}>
            <boxGeometry args={[tw.w, tw.h, 0.3]} />
          </mesh>
          {Array.from({ length: Math.floor(tw.h / 0.32) * 2 }).map((_, k) =>
            rnd(i * 31 + k) > 0.45 ? (
              <mesh key={k} position={[(k % 2 ? 0.1 : -0.1) * tw.w * 1.6, 0.2 + Math.floor(k / 2) * 0.32, 0.16]}>
                <planeGeometry args={[0.07, 0.1]} />
                <Glow color="#FFCF73" k={1.15} />
              </mesh>
            ) : null,
          )}
        </group>
      ))}
    </group>
  );
};

const BackWall: React.FC = () => {
  const { wallZ: z, winX: wx, winY0: y0, winY1: y1 } = PARTY;
  const H = 8.5;
  return (
    <group>
      {/* wall in four pieces around the window */}
      <mesh position={[-(7 + wx) / 2, H / 2, z]} material={M.wall} receiveShadow>
        <boxGeometry args={[7 - wx, H, 0.12]} />
      </mesh>
      <mesh position={[(7 + wx) / 2, H / 2, z]} material={M.wall} receiveShadow>
        <boxGeometry args={[7 - wx, H, 0.12]} />
      </mesh>
      <mesh position={[0, y0 / 2, z]} material={M.wall} receiveShadow>
        <boxGeometry args={[wx * 2, y0, 0.12]} />
      </mesh>
      <mesh position={[0, (y1 + H) / 2, z]} material={M.wall} receiveShadow>
        <boxGeometry args={[wx * 2, H - y1, 0.12]} />
      </mesh>
      {/* skirting */}
      <RBox p={[0, 0.16, z + 0.08]} s={[14, 0.32, 0.06]} color="#F4EEE4" r={0.02} cast={false} />
      {/* window frame, mullions and sill */}
      <RBox p={[0, y0 - 0.06, z + 0.16]} s={[wx * 2 + 0.5, 0.14, 0.36]} color="#FBF7F0" r={0.03} />
      <RBox p={[0, y1 + 0.06, z + 0.08]} s={[wx * 2 + 0.3, 0.14, 0.2]} color="#FBF7F0" r={0.03} />
      {[-1, 1].map((sd) => (
        <RBox key={sd} p={[sd * (wx + 0.07), (y0 + y1) / 2, z + 0.08]} s={[0.14, y1 - y0 + 0.2, 0.2]} color="#FBF7F0" r={0.03} />
      ))}
      <RBox p={[0, (y0 + y1) / 2, z + 0.04]} s={[0.09, y1 - y0, 0.1]} color="#FBF7F0" r={0.02} cast={false} />
      <RBox p={[0, y0 + (y1 - y0) * 0.62, z + 0.04]} s={[wx * 2, 0.09, 0.1]} color="#FBF7F0" r={0.02} cast={false} />
      {/* curtains */}
      {[-1, 1].map((sd) => (
        <group key={`c${sd}`}>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[sd * (wx + 0.3 + k * 0.17), (y0 + y1) / 2 + 0.3, z + 0.22 + (k % 2) * 0.05]} castShadow>
              <cylinderGeometry args={[0.11, 0.13, y1 - y0 + 1.4, 8]} />
              <Mat color={k % 2 ? "#B8273A" : "#C93045"} rough={0.95} />
            </mesh>
          ))}
        </group>
      ))}
      <NightOutside />
    </group>
  );
};

// ---------- string lights (cinematic effect 7: the bulbs glow, two real lights) ----------
const StringLights: React.FC<{ x0: number; x1: number; y: number; z: number; sag?: number; n?: number; t?: number }> = ({ x0, x1, y, z, sag = 0.45, n = 18, t = 0 }) => {
  const cols = ["#FFD27A", "#FFB060", "#FFE7A8"];
  const pts = useMemo(() => {
    const out: V3[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      out.push([x0 + (x1 - x0) * u, y - sag * 4 * u * (1 - u), z]);
    }
    return out;
  }, [x0, x1, y, z, sag]);
  const wire = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 60, 0.012, 4, false), [pts]);
  return (
    <group>
      <mesh geometry={wire}>
        <meshStandardMaterial color="#2C2A28" roughness={0.8} />
      </mesh>
      {Array.from({ length: n }).map((_, i) => {
        const u = (i + 0.5) / n;
        const tw = 0.85 + 0.15 * Math.sin(t * 3 + i * 1.7);
        return (
          <mesh key={i} position={[x0 + (x1 - x0) * u, y - sag * 4 * u * (1 - u) - 0.07, z + 0.02]}>
            <sphereGeometry args={[0.065, 10, 8]} />
            <Glow color={cols[i % 3]} k={2.6 * tw} />
          </mesh>
        );
      })}
      <pointLight position={[(x0 * 3 + x1) / 4, y - sag * 0.7, z + 0.6]} intensity={2.2} distance={5} color="#FFC070" />
      <pointLight position={[(x0 + x1 * 3) / 4, y - sag * 0.7, z + 0.6]} intensity={2.2} distance={5} color="#FFC070" />
    </group>
  );
};

// ---------- HAPPY NEW YEAR pennant banner ----------
const Banner: React.FC<{ y: number; z: number; x0: number; x1: number }> = ({ y, z, x0, x1 }) => {
  const letters = "HAPPY NEW YEAR".split("");
  const n = letters.length;
  const w = (x1 - x0) / n;
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, y + 0.02, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, x1 - x0 + 0.4, 4]} />
        <meshStandardMaterial color="#2C2A28" />
      </mesh>
      {letters.map((ch, i) => {
        const x = x0 + w * (i + 0.5);
        const dy = -0.12 * Math.sin((Math.PI * (i + 0.5)) / n);
        if (ch === " ") return null;
        const gold = i % 2 === 0;
        return (
          <group key={i} position={[x, y + dy, z + 0.02]}>
            <mesh position={[0, -0.27, 0]} rotation={[0, 0, Math.PI]}>
              <circleGeometry args={[0.31, 3]} />
              <Mat color={gold ? "#E8B923" : "#1E1E26"} rough={gold ? 0.35 : 0.8} metal={gold ? 0.35 : 0} />
            </mesh>
            <TextPlane text={ch} p={[0, -0.16, 0.01]} w={0.3} h={0.3} color={gold ? "#1E1E26" : "#F6CF4A"} />
          </group>
        );
      })}
    </group>
  );
};

// ---------- balloons ----------
const Balloon: React.FC<{ p: V3; color: string; t: number; k: number; metal?: boolean }> = ({ p, color, t, k, metal = false }) => {
  const sway = Math.sin(t * 1.3 + k * 2.1) * 0.05;
  return (
    <group position={[p[0] + sway, p[1] + Math.sin(t * 1.7 + k) * 0.03, p[2]]}>
      <mesh scale={[0.34, 0.41, 0.34]} castShadow>
        <icosahedronGeometry args={[1, 2]} />
        <Mat color={color} rough={metal ? 0.28 : 0.55} metal={metal ? 0.55 : 0} />
      </mesh>
      <mesh position={[0, -0.43, 0]}>
        <coneGeometry args={[0.05, 0.07, 5]} />
        <Mat color={color} />
      </mesh>
      <mesh position={[-sway, -1.15, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 1.4, 3]} />
        <meshStandardMaterial color="#E8E2D6" />
      </mesh>
    </group>
  );
};

// ---------- the host's TV clock on the wall ----------
export const TVClock: React.FC<{ text: string; sub?: string; flash?: number }> = ({ text, sub = "COUNTDOWN", flash = 0 }) => {
  const { tvX: x, tvY: y, wallZ: z } = PARTY;
  return (
    <group position={[x, y, z + 0.1]}>
      <RBox p={[0, 0, 0]} s={[1.32, 0.82, 0.08]} color="#111216" r={0.03} />
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[1.22, 0.72]} />
        <meshBasicMaterial color={new THREE.Color(flash > 0 ? "#3A2A6A" : "#0E1636").lerp(new THREE.Color("#FFF2B0"), flash * 0.6)} toneMapped={false} />
      </mesh>
      <TextPlane text={sub} p={[0, 0.25, 0.05]} w={0.8} h={0.12} color="#9FB4FF" weight={700} />
      <TextPlane text={text} p={[0, -0.06, 0.05]} w={1.1} h={0.5} color="#FFD84D" weight={900} />
      <RBox p={[0, -0.47, -0.02]} s={[0.12, 0.12, 0.04]} color="#2A2B30" r={0.02} cast={false} />
      <pointLight position={[0, 0, 0.8]} intensity={1.6} distance={3.2} color="#9FB4FF" />
    </group>
  );
};

// ---------- floor lamp (practical) ----------
const FloorLamp: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.04, 0]}>
      <cylinderGeometry args={[0.3, 0.34, 0.08, 14]} />
      <Mat color="#2C2A28" />
    </mesh>
    <mesh position={[0, 1.8, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 3.5, 6]} />
      <Mat color="#2C2A28" rough={0.5} />
    </mesh>
    <mesh position={[0, 3.6, 0]}>
      <cylinderGeometry args={[0.32, 0.5, 0.55, 14, 1, true]} />
      <meshStandardMaterial color="#FFF0D6" emissive="#FFD9A0" emissiveIntensity={0.9} roughness={0.9} side={2} />
    </mesh>
    <Practical position={[0, 3.45, 0]} color="#FFC880" glow={2.4} energy={2.4} radius={0.08} distance={5} />
  </group>
);

// ---------- snack table ----------
const SnackTable: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 1.2, 0]} material={M.cloth} castShadow receiveShadow>
      <boxGeometry args={[1.9, 0.08, 1.0]} />
    </mesh>
    <mesh position={[0, 0.9, 0.5]} material={M.cloth}>
      <boxGeometry args={[1.9, 0.6, 0.03]} />
    </mesh>
    {[-0.85, 0.85].map((x) =>
      [-0.42, 0.42].map((zz) => (
        <mesh key={`${x}${zz}`} position={[x, 0.6, zz]} material={M.table}>
          <boxGeometry args={[0.08, 1.2, 0.08]} />
        </mesh>
      )),
    )}
    {/* chips bowl */}
    <mesh position={[-0.5, 1.34, 0.05]} castShadow>
      <sphereGeometry args={[0.28, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <meshStandardMaterial color="#E3262E" roughness={0.6} side={2} flatShading />
    </mesh>
    {Array.from({ length: 9 }).map((_, i) => (
      <mesh key={i} position={[-0.5 + (rnd(i) - 0.5) * 0.3, 1.33 + rnd(i + 9) * 0.05, 0.05 + (rnd(i + 3) - 0.5) * 0.3]} rotation={[rnd(i) * 3, rnd(i + 1) * 3, 0]}>
        <circleGeometry args={[0.07, 5]} />
        <meshStandardMaterial color="#F2C14E" side={2} flatShading />
      </mesh>
    ))}
    {/* punch bowl */}
    <mesh position={[0.25, 1.36, -0.1]} castShadow>
      <cylinderGeometry args={[0.3, 0.2, 0.26, 14]} />
      <meshStandardMaterial color="#FFFFFF" transparent opacity={0.55} roughness={0.15} />
    </mesh>
    <mesh position={[0.25, 1.4, -0.1]}>
      <cylinderGeometry args={[0.27, 0.27, 0.02, 14]} />
      <meshStandardMaterial color="#E8507A" roughness={0.2} />
    </mesh>
    {/* cups and a bottle */}
    {[0.65, 0.78, 0.71].map((x, i) => (
      <mesh key={i} position={[x, 1.34, 0.22 - i * 0.18]} castShadow>
        <cylinderGeometry args={[0.07, 0.05, 0.2, 8]} />
        <Mat color={["#E3262E", "#1E88E5", "#E3262E"][i]} />
      </mesh>
    ))}
    <mesh position={[0.62, 1.58, -0.3]} castShadow>
      <cylinderGeometry args={[0.08, 0.09, 0.58, 10]} />
      <meshStandardMaterial color="#2E6B3A" roughness={0.25} />
    </mesh>
    <mesh position={[0.62, 1.9, -0.3]}>
      <cylinderGeometry args={[0.05, 0.08, 0.1, 8]} />
      <Mat color="#E8B923" metal={0.4} rough={0.4} />
    </mesh>
  </group>
);

// ---------- the room ----------
export const PartyRoom: React.FC<{ t: number; tv: string; tvSub?: string; tvFlash?: number }> = ({ t, tv, tvSub, tvFlash = 0 }) => (
  <group>
    <BackWall />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]} material={M.floor} receiveShadow>
      <planeGeometry args={[16, 15]} />
    </mesh>
    <mesh position={[0, 0.012, 1.0]} scale={[1, 1, 0.55]} material={M.rug} receiveShadow>
      <cylinderGeometry args={[3.0, 3.0, 0.02, 26]} />
    </mesh>
    <Banner y={6.35} z={PARTY.wallZ + 0.1} x0={-2.7} x1={2.7} />
    <StringLights x0={-4.6} x1={4.6} y={7.0} z={PARTY.wallZ + 0.15} sag={0.4} n={22} t={t} />
    <TVClock text={tv} sub={tvSub} flash={tvFlash} />
    <TextPlane text="2027" p={[PARTY.tvX, 5.55, PARTY.wallZ + 0.1]} w={1.2} h={0.5} color="#E8B923" />
    {/* balloon clusters */}
    <Balloon p={[-2.4, 4.9, -2.55]} color="#E8B923" t={t} k={0} metal />
    <Balloon p={[-2.0, 5.3, -2.65]} color="#1E1E26" t={t} k={1} />
    <Balloon p={[-2.75, 5.35, -2.7]} color="#D9DDE6" t={t} k={2} metal />
    <Balloon p={[4.75, 5.0, -2.55]} color="#1E1E26" t={t} k={3} />
    <Balloon p={[5.15, 5.4, -2.65]} color="#E8B923" t={t} k={4} metal />
    <FloorLamp position={[-2.8, 0, -2.45]} />
    <SnackTable position={[PARTY.tableX, 0, PARTY.tableZ]} />
    {/* a picture on the right wall section */}
    <RBox p={[4.3, 3.6, PARTY.wallZ + 0.08]} s={[0.9, 1.15, 0.06]} color="#FBF7F0" r={0.03} />
    <RBox p={[4.3, 3.6, PARTY.wallZ + 0.12]} s={[0.72, 0.97, 0.02]} color="#FF8FB1" r={0.02} cast={false} />
  </group>
);

// ---------- the cactus (in a pot, wearing a tiny party hat). Origin on the floor. ----------
export const Cactus: React.FC<{ position: V3; squash?: number }> = ({ position, squash = 0 }) => {
  const spikes = useMemo(() => {
    const out: Array<{ p: V3; r: V3 }> = [];
    let k = 0;
    // trunk: 8 ribs
    for (let rib = 0; rib < 8; rib++) {
      const a = (rib / 8) * Math.PI * 2 + 0.2;
      for (let j = 0; j < 4; j++) {
        const y = 1.0 + j * 0.38 + (rib % 2) * 0.18;
        out.push({ p: [Math.sin(a) * 0.34, y, Math.cos(a) * 0.34], r: [Math.PI / 2, a, 0] });
        k++;
      }
    }
    return out;
  }, []);
  const s = 1 + squash * 0.05;
  return (
    <group position={position}>
      {/* pot */}
      <mesh position={[0, 0.38, 0]} material={M.pot} castShadow receiveShadow>
        <cylinderGeometry args={[0.52, 0.4, 0.76, 12]} />
      </mesh>
      <mesh position={[0, 0.8, 0]} material={M.pot} castShadow>
        <cylinderGeometry args={[0.58, 0.56, 0.14, 12]} />
      </mesh>
      <mesh position={[0, 0.84, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.04, 12]} />
        <Mat color="#4A3226" />
      </mesh>
      <group scale={[s, 1, s]}>
        {/* trunk */}
        <mesh position={[0, 1.6, 0]} material={M.cactus} castShadow>
          <cylinderGeometry args={[0.33, 0.36, 1.5, 8]} />
        </mesh>
        <mesh position={[0, 2.35, 0]} material={M.cactus} castShadow>
          <sphereGeometry args={[0.33, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {/* arms */}
        <group position={[0.3, 1.35, 0]}>
          <mesh position={[0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.cactus} castShadow>
            <cylinderGeometry args={[0.17, 0.19, 0.5, 8]} />
          </mesh>
          <mesh position={[0.46, 0.32, 0]} material={M.cactus} castShadow>
            <cylinderGeometry args={[0.17, 0.18, 0.7, 8]} />
          </mesh>
          <mesh position={[0.46, 0.67, 0]} material={M.cactus}>
            <sphereGeometry args={[0.17, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
        </group>
        <group position={[-0.3, 1.75, 0]}>
          <mesh position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={M.cactus} castShadow>
            <cylinderGeometry args={[0.15, 0.17, 0.45, 8]} />
          </mesh>
          <mesh position={[-0.42, 0.25, 0]} material={M.cactus} castShadow>
            <cylinderGeometry args={[0.15, 0.16, 0.5, 8]} />
          </mesh>
          <mesh position={[-0.42, 0.5, 0]} material={M.cactus}>
            <sphereGeometry args={[0.15, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
        </group>
        {/* spikes */}
        {spikes.map((sp, i) => (
          <mesh key={i} position={sp.p} rotation={sp.r}>
            <coneGeometry args={[0.018, 0.16, 4]} />
            <meshStandardMaterial color="#FFF8E6" roughness={0.6} />
          </mesh>
        ))}
        {/* tiny party hat and a pink flower */}
        <group position={[0.05, 2.62, 0]} rotation={[0, 0, -0.18]}>
          <mesh castShadow>
            <coneGeometry args={[0.16, 0.42, 10]} />
            <Mat color="#7C4DFF" />
          </mesh>
          <mesh position={[0, -0.1, 0.0]}>
            <torusGeometry args={[0.135, 0.025, 5, 12]} />
            <Mat color="#FFE14D" />
          </mesh>
          <mesh position={[0, 0.23, 0]}>
            <icosahedronGeometry args={[0.05, 1]} />
            <Mat color="#FF4F9A" />
          </mesh>
        </group>
        <mesh position={[-0.16, 2.5, 0.2]}>
          <icosahedronGeometry args={[0.08, 0]} />
          <Mat color="#FF6FA8" />
        </mesh>
      </group>
    </group>
  );
};

// ---------- a big fluffy golden dog. Origin on the floor, facing +z. ----------
// mode: "stand" (tail wag), "run" (trot), "held" (in someone's arms, body upright)
export const Dog: React.FC<{ position: V3; rotY?: number; t: number; mode?: "stand" | "run" | "held"; tongue?: boolean; headTurn?: number; lean?: number }> = ({
  position,
  rotY = 0,
  t,
  mode = "stand",
  tongue = true,
  headTurn = 0,
  lean = 0,
}) => {
  const fur = "#E2A65A";
  const light = "#F6D9A6";
  const dark = "#C2843E";
  const ph = t * (mode === "run" ? 16 : 0);
  const wag = Math.sin(t * (mode === "held" ? 22 : 14)) * 0.55;
  const bob = mode === "run" ? Math.abs(Math.sin(ph)) * 0.12 : 0;
  const legs: Array<[number, number, number]> = [
    [-0.24, 0.5, 0],
    [0.24, 0.5, Math.PI],
    [-0.24, -0.5, Math.PI],
    [0.24, -0.5, 0],
  ];
  const held = mode === "held";
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <group position={[0, bob, 0]} rotation={[held ? -1.05 : lean, 0, 0]}>
        {/* body */}
        <mesh position={[0, 1.05, 0]} scale={[0.42, 0.4, 0.72]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <Mat color={fur} />
        </mesh>
        <mesh position={[0, 1.0, 0.45]} scale={[0.32, 0.36, 0.3]}>
          <icosahedronGeometry args={[1, 1]} />
          <Mat color={light} />
        </mesh>
        {/* fluffy tufts */}
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} position={[(k % 2 ? 1 : -1) * 0.3, 1.25 - (k > 1 ? 0.2 : 0), (k > 1 ? -0.3 : 0.25)]} scale={[0.18, 0.16, 0.22]}>
            <icosahedronGeometry args={[1, 0]} />
            <Mat color={fur} />
          </mesh>
        ))}
        {/* legs */}
        {legs.map(([x, z, off], i) => {
          const sw = mode === "run" ? Math.sin(ph + off) * 0.6 : held ? 0.25 : 0;
          return (
            <group key={i} position={[x, 0.85, z]} rotation={[sw, 0, 0]}>
              <mesh position={[0, -0.4, 0]} scale={[0.11, 0.42, 0.12]} castShadow>
                <icosahedronGeometry args={[1, 1]} />
                <Mat color={fur} />
              </mesh>
              <mesh position={[0, -0.8, 0.05]} scale={[0.12, 0.07, 0.15]}>
                <icosahedronGeometry args={[1, 1]} />
                <Mat color={light} />
              </mesh>
            </group>
          );
        })}
        {/* tail */}
        <group position={[0, 1.25, -0.66]} rotation={[0.9, wag, 0]}>
          <mesh position={[0, 0.25, 0]} scale={[0.11, 0.32, 0.11]} castShadow>
            <icosahedronGeometry args={[1, 1]} />
            <Mat color={fur} />
          </mesh>
        </group>
        {/* head */}
        <group position={[0, 1.55, 0.68]} rotation={[held ? 1.05 : -lean * 0.8, headTurn, 0]}>
          <mesh scale={[0.34, 0.33, 0.33]} castShadow>
            <icosahedronGeometry args={[1, 1]} />
            <Mat color={fur} />
          </mesh>
          <mesh position={[0, -0.1, 0.3]} scale={[0.17, 0.13, 0.2]}>
            <icosahedronGeometry args={[1, 1]} />
            <Mat color={light} />
          </mesh>
          <mesh position={[0, -0.03, 0.49]} scale={[1.2, 0.9, 0.8]}>
            <sphereGeometry args={[0.055, 10, 8]} />
            <meshStandardMaterial color="#1A1412" roughness={0.35} />
          </mesh>
          {[-1, 1].map((sd) => (
            <React.Fragment key={sd}>
              <mesh position={[sd * 0.13, 0.08, 0.29]} scale={[1, 1.15, 0.6]}>
                <sphereGeometry args={[0.042, 10, 8]} />
                <meshStandardMaterial color="#15110F" roughness={0.45} />
              </mesh>
              <mesh position={[sd * 0.3, -0.02, 0.0]} rotation={[0, 0, sd * (0.25 + Math.sin(t * 9) * 0.06)]} scale={[0.1, 0.24, 0.16]}>
                <icosahedronGeometry args={[1, 1]} />
                <Mat color={dark} />
              </mesh>
            </React.Fragment>
          ))}
          {tongue ? (
            <mesh position={[0, -0.22, 0.38]} rotation={[0.5, 0, 0]} scale={[0.07, 0.025, 0.1 + Math.abs(Math.sin(t * 10)) * 0.02]}>
              <icosahedronGeometry args={[1, 1]} />
              <Mat color="#F27C9A" />
            </mesh>
          ) : null}
        </group>
      </group>
    </group>
  );
};

// ---------- falling confetti (cinematic effect 4, animated). Pieces fall from y0 from t0 on and settle on the floor. ----------
const CONF_COLS = ["#FFD24D", "#FF4F9A", "#4FC3F7", "#FFFFFF", "#8BE38B", "#B388FF"];
export const FallingConfetti: React.FC<{ t: number; t0: number; center: V3; size: [number, number]; n?: number; y0?: number; seed?: number }> = ({ t, t0, center, size, n = 160, y0 = 7.5, seed = 1 }) => {
  const mesh = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.09, 0.055);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide, flatShading: true });
    const im = new THREE.InstancedMesh(geo, mat, n);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      c.set(CONF_COLS[Math.floor(rnd(i * 7 + seed) * CONF_COLS.length)]);
      im.setColorAt(i, c);
    }
    im.castShadow = false;
    return im;
  }, [n, seed]);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const r1 = rnd(i + seed * 13);
    const r2 = rnd(i * 3 + seed * 5);
    const r3 = rnd(i * 5 + 1 + seed);
    const delay = r3 * 0.9;
    const g = Math.max(0, t - t0 - delay);
    const speed = 1.9 + r2 * 1.3;
    let y = y0 + r1 * 1.2 - g * speed;
    const landed = y <= 0.02;
    if (landed) y = 0.02;
    const x = center[0] + (r1 - 0.5) * size[0] + (landed ? 0 : Math.sin(g * 3 + i) * 0.18);
    const z = center[2] + (r2 - 0.5) * size[1] + (landed ? 0 : Math.cos(g * 2.6 + i) * 0.12);
    if (t < t0 + delay) e.set(0, 0, 0);
    else if (landed) e.set(-Math.PI / 2, 0, r1 * 6.28);
    else e.set(g * 7 + i, g * 5 + r2 * 6, g * 3);
    q.setFromEuler(e);
    const visible = t >= t0 + delay ? 1 : 0;
    m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(visible, visible, visible));
    mesh.setMatrixAt(i, m4);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

// ---------- head extras ----------
// shoulder-length hair for a side character (head space), as in Ep06
export const LongHair: React.FC<{ color: string }> = ({ color }) => (
  <group>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.56, -0.32, -0.08]} rotation={[0, 0, sd * -0.08]} scale={[0.5, 1.55, 0.9]} castShadow>
        <icosahedronGeometry args={[0.3, 1]} />
        <meshStandardMaterial color={color} flatShading roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[0, -0.3, -0.36]} scale={[1.55, 1.45, 0.7]} castShadow>
      <icosahedronGeometry args={[0.4, 1]} />
      <meshStandardMaterial color={color} flatShading roughness={0.8} />
    </mesh>
  </group>
);
// a gold "2027" tiara (head space)
export const Tiara2027: React.FC = () => (
  <group position={[0, 0.62, 0.3]} rotation={[-0.35, 0, 0]}>
    <TextPlane text="2027" p={[0, 0.0, 0]} w={0.78} h={0.3} color="#F2C230" />
    <mesh position={[0, -0.16, -0.02]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.02, 0.02, 0.8, 5]} />
      <Mat color="#E8B923" metal={0.4} rough={0.4} />
    </mesh>
  </group>
);
