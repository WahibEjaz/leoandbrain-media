import React, { useMemo } from "react";
import { CanvasTexture, CatmullRomCurve3, RepeatWrapping, SRGBColorSpace, TubeGeometry, Vector3 } from "three";
import { RBox, TextPlane } from "./CallSets";
import { ChristmasTree } from "./XmasSets";
import { V3 } from "../characters/rig";

// Sets and props for Ep08 (Christmas Eve, the surprise gift): Leo's front porch at night,
// the inside of his front door with a letterbox, a sitting cat, gift props and wrapping chaos.

const Mat: React.FC<{ color: string; ei?: number; rough?: number }> = ({ color, ei = 0, rough = 0.85 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} emissive={ei ? color : "#000000"} emissiveIntensity={ei} />
);

const rnd = (i: number, k: number) => {
  const x = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- wrapping paper texture: green with red and white dots ----------
const usePaperTex = (base = "#2E8B57", dotA = "#E3262E", dotB = "#FFFFFF") =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 18; i++) {
      g.fillStyle = i % 2 ? dotA : dotB;
      g.beginPath();
      g.arc(rnd(i, 1) * 256, rnd(i, 2) * 256, 9 + rnd(i, 3) * 6, 0, Math.PI * 2);
      g.fill();
    }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    return t;
  }, [base, dotA, dotB]);

// ---------- Leo's front porch at night, seen from outside ----------
export const PORCH = { doorX: -0.8, wallZ: -0.3, doorW: 1.6, doorH: 5.0, wallTop: 6.4 };
const BULBS = ["#FFD54F", "#FF7043", "#4FC3F7", "#F06292", "#AED581"];

const Wreath: React.FC<{ swing?: number }> = ({ swing = 0 }) => (
  <group rotation={[0, 0, swing]}>
    <group position={[0, -0.55, 0]}>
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
      {/* bow at the bottom */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 0.13, -0.42, 0.14]} rotation={[0, 0, sd * -0.5]} scale={[1, 0.6, 0.5]}>
          <icosahedronGeometry args={[0.13, 0]} />
          <Mat color="#E3262E" />
        </mesh>
      ))}
    </group>
  </group>
);

// the front door (red), hinged at its left edge; open 0 = shut, 1 = wide open (swung inside)
const FrontDoor: React.FC<{ open: number; swing?: number }> = ({ open, swing = 0 }) => {
  const { doorW: W, doorH: H } = PORCH;
  return (
    <group position={[-W / 2, 0, 0]} rotation={[0, open * 1.45, 0]}>
      <group position={[W / 2, 0, 0]}>
        <RBox p={[0, H / 2, 0]} s={[W - 0.04, H - 0.04, 0.12]} color="#B3262E" r={0.03} />
        <RBox p={[0, H * 0.72, 0.07]} s={[W - 0.5, 1.5, 0.03]} color="#9E1F28" r={0.02} />
        <RBox p={[0, H * 0.25, 0.07]} s={[W - 0.5, 1.4, 0.03]} color="#9E1F28" r={0.02} />
        {/* letterbox plate */}
        <RBox p={[0, 2.4, 0.08]} s={[0.9, 0.24, 0.03]} color="#D9A441" r={0.03} />
        <RBox p={[0, 2.4, 0.1]} s={[0.72, 0.08, 0.02]} color="#4A3410" r={0.01} />
        {/* knob */}
        <mesh position={[W / 2 - 0.22, 2.45, 0.12]}>
          <sphereGeometry args={[0.09, 8, 6]} />
          <Mat color="#F6C343" />
        </mesh>
        <group position={[0, 4.15, 0.1]}>
          <Wreath swing={swing} />
        </group>
      </group>
    </group>
  );
};

export const FrontPorch: React.FC<{ open: number; t: number; swing?: number }> = ({ open, t, swing = 0 }) => {
  const { doorX: dx, wallZ: wz, doorW: W, doorH: H, wallTop: top } = PORCH;
  const left = dx - W / 2;
  const right = dx + W / 2;
  const wall = "#3E5A78";
  const board = "#36506C";
  // fairy lights along the eave and round the door frame
  const bulbs = useMemo(() => {
    const out: V3[] = [];
    for (let i = 0; i < 26; i++) out.push([-6.5 + i * 0.5, top - 0.12 + Math.sin(i * 1.3) * 0.05, wz + 0.32]);
    for (let i = 0; i < 9; i++) out.push([left - 0.22, 0.6 + i * 0.55, wz + 0.2]);
    for (let i = 0; i < 9; i++) out.push([right + 0.22, 0.6 + i * 0.55, wz + 0.2]);
    for (let i = 0; i < 5; i++) out.push([left - 0.1 + i * 0.45, H + 0.3, wz + 0.2]);
    return out;
  }, [left, right, top, wz, H]);
  return (
    <group>
      {/* wall in pieces around the doorway */}
      <RBox p={[(left - 7) / 2, top / 2, wz - 0.15]} s={[left + 7, top, 0.3]} color={wall} r={0.01} cast={false} />
      <RBox p={[(right + 7) / 2, top / 2, wz - 0.15]} s={[7 - right, top, 0.3]} color={wall} r={0.01} cast={false} />
      <RBox p={[dx, (H + top) / 2, wz - 0.15]} s={[W, top - H, 0.3]} color={wall} r={0.01} cast={false} />
      {/* siding boards */}
      {Array.from({ length: 13 }).map((_, i) => (
        <React.Fragment key={i}>
          <RBox p={[(left - 7) / 2, 0.45 + i * 0.48, wz + 0.02]} s={[left + 7, 0.05, 0.04]} color={board} r={0.01} cast={false} />
          <RBox p={[(right + 7) / 2, 0.45 + i * 0.48, wz + 0.02]} s={[7 - right, 0.05, 0.04]} color={board} r={0.01} cast={false} />
        </React.Fragment>
      ))}
      {/* snowy eave */}
      <RBox p={[0, top + 0.1, wz + 0.15]} s={[14, 0.28, 0.8]} color="#F4F7FB" r={0.08} cast={false} />
      {Array.from({ length: 16 }).map((_, i) => (
        <mesh key={i} position={[-6.2 + i * 0.83, top - 0.12, wz + 0.5]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.05, 0.25 + rnd(i, 4) * 0.25, 5]} />
          <meshStandardMaterial color="#DDEBFA" roughness={0.3} />
        </mesh>
      ))}
      {/* door frame */}
      {[left - 0.08, right + 0.08].map((x) => (
        <RBox key={x} p={[x, H / 2, wz + 0.05]} s={[0.16, H + 0.1, 0.24]} color="#F4F1EA" r={0.02} />
      ))}
      <RBox p={[dx, H + 0.08, wz + 0.05]} s={[W + 0.32, 0.16, 0.24]} color="#F4F1EA" r={0.02} />
      {/* warm hallway behind the door */}
      <mesh position={[dx, 3, wz - 3.2]}>
        <planeGeometry args={[6, 7]} />
        <meshStandardMaterial color="#F4D9A0" roughness={0.95} emissive="#F4D9A0" emissiveIntensity={0.35} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[dx + sd * 1.4, 3, wz - 1.7]} rotation={[0, -sd * Math.PI / 2, 0]}>
          <planeGeometry args={[3, 7]} />
          <meshStandardMaterial color="#EBCB8E" roughness={0.95} emissive="#EBCB8E" emissiveIntensity={0.25} />
        </mesh>
      ))}
      <mesh position={[dx, 0.005, wz - 1.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.8, 3]} />
        <meshStandardMaterial color="#B98F68" roughness={0.95} />
      </mesh>
      <RBox p={[dx, 0.02, wz - 1.6]} s={[0.9, 0.03, 2.2]} color="#C0392B" r={0.01} cast={false} />
      <RBox p={[dx + 0.5, 3.4, wz - 3.15]} s={[0.8, 1.0, 0.05]} color="#FFFFFF" r={0.02} cast={false} />
      <RBox p={[dx + 0.5, 3.4, wz - 3.12]} s={[0.66, 0.86, 0.04]} color="#7FB8D8" r={0.02} cast={false} />
      <pointLight position={[dx, 3.6, wz - 1.2]} intensity={6} distance={6} color="#FFD8A0" />
      <group position={[dx, 0, wz]}>
        <FrontDoor open={open} swing={swing} />
      </group>
      {/* porch lantern */}
      <group position={[left - 1.0, 3.75, wz + 0.15]}>
        <RBox p={[0, 0, 0]} s={[0.42, 0.62, 0.36]} color="#22252B" r={0.04} />
        <RBox p={[0, 0, 0.02]} s={[0.32, 0.48, 0.36]} color="#FFE6A8" r={0.03} ei={0.9} cast={false} />
        <RBox p={[0, 0.38, 0]} s={[0.5, 0.1, 0.42]} color="#22252B" r={0.03} />
        <pointLight position={[0, 0, 0.5]} intensity={5} distance={7} color="#FFD27A" />
      </group>
      {/* fairy lights */}
      {bulbs.map((p, i) => {
        const tw = 0.55 + 0.45 * Math.sin(t * 3.2 + i * 1.7);
        const c = BULBS[i % BULBS.length];
        return (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.065, 8, 6]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.4 + tw * 0.8} roughness={0.4} />
          </mesh>
        );
      })}
      {/* little potted tree with lights on the porch */}
      <RBox p={[left - 1.15, 0.35, wz + 0.75]} s={[0.7, 0.7, 0.7]} color="#8D5A3B" r={0.08} />
      <ChristmasTree position={[left - 1.15, 0.7, wz + 0.75]} t={t} scale={0.42} />
      {/* porch planks */}
      {Array.from({ length: 16 }).map((_, i) => (
        <mesh key={i} position={[-7.5 + i * 1.0 + 0.5, 0, wz + 2.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.99, 5.0]} />
          <meshStandardMaterial color={i % 2 ? "#8C6A4F" : "#836248"} roughness={0.95} />
        </mesh>
      ))}
      {/* snow on the porch edge and the yard */}
      <mesh position={[0, 0.02, wz + 6.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 4]} />
        <meshStandardMaterial color="#F4F7FB" roughness={1} />
      </mesh>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh key={i} position={[-5 + i * 1.3, 0.02, wz + 4.7 + rnd(i, 7) * 0.3]} scale={[1.2, 0.25, 0.7]}>
          <icosahedronGeometry args={[0.5, 1]} />
          <meshStandardMaterial color="#F4F7FB" flatShading roughness={1} />
        </mesh>
      ))}
      {/* doormat */}
      <RBox p={[dx, 0.03, wz + 0.75]} s={[1.5, 0.05, 0.8]} color="#A0522D" r={0.02} cast={false} />
    </group>
  );
};

// ---------- the inside of the front door, close on the letterbox (camera at +z, outside at -z) ----------
export const LETTERBOX_Y = 2.4;
export const DoorInside: React.FC<{ flap: number; children?: React.ReactNode }> = ({ flap, children }) => {
  const W = PORCH.doorW;
  const H = PORCH.doorH;
  const sw = 1.0;
  const sh = 0.44;
  const y0 = LETTERBOX_Y - sh / 2;
  const y1 = LETTERBOX_Y + sh / 2;
  const door = "#C2343D";
  return (
    <group>
      {/* hallway wall around the door */}
      {[-1, 1].map((sd) => (
        <RBox key={sd} p={[sd * (W / 2 + 2.6), 3.5, -0.1]} s={[5, 7, 0.1]} color="#F1DDB8" r={0.01} cast={false} />
      ))}
      <RBox p={[0, H + 1.0, -0.1]} s={[W, 2, 0.1]} color="#F1DDB8" r={0.01} cast={false} />
      {[-1, 1].map((sd) => (
        <RBox key={sd} p={[sd * (W / 2 + 0.08), H / 2, 0]} s={[0.16, H + 0.1, 0.24]} color="#FFFFFF" r={0.02} />
      ))}
      {/* the door in pieces round the letterbox slot */}
      <RBox p={[0, y0 / 2, 0]} s={[W, y0, 0.12]} color={door} r={0.02} cast={false} />
      <RBox p={[0, (y1 + H) / 2, 0]} s={[W, H - y1, 0.12]} color={door} r={0.02} cast={false} />
      <RBox p={[-(sw / 2 + (W - sw) / 4), LETTERBOX_Y, 0]} s={[(W - sw) / 2, sh, 0.12]} color={door} r={0.0} cast={false} />
      <RBox p={[sw / 2 + (W - sw) / 4, LETTERBOX_Y, 0]} s={[(W - sw) / 2, sh, 0.12]} color={door} r={0.0} cast={false} />
      <RBox p={[0, H * 0.72, 0.07]} s={[W - 0.5, 1.5, 0.03]} color="#AD2A33" r={0.02} />
      {/* brass frame round the slot */}
      <RBox p={[0, y1 + 0.05, 0.08]} s={[sw + 0.2, 0.1, 0.05]} color="#D9A441" r={0.02} />
      <RBox p={[0, y0 - 0.05, 0.08]} s={[sw + 0.2, 0.1, 0.05]} color="#D9A441" r={0.02} />
      {[-1, 1].map((sd) => (
        <RBox key={sd} p={[sd * (sw / 2 + 0.05), LETTERBOX_Y, 0.08]} s={[0.1, sh + 0.2, 0.05]} color="#D9A441" r={0.02} />
      ))}
      {/* the inner flap, hinged at the top, pushed open into the hallway */}
      <group position={[0, y1 + 0.02, 0.12]} rotation={[-flap * 1.5, 0, 0]}>
        <RBox p={[0, -sh / 2, 0]} s={[sw, sh, 0.03]} color="#E2B04E" r={0.01} cast={false} />
      </group>
      {/* knob and a coat hook */}
      <mesh position={[W / 2 - 0.22, 2.0, 0.1]}>
        <sphereGeometry args={[0.09, 8, 6]} />
        <Mat color="#F6C343" />
      </mesh>
      <RBox p={[-2.0, 3.6, -0.02]} s={[0.9, 0.08, 0.08]} color="#8D5A3B" r={0.02} />
      <RBox p={[-2.2, 3.05, 0.05]} s={[0.55, 1.1, 0.18]} color="#4FA3D9" r={0.1} />
      {/* outside: night, lit by the porch lantern */}
      <pointLight position={[0, LETTERBOX_Y + 0.05, -0.2]} intensity={3.5} distance={1.6} color="#FFD9A6" />
      {children}
    </group>
  );
};

// ---------- a sitting cat (ginger tabby). headUp 0..1 lifts the chin to show what's in its mouth ----------
export const Cat: React.FC<{ position: V3; rotY?: number; headUp?: number; blink?: number; gift?: boolean; t?: number }> = ({
  position,
  rotY = 0,
  headUp = 0,
  blink = 0,
  gift = false,
  t = 0,
}) => {
  const fur = "#E8964A";
  const dark = "#C46F2C";
  const tail = useMemo(() => {
    const pts = [
      new Vector3(0, 0.12, -0.32),
      new Vector3(0.32, 0.08, -0.25),
      new Vector3(0.5, 0.08, 0.05),
      new Vector3(0.42, 0.12, 0.3),
      new Vector3(0.22, 0.2, 0.38),
    ];
    return new TubeGeometry(new CatmullRomCurve3(pts), 14, 0.065, 6, false);
  }, []);
  const eyeH = Math.max(0.12, 1 - blink);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* body */}
      <mesh position={[0, 0.42, 0]} scale={[0.4, 0.5, 0.38]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <Mat color={fur} />
      </mesh>
      <mesh position={[0, 0.5, 0.25]} scale={[0.22, 0.3, 0.14]}>
        <icosahedronGeometry args={[1, 1]} />
        <Mat color="#FFF3E2" />
      </mesh>
      {[-1, 1].map((sd) => (
        <React.Fragment key={sd}>
          <mesh position={[sd * 0.14, 0.17, 0.26]} scale={[0.09, 0.2, 0.09]}>
            <icosahedronGeometry args={[1, 1]} />
            <Mat color={fur} />
          </mesh>
          <mesh position={[sd * 0.14, 0.04, 0.33]} scale={[0.09, 0.05, 0.1]}>
            <icosahedronGeometry args={[1, 1]} />
            <Mat color="#FFF3E2" />
          </mesh>
        </React.Fragment>
      ))}
      {/* stripes */}
      {[0.5, 0.66].map((y, i) => (
        <mesh key={i} position={[0, y, -0.25]} scale={[0.26, 0.05, 0.14]}>
          <icosahedronGeometry args={[1, 1]} />
          <Mat color={dark} />
        </mesh>
      ))}
      <mesh geometry={tail} castShadow>
        <Mat color={fur} />
      </mesh>
      {/* head */}
      <group position={[0, 0.98, 0.05]} rotation={[-0.45 * headUp, 0, Math.sin(t * 2) * 0.04]}>
        <mesh scale={[0.3, 0.26, 0.27]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <Mat color={fur} />
        </mesh>
        <mesh position={[0, -0.07, 0.19]} scale={[0.15, 0.1, 0.1]}>
          <icosahedronGeometry args={[1, 1]} />
          <Mat color="#FFF3E2" />
        </mesh>
        {[-1, 1].map((sd) => (
          <React.Fragment key={sd}>
            <mesh position={[sd * 0.17, 0.24, 0]} rotation={[0, 0, sd * -0.3]}>
              <coneGeometry args={[0.1, 0.2, 4]} />
              <Mat color={fur} />
            </mesh>
            <mesh position={[sd * 0.168, 0.235, 0.03]} rotation={[0, 0, sd * -0.3]} scale={[0.55, 0.6, 0.4]}>
              <coneGeometry args={[0.1, 0.2, 4]} />
              <Mat color="#F7B7A3" />
            </mesh>
            <mesh position={[sd * 0.1, 0.04, 0.235]} scale={[1, 1.4 * eyeH, 0.5]}>
              <sphereGeometry args={[0.035, 10, 8]} />
              <meshStandardMaterial color="#15110F" roughness={0.5} />
            </mesh>
            {/* whiskers */}
            {[0, 1].map((k) => (
              <mesh key={k} position={[sd * 0.22, -0.06 - k * 0.04, 0.17]} rotation={[0, 0, sd * (0.08 - k * 0.16)]}>
                <boxGeometry args={[0.18, 0.008, 0.008]} />
                <meshStandardMaterial color="#5A3A28" />
              </mesh>
            ))}
          </React.Fragment>
        ))}
        <mesh position={[0, -0.03, 0.265]} scale={[1.2, 0.8, 0.6]}>
          <sphereGeometry args={[0.025, 8, 6]} />
          <Mat color="#E46C7D" />
        </mesh>
        {gift ? (
          <group position={[0, -0.17, 0.26]} rotation={[0.25, 0, 0.12]}>
            <GiftBox size={[0.24, 0.17, 0.17]} color="#4FA3D9" ribbon="#FFFFFF" tag={false} />
          </group>
        ) : null}
      </group>
    </group>
  );
};

// ---------- gift box with ribbon, bow and a tag ----------
export const GiftBox: React.FC<{ position?: V3; rotation?: V3; size?: V3; color?: string; ribbon?: string; tag?: boolean; scale?: number }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = [0.62, 0.46, 0.46],
  color = "#C62F3A",
  ribbon = "#F6C343",
  tag = true,
  scale = 1,
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <RBox p={[0, 0, 0]} s={size} color={color} r={0.025} />
    <mesh>
      <boxGeometry args={[size[0] * 0.18, size[1] + 0.012, size[2] + 0.012]} />
      <Mat color={ribbon} />
    </mesh>
    <mesh>
      <boxGeometry args={[size[0] + 0.012, size[1] + 0.012, size[2] * 0.18]} />
      <Mat color={ribbon} />
    </mesh>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * size[0] * 0.15, size[1] / 2 + 0.06 * (size[0] / 0.62), 0]} rotation={[0, 0, sd * -0.6]} scale={[1, 0.6, 0.6]}>
        <icosahedronGeometry args={[0.1 * (size[0] / 0.62), 0]} />
        <Mat color={ribbon} />
      </mesh>
    ))}
    {tag ? (
      <group position={[size[0] * 0.3, -size[1] * 0.08, size[2] / 2 + 0.02]} rotation={[0, 0, 0.2]}>
        <RBox p={[0, 0, 0]} s={[0.22, 0.14, 0.01]} color="#FFF8E7" r={0.01} />
        <mesh position={[-0.09, 0.07, 0]} rotation={[0, 0, 0.8]}>
          <boxGeometry args={[0.12, 0.008, 0.008]} />
          <Mat color={ribbon} />
        </mesh>
      </group>
    ) : null}
  </group>
);

// ---------- the panic-wrapped parcel: lumps, too much tape, a bow ----------
export const LumpyParcel: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const tex = usePaperTex();
  const lumps: Array<[V3, number, V3]> = [
    [[0, 0, 0], 0.5, [1.25, 0.9, 1.0]],
    [[0.38, 0.22, 0.12], 0.3, [1, 1, 1]],
    [[-0.36, 0.18, -0.1], 0.32, [1, 0.9, 1]],
    [[0.1, 0.38, -0.05], 0.28, [1.2, 0.8, 1]],
    [[-0.2, -0.15, 0.3], 0.26, [1, 1, 0.9]],
    [[0.45, -0.2, -0.2], 0.22, [1, 1, 1]],
  ];
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {lumps.map(([p, r, s], i) => (
        <mesh key={i} position={p} scale={s} rotation={[i * 0.7, i * 1.1, i * 0.4]} castShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial map={tex} flatShading roughness={0.8} />
        </mesh>
      ))}
      {/* tape everywhere */}
      {[
        [[0, 0.05, 0.5], [0, 0, 0.5]],
        [[0.1, 0.3, 0.38], [0.4, 0, -0.7]],
        [[-0.25, -0.05, 0.47], [0, 0.3, 1.2]],
        [[0.35, 0.05, 0.42], [0, -0.4, 0.2]],
        [[0, 0.5, 0.1], [-1.2, 0, 0.3]],
      ].map(([p, rt], i) => (
        <mesh key={i} position={p as V3} rotation={rt as V3}>
          <boxGeometry args={[0.75, 0.1, 0.02]} />
          <meshStandardMaterial color="#F3EEDD" transparent opacity={0.85} roughness={0.3} />
        </mesh>
      ))}
      {/* the bow on top */}
      <group position={[0.05, 0.62, 0]}>
        <GiftBow scale={1.1} />
      </group>
    </group>
  );
};

// ---------- a stick-on gift bow (also ends up on Leo's head) ----------
export const GiftBow: React.FC<{ scale?: number; color?: string }> = ({ scale = 1, color = "#E3262E" }) => (
  <group scale={scale}>
    {[0, 1, 2, 3, 4, 5].map((k) => {
      const a = (k / 6) * Math.PI * 2;
      return (
        <mesh key={k} position={[Math.cos(a) * 0.1, 0.06, Math.sin(a) * 0.1]} rotation={[Math.PI / 2 - 0.5 * Math.sin(a), a, 0.5 * Math.cos(a)]} scale={[1, 1, 0.55]}>
          <torusGeometry args={[0.1, 0.035, 5, 10]} />
          <Mat color={color} />
        </mesh>
      );
    })}
    <mesh position={[0, 0.1, 0]}>
      <icosahedronGeometry args={[0.07, 0]} />
      <Mat color={color} />
    </mesh>
  </group>
);

// ---------- small props ----------
export const Potato: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh scale={[0.3, 0.2, 0.21]} castShadow>
      <icosahedronGeometry args={[1, 1]} />
      <Mat color="#B98A55" />
    </mesh>
    {[
      [0.12, 0.08, 0.15],
      [-0.15, 0.02, 0.16],
      [0.02, -0.1, 0.17],
    ].map((p, i) => (
      <mesh key={i} position={p as V3}>
        <sphereGeometry args={[0.025, 6, 5]} />
        <Mat color="#7A5530" />
      </mesh>
    ))}
  </group>
);

export const Remote: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <RBox p={[0, 0, 0]} s={[0.17, 0.62, 0.07]} color="#2B2E35" r={0.03} />
    <mesh position={[0, 0.22, 0.04]}>
      <sphereGeometry args={[0.03, 8, 6]} />
      <Mat color="#E3262E" ei={0.3} />
    </mesh>
    {Array.from({ length: 9 }).map((_, i) => (
      <mesh key={i} position={[-0.045 + (i % 3) * 0.045, 0.08 - Math.floor(i / 3) * 0.07, 0.04]}>
        <boxGeometry args={[0.03, 0.03, 0.02]} />
        <Mat color="#9AA3AE" />
      </mesh>
    ))}
  </group>
);

// the table Leo wraps on: top at y 1.95
export const WRAP_TABLE_Y = 1.95;
export const WrapTable: React.FC<{ position: V3; roll?: boolean }> = ({ position, roll = true }) => {
  const tex = usePaperTex("#C62F3A", "#FFFFFF", "#F6C343");
  return (
    <group position={position}>
      <RBox p={[0, WRAP_TABLE_Y - 0.06, 0]} s={[3.0, 0.12, 1.2]} color="#C9925E" r={0.03} />
      {[
        [-1.35, -0.48],
        [1.35, -0.48],
        [-1.35, 0.48],
        [1.35, 0.48],
      ].map(([x, z], i) => (
        <RBox key={i} p={[x, (WRAP_TABLE_Y - 0.12) / 2, z]} s={[0.12, WRAP_TABLE_Y - 0.12, 0.12]} color="#A97445" r={0.02} />
      ))}
      {roll ? (
        <mesh position={[-1.0, WRAP_TABLE_Y + 0.12, 0.05]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 0.9, 12]} />
          <meshStandardMaterial map={tex} roughness={0.8} />
        </mesh>
      ) : null}
      {/* tape dispenser */}
      <RBox p={[1.1, WRAP_TABLE_Y + 0.1, 0.25]} s={[0.36, 0.2, 0.18]} color="#2B2E35" r={0.05} />
      <mesh position={[1.1, WRAP_TABLE_Y + 0.17, 0.25]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.09, 0.03, 6, 12]} />
        <meshStandardMaterial color="#F3EEDD" roughness={0.3} />
      </mesh>
    </group>
  );
};

// flying scraps of wrapping paper (and tape) from an origin, for the frenzy and the unwrap
export const PaperScraps: React.FC<{ origin: V3; t: number; t0: number; t1: number; n?: number; spread?: number; seed?: number; lift?: number }> = ({
  origin,
  t,
  t0,
  t1,
  n = 22,
  spread = 1,
  seed = 0,
  lift = 1,
}) => {
  const green = usePaperTex();
  const red = usePaperTex("#C62F3A", "#FFFFFF", "#F6C343");
  if (t < t0 || t > t1 + 1.2) return null;
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const born = t0 + rnd(i + seed, 1) * Math.max(0.01, t1 - t0);
        const g = t - born;
        if (g < 0 || g > 1.1) return null;
        const a = rnd(i + seed, 2) * Math.PI * 2;
        const up = (2.2 + rnd(i + seed, 3) * 2.2) * lift;
        const out = (1.4 + rnd(i + seed, 4) * 1.6) * spread;
        const x = origin[0] + Math.cos(a) * out * g;
        const z = origin[2] + Math.abs(Math.sin(a)) * out * 0.6 * g + 0.1;
        const y = origin[1] + up * g - 4.5 * g * g;
        const s = 0.18 + rnd(i + seed, 5) * 0.16;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[g * 9 + i, g * 7 + i * 0.5, g * 5]}>
            <planeGeometry args={[s, s * 0.8]} />
            <meshStandardMaterial map={i % 2 ? green : red} side={2} roughness={0.8} />
          </mesh>
        );
      })}
    </group>
  );
};

// a Santa hat (head space)
export const SantaHat: React.FC = () => (
  <group position={[0, 0.42, -0.02]} rotation={[-0.15, 0, 0.12]}>
    <mesh position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.55, 0.1, 6, 16]} />
      <Mat color="#FFFFFF" />
    </mesh>
    <mesh position={[0.06, 0.38, -0.04]} rotation={[0, 0, -0.35]}>
      <coneGeometry args={[0.52, 0.85, 8]} />
      <Mat color="#D32F2F" />
    </mesh>
    <mesh position={[0.3, 0.72, -0.06]}>
      <icosahedronGeometry args={[0.12, 1]} />
      <Mat color="#FFFFFF" />
    </mesh>
  </group>
);

export { TextPlane };
