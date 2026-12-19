import React, { useMemo } from "react";
import { CanvasTexture, Color } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V3 } from "../characters/rig";

// Ep02 street: a small cafe with double glass doors, a long sidewalk running along +x,
// pastel buildings, lamp posts, trees and benches. Same matte low-poly look as the room.

const Mat: React.FC<{ color: string; ei?: number; eic?: string; rough?: number }> = ({ color, ei = 0, eic, rough = 0.85 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} emissive={eic ?? color} emissiveIntensity={ei} />
);

const RBox: React.FC<{ p: V3; s: V3; color: string; r?: number; rot?: V3; ei?: number; cast?: boolean }> = ({ p, s, color, r = 0.06, rot, ei = 0, cast = true }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 2, r), [s[0], s[1], s[2], r]);
  return (
    <mesh geometry={geo} position={p} rotation={rot ?? [0, 0, 0]} castShadow={cast} receiveShadow>
      <Mat color={color} ei={ei} />
    </mesh>
  );
};

const mix = (a: string, b: string, t: number) => "#" + new Color(a).lerp(new Color(b), Math.max(0, Math.min(1, t))).getHexString();

// ---------- the cafe ----------
const signTexture = () => {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#2F5D50";
  g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "#FFF1DC";
  g.font = "bold 150px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("CAFE", 560, 140);
  // little cup icon
  g.fillRect(150, 95, 110, 100);
  g.beginPath();
  g.lineWidth = 18;
  g.strokeStyle = "#FFF1DC";
  g.arc(270, 145, 30, -Math.PI / 2, Math.PI / 2);
  g.stroke();
  return new CanvasTexture(c);
};

// One glass door. Pivot at the hinge; `side` -1 = left door (hinge on its left), 1 = right door.
const Door: React.FC<{ side: -1 | 1; open: number; night: number }> = ({ side, open, night }) => {
  const W = 2.0;
  const H = 5.3;
  const frame = "#2F5D50";
  return (
    <group position={[side * 2.0, 0, 0.02]} rotation={[0, -side * open, 0]}>
      <group position={[-side * W / 2, 0, 0]}>
        {/* frame */}
        <RBox p={[-W / 2 + 0.09, H / 2, 0]} s={[0.18, H, 0.16]} color={frame} r={0.03} />
        <RBox p={[W / 2 - 0.09, H / 2, 0]} s={[0.18, H, 0.16]} color={frame} r={0.03} />
        <RBox p={[0, H - 0.09, 0]} s={[W, 0.18, 0.16]} color={frame} r={0.03} />
        <RBox p={[0, 0.25, 0]} s={[W, 0.5, 0.16]} color={frame} r={0.03} />
        {/* glass */}
        <mesh position={[0, H / 2 + 0.2, 0]}>
          <boxGeometry args={[W - 0.3, H - 0.75, 0.04]} />
          <meshStandardMaterial color="#BFE6F5" transparent opacity={0.42} roughness={0.2} emissive="#FFD9A0" emissiveIntensity={night * 0.25} />
        </mesh>
        {/* glare stripe */}
        <mesh position={[-0.25, H / 2 + 0.6, 0.03]} rotation={[0, 0, 0.5]}>
          <planeGeometry args={[0.16, 2.2]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} />
        </mesh>
        {/* brass handle bar near the free edge, both faces */}
        {[0.12, -0.12].map((z) => (
          <mesh key={z} position={[side * (W / 2 - 0.32), 2.6, z]}>
            <boxGeometry args={[0.08, 0.9, 0.08]} />
            <meshStandardMaterial color="#F6C343" roughness={0.35} metalness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const Cafe: React.FC<{ doorL: number; doorR: number; night: number }> = ({ doorL, doorR, night }) => {
  const tex = useMemo(signTexture, []);
  const wall = "#FFE7C9";
  const warm = mix("#FFE0A8", "#FFC46B", night);
  return (
    <group>
      {/* facade with a doorway hole (built from slabs) */}
      <RBox p={[-6.4, 4.5, -0.3]} s={[4.4, 9, 0.6]} color={wall} r={0.05} />
      <RBox p={[6.4, 4.5, -0.3]} s={[4.4, 9, 0.6]} color={wall} r={0.05} />
      <RBox p={[0, 7.2, -0.3]} s={[8.4, 3.6, 0.6]} color={wall} r={0.05} />
      {/* base trim */}
      <RBox p={[-6.4, 0.3, 0.02]} s={[4.4, 0.6, 0.12]} color="#C98A5B" r={0.03} />
      <RBox p={[6.4, 0.3, 0.02]} s={[4.4, 0.6, 0.12]} color="#C98A5B" r={0.03} />
      {/* door posts */}
      <RBox p={[-2.15, 2.75, 0.0]} s={[0.3, 5.5, 0.3]} color="#2F5D50" r={0.04} />
      <RBox p={[2.15, 2.75, 0.0]} s={[0.3, 5.5, 0.3]} color="#2F5D50" r={0.04} />
      <RBox p={[0, 5.45, 0.0]} s={[4.6, 0.3, 0.3]} color="#2F5D50" r={0.04} />
      {/* warm interior seen through the doors */}
      <mesh position={[0, 2.8, -2.6]}>
        <boxGeometry args={[4.3, 5.6, 0.2]} />
        <Mat color={warm} ei={0.35 + night * 0.35} />
      </mesh>
      <mesh position={[0, 2.8, -1.4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.6, 5.6]} />
        <meshStandardMaterial color="#E8B985" />
      </mesh>
      <RBox p={[0.6, 1.0, -2.1]} s={[2.6, 2.0, 0.7]} color="#8A5A3C" r={0.05} />
      <mesh position={[0, 0.01, -1.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.3, 2.6]} />
        <meshStandardMaterial color="#B98A5E" />
      </mesh>
      {/* shop windows */}
      {[-6.3, 6.3].map((x) => (
        <group key={x} position={[x, 3.0, 0.02]}>
          <RBox p={[0, 0, 0]} s={[3.2, 3.8, 0.16]} color="#2F5D50" r={0.04} />
          <mesh position={[0, 0, 0.09]}>
            <planeGeometry args={[2.8, 3.4]} />
            <meshStandardMaterial color={warm} emissive={warm} emissiveIntensity={0.3 + night * 0.5} />
          </mesh>
          <mesh position={[0, 0, 0.1]}>
            <planeGeometry args={[0.12, 3.4]} />
            <meshStandardMaterial color="#2F5D50" />
          </mesh>
          {/* cakes on a shelf */}
          {[-0.85, 0, 0.85].map((cx, i) => (
            <group key={cx} position={[cx, -0.9, 0.25]}>
              <mesh>
                <cylinderGeometry args={[0.32, 0.32, 0.36, 10]} />
                <Mat color={["#F7A1C4", "#FFF4E0", "#C98A5B"][i]} />
              </mesh>
              <mesh position={[0, 0.25, 0]}>
                <icosahedronGeometry args={[0.09, 0]} />
                <Mat color="#E3262E" />
              </mesh>
            </group>
          ))}
          <RBox p={[0, -1.17, 0.25]} s={[2.8, 0.1, 0.5]} color="#FFFFFF" r={0.02} />
        </group>
      ))}
      {/* striped awning */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-7.15 + i * 1.3, 6.15, 0.9]} rotation={[0.55, 0, 0]}>
          <boxGeometry args={[1.3, 0.08, 2.1]} />
          <Mat color={i % 2 ? "#FFFFFF" : "#E3262E"} />
        </mesh>
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={`v${i}`} position={[-7.15 + i * 1.3, 5.42, 1.72]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.65, 0.65, 0.12, 3, 1, false, Math.PI / 2, Math.PI]} />
          <Mat color={i % 2 ? "#FFFFFF" : "#E3262E"} />
        </mesh>
      ))}
      {/* sign */}
      <RBox p={[0, 7.75, 0.05]} s={[5.2, 1.4, 0.2]} color="#2F5D50" r={0.05} />
      <mesh position={[0, 7.75, 0.17]}>
        <planeGeometry args={[4.9, 1.2]} />
        <meshStandardMaterial map={tex} emissive="#FFFFFF" emissiveMap={tex} emissiveIntensity={night * 0.5} />
      </mesh>
      <Door side={-1} open={doorL} night={night} />
      <Door side={1} open={doorR} night={night} />
      {/* planters next to the doors */}
      {[-3.6, 3.6].map((x) => (
        <group key={x} position={[x, 0, 1.0]}>
          <RBox p={[0, 0.45, 0]} s={[0.9, 0.9, 0.9]} color="#E0704A" r={0.08} />
          <mesh position={[0, 1.35, 0]} castShadow>
            <icosahedronGeometry args={[0.65, 1]} />
            <Mat color="#4CB866" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---------- the street ----------
const PALETTE = ["#F7B2A1", "#A7C7E7", "#F4D58D", "#B8E0D2", "#D6C1F0", "#F2A65A", "#9AD1D4", "#F5C6D6"];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Building: React.FC<{ x: number; w: number; h: number; color: string; z?: number; flip?: boolean; night: number; seed: number }> = ({
  x,
  w,
  h,
  color,
  z = 0,
  flip = false,
  night,
  seed,
}) => {
  const cols = Math.max(2, Math.round(w / 2.6));
  const rows = Math.max(2, Math.floor((h - 2) / 2.8));
  const face = flip ? -1 : 1;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, -3 * face]} castShadow receiveShadow>
        <boxGeometry args={[w, h, 6]} />
        <Mat color={color} />
      </mesh>
      <mesh position={[0, h + 0.15, -3 * face]}>
        <boxGeometry args={[w + 0.3, 0.3, 6.3]} />
        <Mat color={mix(color, "#000000", 0.15)} />
      </mesh>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, c) => {
          const lit = rnd(seed * 31 + r * 7 + c) > 0.45;
          const wc = lit ? mix("#5B7FA6", "#FFD27A", night) : mix("#5B7FA6", "#2A3558", night);
          return (
            <mesh key={`${r}-${c}`} position={[-w / 2 + (c + 0.5) * (w / cols), 2.4 + r * 2.8, 0.01 * face]} rotation={[0, flip ? Math.PI : 0, 0]}>
              <planeGeometry args={[1.1, 1.5]} />
              <meshStandardMaterial color={wc} emissive={wc} emissiveIntensity={lit ? night * 0.8 : 0} />
            </mesh>
          );
        }),
      )}
    </group>
  );
};

const LampPost: React.FC<{ x: number; z: number; night: number }> = ({ x, z, night }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 3.2, 0]} castShadow>
      <cylinderGeometry args={[0.09, 0.13, 6.4, 6]} />
      <Mat color="#2D3748" />
    </mesh>
    <mesh position={[0, 6.55, 0]}>
      <icosahedronGeometry args={[0.38, 1]} />
      <meshStandardMaterial color={mix("#FFF7E0", "#FFE08A", night)} emissive="#FFE08A" emissiveIntensity={0.2 + night * 1.6} flatShading />
    </mesh>
    <mesh position={[0, 6.95, 0]}>
      <coneGeometry args={[0.45, 0.35, 6]} />
      <Mat color="#2D3748" />
    </mesh>
  </group>
);

const Tree: React.FC<{ x: number; z: number; s?: number; snow: number }> = ({ x, z, s = 1, snow }) => (
  <group position={[x, 0, z]} scale={s}>
    <mesh position={[0, 1.3, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.24, 2.6, 6]} />
      <Mat color="#8A5A3C" />
    </mesh>
    <mesh position={[0, 3.4, 0]} castShadow>
      <icosahedronGeometry args={[1.5, 1]} />
      <Mat color={mix("#4CB866", "#EAF4FA", snow * 0.7)} />
    </mesh>
  </group>
);

export const Bench: React.FC<{ position: V3; rotationY?: number }> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {[0, 1, 2].map((i) => (
      <RBox key={i} p={[0, 0.95, -0.25 + i * 0.27]} s={[3.0, 0.1, 0.22]} color="#A8743F" r={0.03} />
    ))}
    {[0, 1].map((i) => (
      <RBox key={`b${i}`} p={[0, 1.35 + i * 0.32, -0.42]} rot={[-0.15, 0, 0]} s={[3.0, 0.22, 0.08]} color="#A8743F" r={0.03} />
    ))}
    {[-1.2, 1.2].map((x) => (
      <mesh key={x} position={[x, 0.47, 0]}>
        <boxGeometry args={[0.12, 0.94, 0.8]} />
        <Mat color="#2D3748" />
      </mesh>
    ))}
  </group>
);

export type StreetProps = { doorL?: number; doorR?: number; night?: number; snow?: number; farSide?: boolean; furniture?: boolean; children?: React.ReactNode };

export const StreetScene: React.FC<StreetProps> = ({ doorL = 0, doorR = 0, night = 0, snow = 0, farSide: showFar = true, furniture = true, children }) => {
  const buildingsR = useMemo(() => {
    const out: { x: number; w: number; h: number; c: string; seed: number }[] = [];
    let x = 8.6;
    for (let i = 0; i < 26; i++) {
      const w = 7 + rnd(i) * 5;
      out.push({ x: x + w / 2, w, h: 9 + rnd(i + 50) * 9, c: PALETTE[i % PALETTE.length], seed: i });
      x += w + 0.4;
    }
    return out;
  }, []);
  const buildingsL = useMemo(() => {
    const out: { x: number; w: number; h: number; c: string; seed: number }[] = [];
    let x = -8.6;
    for (let i = 0; i < 6; i++) {
      const w = 7 + rnd(i + 90) * 5;
      out.push({ x: x - w / 2, w, h: 9 + rnd(i + 140) * 9, c: PALETTE[(i + 3) % PALETTE.length], seed: i + 90 });
      x -= w + 0.4;
    }
    return out;
  }, []);
  const farSide = useMemo(() => {
    const out: { x: number; w: number; h: number; c: string; seed: number }[] = [];
    let x = -40;
    for (let i = 0; i < 30; i++) {
      const w = 7 + rnd(i + 200) * 5;
      out.push({ x: x + w / 2, w, h: 9 + rnd(i + 260) * 10, c: PALETTE[(i + 5) % PALETTE.length], seed: i + 200 });
      x += w + 0.4;
    }
    return out;
  }, []);
  const walk = mix("#D9D4CC", "#F4F8FB", snow);
  const walkAlt = mix("#CFC9C0", "#EEF4F8", snow);
  const road = mix("#5A606B", "#DDE6EE", snow * 0.85);
  return (
    <group>
      {/* sidewalk slabs along x */}
      {Array.from({ length: 60 }).map((_, i) => (
        <mesh key={i} position={[-30 + i * 5 + 2.5, 0, 3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.96, 6]} />
          <meshStandardMaterial color={i % 2 ? walk : walkAlt} roughness={0.95} />
        </mesh>
      ))}
      {/* curb */}
      <mesh position={[120, 0.1, 6.05]}>
        <boxGeometry args={[300, 0.2, 0.3]} />
        <Mat color={mix("#BFB8AE", "#FFFFFF", snow)} />
      </mesh>
      {/* road */}
      <mesh position={[120, -0.02, 11]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 10]} />
        <meshStandardMaterial color={road} roughness={1} />
      </mesh>
      {Array.from({ length: 40 }).map((_, i) => (
        <mesh key={`d${i}`} position={[-30 + i * 8, -0.01, 11]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.5, 0.25]} />
          <meshStandardMaterial color={mix("#F2F2F2", "#FFFFFF", snow)} />
        </mesh>
      ))}
      {/* far sidewalk */}
      <mesh position={[120, 0, 23.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[300, 15]} />
        <meshStandardMaterial color={walk} />
      </mesh>
      <Cafe doorL={doorL} doorR={doorR} night={night} />
      {buildingsR.map((b, i) => (
        <Building key={i} x={b.x} w={b.w} h={b.h} color={b.c} night={night} seed={b.seed} />
      ))}
      {buildingsL.map((b, i) => (
        <Building key={`l${i}`} x={b.x} w={b.w} h={b.h} color={b.c} night={night} seed={b.seed} />
      ))}
      {showFar && farSide.map((b, i) => (
        <Building key={`f${i}`} x={b.x} w={b.w} h={b.h} color={b.c} z={31} flip night={night} seed={b.seed} />
      ))}
      {furniture && [-16, 13, 35, 57, 79, 101, 137, 159, 181, 203, 225].map((x) => (
        <LampPost key={`lp${x}`} x={x} z={5.4} night={night} />
      ))}
      {furniture && [-10, 24, 46, 68, 172, 194, 216, 238].map((x, i) => (
        <Tree key={`t${x}`} x={x} z={5.2} s={0.95 + rnd(i + 400) * 0.25} snow={snow} />
      ))}
      {children}
    </group>
  );
};
