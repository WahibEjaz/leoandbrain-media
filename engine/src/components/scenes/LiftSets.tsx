import React, { useMemo } from "react";
import * as THREE from "three";
import { RBox, TextPlane } from "./CallSets";
import { ChristmasTree } from "./XmasSets";
import { noisy, Practical, Scatter, Steam } from "./Cinematic";
import { V3 } from "../characters/rig";

// Sets and props for Ep10 (29 Dec, the week between Christmas and New Year): the inside of a block-of-flats
// lift, the ground-floor lobby with the doorman's desk, a dead Christmas tree on its way out, and a few
// head props for the side characters (beanie, beard, moustache, scarf). First set built with the cinematic
// layer: noisy() materials on walls, floors and wood, Practical lights, Scatter for the shed needles, Steam.

const Mat: React.FC<{ color: string; ei?: number; rough?: number }> = ({ color, ei = 0, rough = 0.85 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} emissive={ei ? color : "#000000"} emissiveIntensity={ei} />
);

// shared set materials (made once; noisy() materials are effects 1, 3 and 5)
const M = {
  steel: noisy("#B3BCC6", { amount: 0.12, scale: 1.4, rough: [0.3, 0.7], bump: 0.02 }),
  steelDark: noisy("#8E98A3", { amount: 0.1, scale: 1.4, rough: [0.3, 0.6] }),
  wood: noisy("#B98456", { amount: 0.2, scale: 1.1, rough: [0.45, 0.8], bump: 0.04 }),
  floor: noisy("#5A5F68", { amount: 0.28, scale: 4.0, rough: [0.6, 0.95], bump: 0.05 }),
  ceiling: noisy("#EEF1F4", { amount: 0.05, scale: 1.0, rough: [0.7, 0.9] }),
  lobbyWall: noisy("#EFE2C9", { amount: 0.1, scale: 0.9, rough: [0.7, 0.95], bump: 0.02 }),
  wainscot: noisy("#7A4E34", { amount: 0.2, scale: 1.2, rough: [0.4, 0.8], bump: 0.04 }),
  tileA: noisy("#EADCC4", { amount: 0.14, scale: 2.2, rough: [0.3, 0.7] }),
  tileB: noisy("#B8644A", { amount: 0.16, scale: 2.2, rough: [0.3, 0.7] }),
  desk: noisy("#8A5636", { amount: 0.22, scale: 1.3, rough: [0.35, 0.8], bump: 0.05 }),
  deskTop: noisy("#5E3A24", { amount: 0.18, scale: 1.6, rough: [0.25, 0.6] }),
  deadTree: noisy("#7D7A3A", { amount: 0.35, scale: 3.0, rough: [0.8, 1.0], bump: 0.08 }),
  deadTree2: noisy("#8A6E38", { amount: 0.35, scale: 3.0, rough: [0.8, 1.0], bump: 0.08 }),
};

// ---------- tinsel garland: small facets along a sagging curve ----------
export const Tinsel: React.FC<{ x0: number; x1: number; y: number; z: number; sag?: number; colors?: string[] }> = ({ x0, x1, y, z, sag = 0.3, colors = ["#F6C343", "#E3262E", "#F6C343", "#2E9E5B"] }) => {
  const n = Math.round((x1 - x0) * 9);
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const u = i / (n - 1);
        const x = x0 + (x1 - x0) * u;
        const yy = y - Math.sin(u * Math.PI * 2) ** 2 * sag;
        return (
          <mesh key={i} position={[x, yy, z]} rotation={[i * 1.3, i * 0.7, 0]}>
            <icosahedronGeometry args={[0.075, 0]} />
            <Mat color={colors[i % colors.length]} ei={0.25} rough={0.35} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------- the lift ----------
// Inside: back wall at z = -1.5, floor at y = 0, ceiling at y = 5.6. The camera sits where the doors are,
// so the floor and ceiling run on toward it (the side walls never reach the narrow 9:16 frame).
export const LIFT = { backZ: -1.5, halfW: 2.4, ceil: 5.9, doorW: 2.5, doorH: 4.7, frontZ: 1.55 };

const Panel: React.FC<{ x: number; w: number; mat: THREE.Material }> = ({ x, w, mat }) => (
  <mesh position={[x, LIFT.ceil / 2, LIFT.backZ + 0.02]} receiveShadow material={mat}>
    <boxGeometry args={[w, LIFT.ceil, 0.04]} />
  </mesh>
);

export const LiftInside: React.FC<{ t?: number; needles?: number; sides?: boolean }> = ({ needles = 0, sides = false }) => {
  const { backZ: bz, halfW: hw, ceil } = LIFT;
  return (
    <group>
      {/* back wall: steel panels round a warm wood centre panel */}
      <Panel x={-1.75} w={1.3} mat={M.steel} />
      <Panel x={0} w={2.2} mat={M.wood} />
      <Panel x={1.75} w={1.3} mat={M.steel} />
      {[-1.1, 1.1].map((x) => (
        <mesh key={x} position={[x, ceil / 2, bz + 0.05]}>
          <boxGeometry args={[0.035, ceil, 0.02]} />
          <meshStandardMaterial color="#5E6670" />
        </mesh>
      ))}
      {/* kick plate and handrail */}
      <mesh position={[0, 0.25, bz + 0.06]} material={M.steelDark}>
        <boxGeometry args={[hw * 2, 0.5, 0.05]} />
      </mesh>
      <mesh position={[0, 2.75, bz + 0.28]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 3.6, 10]} />
        <meshStandardMaterial color="#D9DEE3" roughness={0.25} metalness={0.2} />
      </mesh>
      {[-1.6, 1.6].map((x) => (
        <mesh key={x} position={[x, 2.75, bz + 0.15]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.26, 8]} />
          <meshStandardMaterial color="#C7CDD3" roughness={0.3} />
        </mesh>
      ))}
      {/* button panel on the right, with lit buttons (practical lights) */}
      <group position={[1.78, 3.15, bz + 0.07]}>
        <RBox p={[0, 0, 0]} s={[0.62, 1.7, 0.05]} color="#C9CFD6" r={0.03} cast={false} />
        <RBox p={[0, 0.66, 0.03]} s={[0.46, 0.26, 0.02]} color="#14161A" r={0.02} cast={false} />
        <TextPlane text="▼" p={[0, 0.66, 0.045]} w={0.4} h={0.22} color="#FF5A3C" weight={700} />
        {Array.from({ length: 10 }).map((_, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const lit = i === 0 || i === 9;
          return (
            <group key={i} position={[-0.12 + col * 0.24, 0.3 - row * 0.2, 0.04]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 0.03, 14]} />
                <meshStandardMaterial color={lit ? "#FFF3D6" : "#E8EBEE"} emissive={lit ? "#FFB347" : "#000000"} emissiveIntensity={lit ? 1.6 : 0} toneMapped={!lit} />
              </mesh>
            </group>
          );
        })}
      </group>
      {/* the lift's own Christmas tinsel, still up */}
      <Tinsel x0={-2.2} x1={2.2} y={5.55} z={bz + 0.12} sag={0.22} />
      {/* floor and ceiling run toward the camera */}
      <mesh position={[0, 0, 6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M.floor}>
        <planeGeometry args={[hw * 2, 15.2]} />
      </mesh>
      <mesh position={[0, ceil, 6]} rotation={[Math.PI / 2, 0, 0]} material={M.ceiling}>
        <planeGeometry args={[hw * 2, 15.2]} />
      </mesh>
      {/* ceiling light panel (practical): a bright strip that blooms, and its light */}
      <mesh position={[0, ceil - 0.02, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 0.9]} />
        <meshBasicMaterial color={new THREE.Color("#FFF6E8").multiplyScalar(1.6)} toneMapped={false} />
      </mesh>
      <pointLight position={[0, ceil - 0.4, 0.4]} intensity={1.4} distance={7} decay={2} color="#FFF1DC" />
      {sides
        ? [-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * hw, ceil / 2, 0]} rotation={[0, -sd * Math.PI / 2, 0]} material={M.steel}>
              <planeGeometry args={[3.2, ceil]} />
            </mesh>
          ))
        : null}
      {/* shed pine needles (scatter) */}
      {needles > 0 ? <Scatter center={[0.3, 0.03, -0.1]} size={[3.4, 1.8]} n={Math.round(140 * needles)} piece="crumb" colors={["#6E7034", "#8A6E38", "#5D6B2E"]} scale={1.6} seed={5} /> : null}
    </group>
  );
};

// ---------- the lobby, seen from the front, the lift doors in the back wall ----------
// open: 0 closed .. 1 fully open. The lift interior sits behind (use LiftInside with sides).
export const LOBBY = { wallZ: LIFT.frontZ, doorX: 0.9, deskX: -1.25, deskZ: 5.0 };

export const Lobby: React.FC<{ t: number; open: number; children?: React.ReactNode }> = ({ t, open, children }) => {
  const { wallZ: wz, doorX: dx } = LOBBY;
  const { doorW: w, doorH: h } = LIFT;
  const slide = (w / 2) * open;
  return (
    <group>
      {/* the lift box behind the wall */}
      <group position={[dx, 0, 0]}>
        <LiftInside sides />
        {children}
      </group>
      {/* lobby wall in pieces round the doorway */}
      {(
        [
          [-6.5, dx - w / 2],
          [dx + w / 2, 7.5],
        ] as [number, number][]
      ).map(([a, b], i) => (
        <mesh key={i} position={[(a + b) / 2, 4.5, wz]} receiveShadow material={M.lobbyWall}>
          <boxGeometry args={[b - a, 9, 0.2]} />
        </mesh>
      ))}
      <mesh position={[dx, h + (9 - h) / 2, wz]} material={M.lobbyWall}>
        <boxGeometry args={[w, 9 - h, 0.2]} />
      </mesh>
      {/* wainscot */}
      {(
        [
          [-6.5, dx - w / 2 - 0.2],
          [dx + w / 2 + 0.2, 7.5],
        ] as [number, number][]
      ).map(([a, b], i) => (
        <mesh key={i} position={[(a + b) / 2, 0.9, wz + 0.12]} material={M.wainscot}>
          <boxGeometry args={[b - a, 1.8, 0.06]} />
        </mesh>
      ))}
      {/* steel door frame and the two sliding doors */}
      <RBox p={[dx - w / 2 - 0.1, h / 2, wz + 0.12]} s={[0.2, h + 0.2, 0.08]} color="#AEB6BF" r={0.02} />
      <RBox p={[dx + w / 2 + 0.1, h / 2, wz + 0.12]} s={[0.2, h + 0.2, 0.08]} color="#AEB6BF" r={0.02} />
      <RBox p={[dx, h + 0.1, wz + 0.12]} s={[w + 0.4, 0.2, 0.08]} color="#AEB6BF" r={0.02} />
      {open < 0.999
        ? [-1, 1].map((sd) => (
            <mesh key={sd} position={[dx + sd * (w / 4 + slide), h / 2, wz - 0.05]} material={M.steel} castShadow>
              <boxGeometry args={[w / 2, h, 0.06]} />
            </mesh>
          ))
        : null}
      {/* floor display above the door: G */}
      <RBox p={[dx, h + 0.62, wz + 0.13]} s={[0.7, 0.42, 0.05]} color="#14161A" r={0.03} cast={false} />
      <TextPlane text="G ▼" p={[dx, h + 0.62, wz + 0.17]} w={0.6} h={0.32} color="#FF5A3C" weight={700} />
      {/* lobby floor: checker tiles */}
      {Array.from({ length: 12 }).map((_, i) =>
        Array.from({ length: 9 }).map((__, j) => (
          <mesh key={`${i}-${j}`} position={[-6.6 + i * 1.2, 0.002, wz + 0.7 + j * 1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={(i + j) % 2 ? M.tileA : M.tileB}>
            <planeGeometry args={[1.2, 1.2]} />
          </mesh>
        )),
      )}
      {/* mailboxes on the left wall */}
      <group position={[-3.6, 4.1, wz + 0.12]}>
        <RBox p={[0, 0, 0]} s={[1.9, 1.3, 0.08]} color="#6B4A2E" r={0.03} cast={false} />
        {Array.from({ length: 8 }).map((_, i) => (
          <RBox key={i} p={[-0.66 + (i % 4) * 0.44, 0.3 - Math.floor(i / 4) * 0.6, 0.06]} s={[0.38, 0.5, 0.04]} color="#C9A24A" r={0.02} cast={false} />
        ))}
      </group>
      {/* the lobby Christmas tree on the right, with its lights as practicals */}
      <ChristmasTree position={[3.3, 0, 2.7]} t={t} scale={0.82} />
      <Practical position={[3.0, 2.3, 3.6]} color="#FFC870" glow={2.2} energy={1.4} radius={0.05} distance={4} />
      <Practical position={[3.7, 3.2, 3.4]} color="#FF8A5C" glow={2.2} energy={1.0} radius={0.05} distance={4} />
      <Tinsel x0={dx - 1.5} x1={dx + 1.5} y={h + 1.25} z={wz + 0.2} sag={0.25} />
    </group>
  );
};

// the doorman's desk (front of it faces the camera), with a lamp (practical) and a steaming mug
export const DoormanDesk: React.FC<{ position: V3; t: number; mug?: boolean }> = ({ position, t, mug = true }) => (
  <group position={position}>
    <mesh position={[0, 1.0, 0]} castShadow receiveShadow material={M.desk}>
      <boxGeometry args={[2.3, 2.0, 0.95]} />
    </mesh>
    <mesh position={[0, 2.05, 0]} castShadow material={M.deskTop}>
      <boxGeometry args={[2.5, 0.1, 1.1]} />
    </mesh>
    <RBox p={[0, 1.1, 0.49]} s={[1.6, 0.9, 0.03]} color="#6E4229" r={0.02} cast={false} />
    {/* little brass bell */}
    <group position={[0.7, 2.12, 0.2]}>
      <mesh>
        <sphereGeometry args={[0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#E0B84A" roughness={0.3} metalness={0.3} />
      </mesh>
    </group>
    {/* desk lamp */}
    <group position={[-0.85, 2.1, -0.15]}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.16, 0.18, 0.06, 12]} />
        <Mat color="#2F4F3A" />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.6, 6]} />
        <Mat color="#2F4F3A" />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <coneGeometry args={[0.26, 0.3, 12, 1, true]} />
        <meshStandardMaterial color="#2F6B4A" side={THREE.DoubleSide} roughness={0.6} />
      </mesh>
      <Practical position={[0, 0.62, 0]} color="#FFC878" glow={2.5} energy={1.3} radius={0.07} distance={3.5} />
    </group>
    {mug ? (
      <group position={[0.15, 2.1, 0.1]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.12, 0.32, 12]} />
          <Mat color="#E3262E" />
        </mesh>
        <Steam base={[0, 0.34, 0]} t={t} height={0.8} width={0.18} count={7} strength={0.8} />
      </group>
    ) : null}
  </group>
);

// ---------- the dead Christmas tree, on its way out (its axis is +Y, base at the origin) ----------
const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};
export const DeadTree: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const tiers = [
    { y: 0.75, r: 0.62, h: 0.8 },
    { y: 1.3, r: 0.5, h: 0.75 },
    { y: 1.8, r: 0.37, h: 0.65 },
    { y: 2.2, r: 0.22, h: 0.5 },
  ];
  // bare twigs poking out
  const twigs = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => {
        const y = 0.45 + rnd(i) * 1.8;
        const a = rnd(i + 40) * Math.PI * 2;
        const r = 0.62 * (1 - (y - 0.3) / 2.3) + 0.05;
        return { p: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, a, len: 0.25 + rnd(i + 7) * 0.2 };
      }),
    [],
  );
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.55, 7]} />
        <Mat color="#6B4A2E" />
      </mesh>
      {tiers.map((tr, i) => (
        <mesh key={i} position={[0, tr.y, 0]} rotation={[0, i * 0.7, 0]} castShadow material={i % 2 ? M.deadTree2 : M.deadTree}>
          <coneGeometry args={[tr.r, tr.h, 7]} />
        </mesh>
      ))}
      {twigs.map((tw, i) => (
        <mesh key={i} position={tw.p} rotation={[0, -tw.a, Math.PI / 2 - 0.3]}>
          <cylinderGeometry args={[0.012, 0.018, tw.len, 4]} />
          <Mat color="#5A4228" />
        </mesh>
      ))}
      {/* one strand of leftover tinsel and one last bauble */}
      {Array.from({ length: 10 }).map((_, i) => {
        const u = i / 9;
        const y = 0.6 + u * 1.2;
        const a = u * Math.PI * 2.2;
        const r = 0.6 * (1 - (y - 0.3) / 2.3) + 0.03;
        return (
          <mesh key={`t${i}`} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[i, i * 2, 0]}>
            <icosahedronGeometry args={[0.05, 0]} />
            <Mat color="#C9CED6" ei={0.15} rough={0.3} />
          </mesh>
        );
      })}
      <mesh position={[0.36, 1.05, 0.25]} castShadow>
        <icosahedronGeometry args={[0.1, 1]} />
        <Mat color="#D32F2F" rough={0.4} />
      </mesh>
    </group>
  );
};

// ---------- head props for the cast (head space: origin at the head centre, face toward +Z) ----------
export const Beanie: React.FC<{ color?: string; cuff?: string }> = ({ color = "#2E7D5B", cuff = "#25664A" }) => (
  <group position={[0, 0.06, -0.02]}>
    <mesh position={[0, 0.06, 0]}>
      <sphereGeometry args={[0.665, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.43]} />
      <meshStandardMaterial color={color} flatShading roughness={0.95} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.28, 0]}>
      <cylinderGeometry args={[0.64, 0.66, 0.2, 16, 1, true]} />
      <meshStandardMaterial color={cuff} flatShading roughness={0.95} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.75, 0]}>
      <icosahedronGeometry args={[0.14, 1]} />
      <Mat color="#F4F1EA" rough={1} />
    </mesh>
  </group>
);

export const Beard: React.FC<{ color?: string }> = ({ color = "#5A3A26" }) => (
  <group>
    <mesh position={[0, -0.42, 0.26]} scale={[1.0, 0.62, 0.62]}>
      <icosahedronGeometry args={[0.46, 1]} />
      <Mat color={color} rough={1} />
    </mesh>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.4, -0.18, 0.24]} scale={[0.35, 0.8, 0.5]}>
        <icosahedronGeometry args={[0.3, 1]} />
        <Mat color={color} rough={1} />
      </mesh>
    ))}
    {/* moustache over the mouth line, leaving the mouth readable */}
    {[-1, 1].map((sd) => (
      <mesh key={`m${sd}`} position={[sd * 0.1, -0.2, 0.56]} rotation={[0, 0, sd * -0.25]} scale={[1, 0.45, 0.5]}>
        <icosahedronGeometry args={[0.1, 1]} />
        <Mat color={color} rough={1} />
      </mesh>
    ))}
  </group>
);

export const Moustache: React.FC<{ color?: string }> = ({ color = "#E9E6E1" }) => (
  <group>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.11, -0.19, 0.565]} rotation={[0, 0, sd * -0.3]} scale={[1.15, 0.45, 0.5]}>
        <icosahedronGeometry args={[0.1, 1]} />
        <Mat color={color} rough={1} />
      </mesh>
    ))}
  </group>
);

// a chunky scarf just under the head
export const Scarf: React.FC<{ color?: string; stripe?: string }> = ({ color = "#E8A33D", stripe = "#F7F2E8" }) => (
  <group position={[0, -0.72, 0.02]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.3, 0.12, 8, 18]} />
      <Mat color={color} rough={1} />
    </mesh>
    <mesh position={[0.18, -0.32, 0.3]} rotation={[0.15, 0, 0.12]}>
      <boxGeometry args={[0.2, 0.55, 0.08]} />
      <Mat color={color} rough={1} />
    </mesh>
    <mesh position={[0.185, -0.5, 0.345]} rotation={[0.15, 0, 0.12]}>
      <boxGeometry args={[0.21, 0.06, 0.02]} />
      <Mat color={stripe} rough={1} />
    </mesh>
  </group>
);

// a few pine needles stuck in Leo's hair after the tree (head space)
export const NeedlesInHair: React.FC = () => (
  <group>
    {Array.from({ length: 9 }).map((_, i) => (
      <mesh key={i} position={[-0.4 + rnd(i) * 0.8, 0.35 + rnd(i + 3) * 0.3, 0.1 + rnd(i + 9) * 0.45]} rotation={[rnd(i) * 3, rnd(i + 1) * 3, rnd(i + 2) * 3]}>
        <boxGeometry args={[0.02, 0.18, 0.02]} />
        <Mat color={i % 2 ? "#6E7034" : "#8A6E38"} />
      </mesh>
    ))}
  </group>
);
