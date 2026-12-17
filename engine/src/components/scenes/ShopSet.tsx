import React, { useMemo } from "react";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { RBox, TextPlane } from "./CallSets";
import { V3 } from "../characters/rig";

// Sets and props for Ep05 (the supermarket self-checkout): shelves, the kiosk with its screen and
// alarm light, the bagging scale, a banana, a carrier bag, a shopping basket and a handheld scanner.
// Same matte low-poly look as the other sets.

const Mat: React.FC<{ color: string; ei?: number; rough?: number; opacity?: number }> = ({ color, ei = 0, rough = 0.85, opacity }) => (
  <meshStandardMaterial
    color={color}
    flatShading
    roughness={rough}
    metalness={0}
    emissive={ei ? color : "#000000"}
    emissiveIntensity={ei}
    transparent={opacity !== undefined}
    opacity={opacity ?? 1}
  />
);

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const useFloorTexture = () =>
  useMemo(() => {
    const t = canvasTex(256, 256, (g, W, H) => {
      g.fillStyle = "#E9E6E0";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#DCD8D0";
      g.fillRect(0, 0, W / 2, H / 2);
      g.fillRect(W / 2, H / 2, W / 2, H / 2);
      g.strokeStyle = "#CFCAC1";
      g.lineWidth = 3;
      g.strokeRect(0, 0, W / 2, H / 2);
      g.strokeRect(W / 2, 0, W / 2, H / 2);
      g.strokeRect(0, H / 2, W / 2, H / 2);
      g.strokeRect(W / 2, H / 2, W / 2, H / 2);
    });
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.repeat.set(10, 7);
    return t;
  }, []);

// ---------- small props ----------

// A banana: a curved tube with brown tips. Origin at its middle; it curves in the local x-y plane.
export const Banana: React.FC<{ position?: V3; rotation?: V3; scale?: number; bitten?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, bitten = 0 }) => {
  const arc = Math.PI * (0.62 - bitten * 0.18);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group rotation={[0, 0, -Math.PI / 2 - arc / 2]} position={[0, 0.32, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.36, 0.075, 6, 12, arc]} />
          <Mat color="#FFD93B" />
        </mesh>
        {/* stem */}
        <mesh position={[0.36, 0, 0]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.035, 0.12, 6]} />
          <Mat color="#6B4E1E" />
        </mesh>
        {/* tip */}
        <mesh position={[Math.cos(arc) * 0.36, Math.sin(arc) * 0.36, 0]}>
          <icosahedronGeometry args={[bitten > 0 ? 0.07 : 0.04, 1]} />
          <Mat color={bitten > 0 ? "#FFF6D6" : "#4A3818"} />
        </mesh>
      </group>
    </group>
  );
};

// White carrier bag, open at the top. Origin at the bottom centre.
export const Bag: React.FC<{ position?: V3; rotation?: V3; banana?: boolean; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], banana = true, scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <RBox p={[0, 0.3, 0]} s={[0.62, 0.6, 0.36]} color="#F7F7F4" r={0.05} />
    <mesh position={[0, 0.605, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.54, 0.28]} />
      <meshStandardMaterial color="#B9B9B2" roughness={1} />
    </mesh>
    {/* handles */}
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[0, 0.6, sd * 0.15]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.17, 0.025, 5, 10, Math.PI]} />
        <Mat color="#F0F0EC" />
      </mesh>
    ))}
    {/* store logo */}
    <mesh position={[0, 0.33, 0.185]}>
      <circleGeometry args={[0.12, 12]} />
      <Mat color="#2F8F6B" />
    </mesh>
    {banana ? <Banana position={[0.02, 0.38, 0]} rotation={[0, 0.3, -0.9]} scale={0.85} /> : null}
  </group>
);

// Red plastic shopping basket. Origin at the bottom centre.
export const Basket: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <RBox p={[0, 0.2, 0]} s={[0.7, 0.4, 0.45]} color="#E3262E" r={0.04} />
    <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.62, 0.37]} />
      <meshStandardMaterial color="#9E1B20" roughness={1} />
    </mesh>
    <mesh position={[0, 0.42, 0]}>
      <torusGeometry args={[0.3, 0.025, 5, 12, Math.PI]} />
      <Mat color="#2D3748" />
    </mesh>
    {/* produce poking out */}
    <mesh position={[-0.15, 0.45, 0.02]}>
      <icosahedronGeometry args={[0.11, 1]} />
      <Mat color="#E04848" />
    </mesh>
    <mesh position={[0.12, 0.46, -0.04]}>
      <icosahedronGeometry args={[0.1, 1]} />
      <Mat color="#8BC34A" />
    </mesh>
  </group>
);

// Handheld barcode scanner (staff). Origin at the grip.
export const HandScanner: React.FC<{ position?: V3; rotation?: V3; beam?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], beam = 0 }) => (
  <group position={position} rotation={rotation}>
    <RBox p={[0, 0, 0]} s={[0.1, 0.26, 0.12]} color="#2D3748" r={0.03} />
    <RBox p={[0, 0.15, 0.1]} s={[0.16, 0.12, 0.26]} color="#3B4556" r={0.04} />
    <mesh position={[0, 0.15, 0.235]}>
      <planeGeometry args={[0.12, 0.07]} />
      <meshBasicMaterial color={beam > 0 ? "#FF4040" : "#7A1F1F"} toneMapped={false} />
    </mesh>
    {beam > 0 ? (
      <mesh position={[0, 0.15, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.12, 0.6, 4, 1, true]} />
        <meshBasicMaterial color="#FF3030" transparent opacity={0.35 * beam} toneMapped={false} depthWrite={false} />
      </mesh>
    ) : null}
  </group>
);

// ---------- the self-checkout ----------
export type KioskScreen = "scan" | "error" | "ok" | "price";
export type KioskLight = "off" | "red" | "green";

const SCREEN_TEXT: Record<KioskScreen, { text: string; bg: string; color: string }> = {
  scan: { text: "SCAN YOUR\nITEMS", bg: "#2B6CB0", color: "#FFFFFF" },
  error: { text: "UNEXPECTED ITEM\nIN BAGGING AREA", bg: "#E3262E", color: "#FFFFFF" },
  ok: { text: "THANK\nYOU!", bg: "#2F9E5B", color: "#FFFFFF" },
  price: { text: "BRAIN (used)\n$0.12", bg: "#FFFFFF", color: "#1A202C" },
};

// Kiosk faces +z in its own space (origin on the floor under the scanner). Scanner glass at local
// (0, 2.16, 0.05); the bagging scale is to the right, top y 2.05 from x 0.45 to 1.75; the screen sits on
// a stalk between them at local (0.7, 3.35, -0.25); the alarm light is on a pole at the right end, top y 4.5.
export const SCALE_TOP = 2.05;
export const BAG_LOCAL: V3 = [0.65, SCALE_TOP, 0.0];
export const BRAIN_LOCAL: V3 = [1.35, SCALE_TOP, 0.15]; // brain sits here (bottom of the brain)
export const SCREEN_LOCAL: V3 = [0.7, 3.35, -0.25];
export const Kiosk: React.FC<{ position: V3; screen?: KioskScreen; light?: KioskLight; flash?: number; scanBeam?: number; children?: React.ReactNode }> = ({
  position,
  screen = "scan",
  light = "off",
  flash = 1,
  scanBeam = 0,
  children,
}) => {
  const s = SCREEN_TEXT[screen];
  const lightCol = light === "red" ? "#FF2A2A" : light === "green" ? "#33E07A" : "#F2F2F2";
  const lightEi = light === "off" ? 0 : 0.25 + 1.1 * flash;
  return (
    <group position={position}>
      {/* scanner cabinet */}
      <RBox p={[0, 1.05, 0]} s={[0.9, 2.1, 0.8]} color="#E6EAF0" r={0.06} />
      <RBox p={[0, 1.0, 0.405]} s={[0.74, 1.4, 0.03]} color="#2F8F6B" r={0.03} cast={false} />
      <TextPlane text={"SELF\nCHECKOUT"} p={[0, 0.85, 0.425]} w={0.6} h={0.3} color="#FFFFFF" />
      <RBox p={[0, 2.12, 0.02]} s={[0.86, 0.06, 0.74]} color="#C9D1DB" r={0.02} />
      <mesh position={[0, 2.16, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.56, 0.42]} />
        <meshBasicMaterial color={scanBeam > 0 ? "#FF5A5A" : "#1F2A33"} toneMapped={false} />
      </mesh>
      {/* card reader */}
      <RBox p={[-0.3, 2.28, 0.28]} s={[0.18, 0.22, 0.12]} color="#2D3748" r={0.03} rot={[-0.4, 0, 0]} />
      {/* bagging stand and scale */}
      <RBox p={[1.1, 0.96, -0.02]} s={[1.3, 1.92, 0.72]} color="#D9DEE5" r={0.05} />
      <RBox p={[1.1, 2.0, 0.0]} s={[1.32, 0.1, 0.76]} color="#AEB7C2" r={0.02} />
      <TextPlane text="BAGGING AREA" p={[1.1, 1.0, 0.36]} w={0.9} h={0.12} color="#4A5568" />
      {/* screen on a stalk */}
      <RBox p={[0.7, 2.55, -0.32]} s={[0.1, 1.2, 0.1]} color="#8A94A3" r={0.03} />
      <group position={SCREEN_LOCAL} rotation={[-0.18, 0, 0]}>
        <RBox p={[0, 0, 0]} s={[1.12, 0.82, 0.09]} color="#1A202C" r={0.05} />
        <TextPlane text={s.text} p={[0, 0, 0.05]} w={1.0} h={0.7} color={s.color} bg={s.bg} />
      </group>
      {/* alarm light pole */}
      <RBox p={[1.85, 3.05, -0.3]} s={[0.06, 2.1, 0.06]} color="#8A94A3" r={0.02} />
      <mesh position={[1.85, 4.25, -0.3]}>
        <cylinderGeometry args={[0.14, 0.16, 0.32, 10]} />
        <meshStandardMaterial color={lightCol} emissive={lightCol} emissiveIntensity={lightEi} roughness={0.4} />
      </mesh>
      <mesh position={[1.85, 4.43, -0.3]}>
        <cylinderGeometry args={[0.16, 0.16, 0.05, 10]} />
        <Mat color="#4A5568" />
      </mesh>
      {light !== "off" && flash > 0.3 ? <pointLight position={[1.85, 4.25, 0.2]} color={lightCol} intensity={3 * flash} distance={5} /> : null}
      {children}
    </group>
  );
};

// ---------- the shop ----------
const BOX_COLS = ["#FF8A65", "#FFD54F", "#81C784", "#64B5F6", "#BA68C8", "#F06292", "#4DB6AC", "#FFB74D", "#E57373", "#AED581"];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const ShelfUnit: React.FC<{ x: number; z: number; w: number; seed: number }> = ({ x, z, w, seed }) => {
  const rows = [0.35, 1.25, 2.15, 3.05];
  return (
    <group position={[x, 0, z]}>
      <RBox p={[0, 1.85, -0.35]} s={[w, 3.7, 0.1]} color="#F2F2EE" r={0.02} cast={false} />
      {[-w / 2, w / 2].map((sx) => (
        <RBox key={sx} p={[sx, 1.85, 0]} s={[0.08, 3.7, 0.8]} color="#E0E0DA" r={0.02} cast={false} />
      ))}
      {rows.map((y, r) => (
        <group key={r}>
          <RBox p={[0, y, 0]} s={[w, 0.06, 0.8]} color="#D5D5CE" r={0.01} cast={false} />
          <RBox p={[0, y + 0.03, 0.4]} s={[w, 0.1, 0.03]} color="#2F8F6B" r={0.01} cast={false} />
          {Array.from({ length: Math.floor(w / 0.42) }).map((_, k) => {
            const i = seed * 97 + r * 13 + k;
            const h = 0.35 + rnd(i) * 0.4;
            const bw = 0.26 + rnd(i + 3) * 0.1;
            return <RBox key={k} p={[-w / 2 + 0.25 + k * 0.42, y + 0.03 + h / 2, 0.02]} s={[bw, h, 0.42]} color={BOX_COLS[Math.floor(rnd(i + 7) * BOX_COLS.length)]} r={0.03} cast={false} />;
          })}
        </group>
      ))}
    </group>
  );
};

// Fruit stand: a tilted crate rack with piles of fruit.
const FruitStand: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <RBox p={[0, 0.6, 0]} s={[2.2, 1.2, 1.0]} color="#A8743F" r={0.04} />
    {[
      ["#FFD93B", -0.6],
      ["#E04848", 0.05],
      ["#8BC34A", 0.68],
    ].map(([col, x], i) => (
      <group key={i}>
        {Array.from({ length: 9 }).map((_, k) => (
          <mesh key={k} position={[(x as number) + ((k % 3) - 1) * 0.17, 1.28 + Math.floor(k / 3) * 0.08, -0.25 + Math.floor(k / 3) * 0.22]}>
            <icosahedronGeometry args={[0.12, 1]} />
            <Mat color={col as string} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

// World layout: back wall z -5.6, shelves at z -4.6, fruit stand on the left. The kiosk is placed by the episode.
export const ShopSet: React.FC = () => {
  const floor = useFloorTexture();
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 24]} />
        <meshStandardMaterial map={floor} roughness={0.9} />
      </mesh>
      {/* back wall with a green band */}
      <mesh position={[0, 6, -5.6]} receiveShadow>
        <planeGeometry args={[30, 12]} />
        <meshStandardMaterial color="#F3EEE2" roughness={0.95} />
      </mesh>
      <RBox p={[0, 4.6, -5.55]} s={[30, 0.5, 0.05]} color="#2F8F6B" r={0.02} cast={false} />
      <TextPlane text="FRESH MART" p={[0, 4.6, -5.5]} w={3.0} h={0.42} color="#FFFFFF" />
      <ShelfUnit x={-3.6} z={-4.6} w={3.4} seed={1} />
      <ShelfUnit x={0.3} z={-4.6} w={3.6} seed={2} />
      <ShelfUnit x={4.3} z={-4.6} w={3.4} seed={3} />
      <FruitStand p={[-3.6, 0, -2.4]} />
      {/* ceiling lights strip feel: a few pale panels high up */}
      {[-4, 0, 4].map((x) => (
        <mesh key={x} position={[x, 7.4, -2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.4, 0.5]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      ))}
    </group>
  );
};


