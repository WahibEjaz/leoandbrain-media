import React, { useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { THEME } from "../../config/theme";
import { V3 } from "../characters/rig";

// Sets for Ep03 (phone calls): Leo's desk at home, his front door, and the four places people call from.
// Same matte low-poly look as RoomScene and StreetScene.

const C = THEME.colors;

const Mat: React.FC<{ color: string; ei?: number; rough?: number }> = ({ color, ei = 0, rough = 0.85 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} emissive={ei ? color : "#000000"} emissiveIntensity={ei} />
);

export const RBox: React.FC<{ p: V3; s: V3; color: string; r?: number; rot?: V3; ei?: number; cast?: boolean }> = ({ p, s, color, r = 0.06, rot, ei = 0, cast = true }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 2, Math.min(r, s[0] / 2.01, s[1] / 2.01, s[2] / 2.01)), [s[0], s[1], s[2], r]);
  return (
    <mesh geometry={geo} position={p} rotation={rot ?? [0, 0, 0]} castShadow={cast} receiveShadow>
      <Mat color={color} ei={ei} />
    </mesh>
  );
};

// Flat text label (sign, mug print) drawn on a canvas texture.
export const TextPlane: React.FC<{ text: string; p: V3; w: number; h: number; color?: string; bg?: string; rot?: V3; weight?: number; font?: string }> = ({
  text,
  p,
  w,
  h,
  color = "#FFFFFF",
  bg = "rgba(0,0,0,0)",
  rot = [0, 0, 0],
  weight = 900,
  font = "'DejaVu Sans', Arial, sans-serif",
}) => {
  const tex = useMemo(() => {
    const W = 1024;
    const H = Math.round((1024 * h) / w);
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d")!;
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.fillStyle = color;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const lines = text.split("\n");
    let size = H / lines.length * 0.78;
    g.font = `${weight} ${size}px ${font}`;
    const widest = Math.max(...lines.map((l) => g.measureText(l).width));
    if (widest > W * 0.92) size *= (W * 0.92) / widest;
    g.font = `${weight} ${size}px ${font}`;
    lines.forEach((l, i) => g.fillText(l, W / 2, (H / lines.length) * (i + 0.55)));
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [text, w, h, color, bg, weight, font]);
  return (
    <mesh position={p} rotation={rot}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
};

// ---------- small props ----------

export const PhoneProp: React.FC<{ position?: V3; rotation?: V3; quaternion?: [number, number, number, number]; glow?: number; scale?: number }> = ({
  position = [0, 0, 0],
  rotation,
  quaternion,
  glow = 0.5,
  scale = 1,
}) => (
  <group position={position} rotation={rotation} quaternion={quaternion} scale={scale}>
    <mesh castShadow>
      <boxGeometry args={[0.22, 0.4, 0.04]} />
      <meshStandardMaterial color={C.phone} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0, 0.021]}>
      <planeGeometry args={[0.19, 0.36]} />
      <meshStandardMaterial color={C.phoneScreen} emissive={C.phoneScreen} emissiveIntensity={glow} />
    </mesh>
  </group>
);

// Phone pressed to the ear, in head space (side -1 = Leo's screen-left ear when he faces the camera).
export const EarPhone: React.FC<{ side?: -1 | 1 }> = ({ side = -1 }) => (
  <group position={[side * 0.66, -0.12, 0.1]} rotation={[-0.45, 0, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.05, 0.42, 0.21]} />
      <meshStandardMaterial color={C.phone} roughness={0.4} />
    </mesh>
  </group>
);

export const PizzaBox: React.FC<{ position?: V3; rotation?: V3; count?: number; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], count = 1, scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    {Array.from({ length: count }).map((_, i) => (
      <group key={i} position={[0, i * 0.15, 0]} rotation={[0, i * 0.06, 0]}>
        <RBox p={[0, 0, 0]} s={[1.0, 0.13, 1.0]} color="#E7C9A0" r={0.02} />
        <mesh position={[0, 0.067, 0.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.28, 18]} />
          <meshStandardMaterial color="#E3262E" />
        </mesh>
        <TextPlane text="PIZZA" p={[0, 0.069, 0.0]} w={0.4} h={0.14} rot={[-Math.PI / 2, 0, 0]} />
      </group>
    ))}
  </group>
);

// Round pizza dough. droop 0 = flat disc, 1 = draped (on a head).
export const Dough: React.FC<{ position?: V3; rotation?: V3; droop?: number; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], droop = 0, scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh scale={[1, 0.18 + droop * 0.62, 1]} castShadow>
      <sphereGeometry args={[0.55, 11, 6, 0, Math.PI * 2, 0, Math.PI / 2 + droop * 0.45]} />
      <meshStandardMaterial color="#F6E3B4" flatShading roughness={0.9} side={2} />
    </mesh>
  </group>
);

const Laptop: React.FC<{ position: V3; rotationY?: number }> = ({ position, rotationY = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox p={[0, 0.03, 0]} s={[1.0, 0.05, 0.68]} color="#B8C2CC" r={0.02} />
    <group position={[0, 0.05, -0.32]} rotation={[-0.22, 0, 0]}>
      <RBox p={[0, 0.33, 0]} s={[1.0, 0.66, 0.04]} color="#B8C2CC" r={0.02} />
      <mesh position={[0, 0.33, 0.022]}>
        <planeGeometry args={[0.9, 0.56]} />
        <meshStandardMaterial color="#DDEBFF" emissive="#DDEBFF" emissiveIntensity={0.35} />
      </mesh>
      {/* sticker on the lid back */}
      <mesh position={[0.18, 0.4, -0.022]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.09, 16]} />
        <meshStandardMaterial color={C.brainBody} />
      </mesh>
    </group>
  </group>
);

const DeskLamp: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.03, 0]}>
      <cylinderGeometry args={[0.2, 0.22, 0.06, 10]} />
      <Mat color="#F6C343" />
    </mesh>
    <mesh position={[0, 0.4, -0.05]} rotation={[-0.25, 0, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.75, 6]} />
      <Mat color="#F6C343" />
    </mesh>
    <mesh position={[0, 0.78, 0.08]} rotation={[0.9, 0, 0]}>
      <coneGeometry args={[0.22, 0.32, 10, 1, true]} />
      <meshStandardMaterial color="#F6C343" flatShading roughness={0.8} side={2} />
    </mesh>
  </group>
);

const SimplePlant: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.2, 0]} castShadow>
      <cylinderGeometry args={[0.2, 0.15, 0.4, 10]} />
      <Mat color={C.plantPot} />
    </mesh>
    {[-0.9, -0.3, 0.3, 0.9].map((a, i) => (
      <group key={i} position={[0, 0.42, 0]} rotation={[0, a * 1.7, a * 0.6]}>
        <mesh position={[0, 0.3, 0]} scale={[0.5, 1, 0.2]} castShadow>
          <icosahedronGeometry args={[0.24, 1]} />
          <Mat color={C.plantLeaf} />
        </mesh>
      </group>
    ))}
  </group>
);

const Floor: React.FC<{ color: string; alt: string; z?: number }> = ({ color, alt, z = 3 }) => (
  <>
    {Array.from({ length: 14 }).map((_, i) => (
      <mesh key={i} position={[-6.3 + i * 0.9, 0, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.905, 12]} />
        <meshStandardMaterial color={i % 2 ? color : alt} roughness={0.9} />
      </mesh>
    ))}
  </>
);

const Wall: React.FC<{ color: string; z: number; trim?: string }> = ({ color, z, trim = "#FFFFFF" }) => (
  <>
    <mesh position={[0, 4.5, z]} receiveShadow>
      <planeGeometry args={[16, 11]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
    <RBox p={[0, 0.09, z + 0.03]} s={[16, 0.18, 0.06]} color={trim} r={0.01} cast={false} />
  </>
);

const WindowFrame: React.FC<{ position: V3; w?: number; h?: number; sky?: string; blinds?: boolean }> = ({ position, w = 1.3, h = 1.6, sky = C.windowSky, blinds = false }) => (
  <group position={position}>
    <RBox p={[0, 0, 0]} s={[w, h, 0.08]} color="#FFFFFF" r={0.03} cast={false} />
    <mesh position={[0, 0, 0.045]}>
      <planeGeometry args={[w - 0.16, h - 0.16]} />
      <meshStandardMaterial color={sky} emissive={sky} emissiveIntensity={0.15} />
    </mesh>
    {blinds
      ? Array.from({ length: Math.floor((h - 0.2) / 0.16) }).map((_, i) => (
          <mesh key={i} position={[0, h / 2 - 0.16 - i * 0.16, 0.07]} rotation={[0.5, 0, 0]}>
            <boxGeometry args={[w - 0.12, 0.09, 0.01]} />
            <meshStandardMaterial color="#F4F1EA" roughness={0.8} />
          </mesh>
        ))
      : (
        <>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[0.06, h - 0.16, 0.02]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[w - 0.16, 0.06, 0.02]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
        </>
      )}
  </group>
);

// ---------- Leo's desk at home (Leo sits at x 0, hips y 1.0, facing +z) ----------
export const DeskSet: React.FC<{ pizza?: boolean }> = ({ pizza = false }) => (
  <group>
    <Wall color={C.wall} z={-1.7} />
    <Floor color={C.floor} alt={C.floorAlt} />
    <WindowFrame position={[2.4, 3.9, -1.64]} />
    {/* shelf with books */}
    <RBox p={[-1.9, 4.2, -1.45]} s={[1.6, 0.08, 0.45]} color="#FFFFFF" r={0.02} />
    {["#E3262E", "#F6C343", "#38B2AC", "#2C3E66", "#FF8A65"].map((c, i) => (
      <RBox key={i} p={[-2.5 + i * 0.22, 4.5, -1.45]} s={[0.17, 0.52 - (i % 2) * 0.1, 0.36]} color={c} r={0.02} />
    ))}
    <SimplePlant position={[-1.3, 4.24, -1.45]} s={0.7} />
    {/* sticky notes on the wall */}
    {[
      [-0.9, 3.55, "#FFE14D", 0.1],
      [-0.55, 3.3, "#FF9EC4", -0.12],
      [-1.15, 3.2, "#9AE6B4", 0.05],
    ].map(([x, y, c, r], i) => (
      <mesh key={i} position={[x as number, y as number, -1.66]} rotation={[0, 0, r as number]}>
        <planeGeometry args={[0.3, 0.3]} />
        <meshStandardMaterial color={c as string} />
      </mesh>
    ))}
    {/* office chair behind Leo */}
    <RBox p={[0, 0.88, -0.05]} s={[1.15, 0.16, 1.0]} color="#2D3748" r={0.06} />
    <RBox p={[0, 1.75, -0.62]} s={[1.1, 1.4, 0.16]} color="#2D3748" r={0.08} rot={[-0.1, 0, 0]} />
    <mesh position={[0, 0.45, -0.05]}>
      <cylinderGeometry args={[0.06, 0.06, 0.8, 8]} />
      <Mat color="#4A5568" />
    </mesh>
    {/* desk */}
    <RBox p={[0, 1.55, 1.15]} s={[3.6, 0.12, 1.25]} color="#C98B52" r={0.04} />
    <RBox p={[0, 0.8, 1.72]} s={[3.4, 1.4, 0.08]} color="#B9783F" r={0.03} />
    {[-1.7, 1.7].map((x) => (
      <RBox key={x} p={[x, 0.78, 1.15]} s={[0.1, 1.5, 1.1]} color="#B9783F" r={0.03} />
    ))}
    <Laptop position={[-1.05, 1.61, 1.05]} rotationY={0.55} />
    <DeskLamp position={[1.35, 1.61, 0.95]} />
    {pizza ? <PizzaBox position={[0.95, 1.68, 1.25]} rotation={[0, -0.25, 0]} scale={0.75} /> : null}
    <group position={[0.55, 1.77, 1.45]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.13, 0.11, 0.28, 12]} />
        <Mat color="#FFFFFF" rough={0.5} />
      </mesh>
      <mesh position={[0.15, 0, 0]}>
        <torusGeometry args={[0.07, 0.022, 6, 10]} />
        <Mat color="#FFFFFF" rough={0.5} />
      </mesh>
    </group>
  </group>
);

// ---------- the boss's office (character sits at x 0 like Leo) ----------
export const BossSet: React.FC = () => (
  <group>
    <Wall color="#D8C3A5" z={-1.7} trim="#8A5A35" />
    <Floor color="#7A5236" alt="#6E4A30" />
    <RBox p={[0, 0.9, -1.66]} s={[16, 1.8, 0.04]} color="#9C6B43" r={0.01} cast={false} />
    <WindowFrame position={[-1.5, 3.9, -1.64]} w={1.6} h={1.9} sky="#9FD3FF" blinds />
    {/* framed certificate */}
    <RBox p={[1.45, 4.1, -1.66]} s={[1.0, 0.8, 0.05]} color="#C9A227" r={0.02} cast={false} />
    <TextPlane text={"EMPLOYEE\nOF THE YEAR"} p={[1.45, 4.1, -1.62]} w={0.82} h={0.6} color="#2C3E66" bg="#FFF8E7" />
    {/* leather chair */}
    <RBox p={[0, 2.0, -0.62]} s={[1.3, 2.0, 0.22]} color="#5B2C1E" r={0.1} rot={[-0.08, 0, 0]} />
    {/* desk */}
    <RBox p={[0, 1.55, 1.15]} s={[3.6, 0.14, 1.3]} color="#6B3F26" r={0.04} />
    <RBox p={[0, 0.8, 1.74]} s={[3.4, 1.4, 0.08]} color="#5A3420" r={0.03} />
    {/* "#1 BOSS" mug */}
    <group position={[0.75, 1.8, 1.35]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.15, 0.13, 0.36, 14]} />
        <Mat color="#FFFFFF" rough={0.5} />
      </mesh>
      <TextPlane text={"#1\nBOSS"} p={[0, 0.0, 0.152]} w={0.2} h={0.24} color="#E3262E" />
    </group>
    <RBox p={[-0.9, 1.65, 1.2]} s={[0.8, 0.06, 0.6]} color="#FFFFFF" r={0.01} rot={[0, 0.2, 0]} />
  </group>
);

// ---------- Pizza Palace ----------
export const PizzaSet: React.FC = () => (
  <group>
    <Wall color="#F3EDE2" z={-1.7} trim="#C0392B" />
    {/* red tiles on the lower wall */}
    {Array.from({ length: 10 }).map((_, i) =>
      Array.from({ length: 5 }).map((__, j) => (
        <mesh key={`${i}-${j}`} position={[-4.5 + i * 1.0 + (j % 2) * 0.5, 0.3 + j * 0.5, -1.66]}>
          <planeGeometry args={[0.94, 0.44]} />
          <meshStandardMaterial color={(i + j) % 2 ? "#D64535" : "#C0392B"} roughness={0.9} />
        </mesh>
      )),
    )}
    {/* oven mouth with glow */}
    <group position={[1.45, 2.5, -1.6]}>
      <mesh>
        <circleGeometry args={[0.9, 20, 0, Math.PI]} />
        <meshStandardMaterial color="#8C3B2A" flatShading />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <circleGeometry args={[0.6, 20, 0, Math.PI]} />
        <meshStandardMaterial color="#FF9A3C" emissive="#FF7A1C" emissiveIntensity={0.9} />
      </mesh>
    </group>
    {/* sign */}
    <RBox p={[0.05, 4.05, -1.6]} s={[1.9, 0.62, 0.1]} color="#E3262E" r={0.08} cast={false} />
    <TextPlane text="PIZZA PALACE" p={[0.05, 4.05, -1.54]} w={1.75} h={0.45} />
    {/* counter */}
    <RBox p={[0, 1.55, 1.15]} s={[3.6, 0.14, 1.25]} color="#FFFFFF" r={0.04} />
    <RBox p={[0, 0.8, 1.72]} s={[3.4, 1.4, 0.08]} color="#E3262E" r={0.03} />
    <PizzaBox position={[1.05, 1.7, 1.2]} count={3} scale={0.8} />
  </group>
);

// ---------- call centre cubicle ----------
export const CallCenterSet: React.FC = () => (
  <group>
    <Wall color="#B7C3CF" z={-2.6} trim="#8795A3" />
    <Floor color="#7D8B99" alt="#748290" />
    {/* rows of cubicles behind */}
    {[-3.2, -1.1, 1.1, 3.2].map((x) => (
      <RBox key={x} p={[x, 2.4, -2.2]} s={[2.0, 1.6, 0.12]} color="#8FA0B0" r={0.04} />
    ))}
    {/* own cubicle panels */}
    <RBox p={[0, 2.6, -1.4]} s={[3.6, 2.4, 0.12]} color="#9AACBD" r={0.04} />
    <RBox p={[-1.8, 2.3, -0.3]} s={[0.12, 2.0, 2.2]} color="#9AACBD" r={0.04} />
    {/* sticky note with the script */}
    <mesh position={[-0.9, 3.25, -1.33]} rotation={[0, 0, 0.06]}>
      <planeGeometry args={[0.7, 0.5]} />
      <meshStandardMaterial color="#FFE14D" />
    </mesh>
    <TextPlane text={"SAY:\nWARRANTY"} p={[-0.9, 3.25, -1.32]} w={0.62} h={0.42} color="#2D3748" rot={[0, 0, 0.06]} />
    <TextPlane text={"CALLS TODAY: 412"} p={[0.9, 3.55, -1.33]} w={1.3} h={0.25} color="#2D3748" bg="#FFFFFF" />
    {/* desk */}
    <RBox p={[0, 1.55, 1.15]} s={[3.6, 0.12, 1.25]} color="#D9DEE4" r={0.03} />
    <RBox p={[0, 0.8, 1.72]} s={[3.4, 1.4, 0.08]} color="#AEB8C2" r={0.03} />
    {/* monitor */}
    <group position={[1.15, 1.61, 0.95]} rotation={[0, -0.5, 0]}>
      <RBox p={[0, 0.5, 0]} s={[0.9, 0.62, 0.08]} color="#2D3748" r={0.02} />
      <mesh position={[0, 0.5, 0.045]}>
        <planeGeometry args={[0.8, 0.52]} />
        <meshStandardMaterial color="#7FD1FF" emissive="#7FD1FF" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.2, 6]} />
        <Mat color="#2D3748" />
      </mesh>
    </group>
  </group>
);

// ---------- Mom's kitchen ----------
export const KitchenSet: React.FC = () => (
  <group>
    <Wall color="#FFD36E" z={-1.7} />
    <Floor color="#E8D3B0" alt="#DCC6A1" />
    {/* upper cabinets */}
    {[-2.2, -1.0, 1.0, 2.2].map((x) => (
      <group key={x}>
        <RBox p={[x, 5.0, -1.45]} s={[1.1, 1.2, 0.5]} color="#8ED1C0" r={0.05} />
        <mesh position={[x + 0.35, 4.7, -1.19]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <Mat color="#FFFFFF" />
        </mesh>
      </group>
    ))}
    <WindowFrame position={[0, 4.6, -1.64]} w={1.3} h={1.2} sky="#BDE7FF" />
    {/* hanging pans */}
    {[-1.7, -1.35].map((x, i) => (
      <group key={x} position={[x, 3.4 - i * 0.1, -1.6]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.05, 14]} />
          <Mat color="#4A5568" />
        </mesh>
      </group>
    ))}
    {/* fridge with magnets */}
    <RBox p={[2.55, 2.6, -1.2]} s={[1.3, 5.2, 0.9]} color="#F7FAFC" r={0.1} />
    {["#E3262E", "#38B2AC", "#F6C343"].map((c, i) => (
      <mesh key={c} position={[2.2 + i * 0.25, 3.3 - (i % 2) * 0.3, -0.74]}>
        <circleGeometry args={[0.08, 10]} />
        <meshStandardMaterial color={c} />
      </mesh>
    ))}
    {/* counter */}
    <RBox p={[0, 1.55, 1.15]} s={[3.6, 0.14, 1.25]} color="#FFFFFF" r={0.04} />
    <RBox p={[0, 0.8, 1.72]} s={[3.4, 1.4, 0.08]} color="#8ED1C0" r={0.03} />
    {/* pot */}
    <group position={[0.95, 1.85, 1.15]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.36, 0.32, 0.46, 14]} />
        <Mat color="#E3262E" />
      </mesh>
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.33, 0.33, 0.02, 14]} />
        <Mat color="#F6C343" />
      </mesh>
    </group>
  </group>
);

// ---------- Leo's front door, seen from inside: doorway on the right ----------
export const DoorSet: React.FC<{ open?: number }> = ({ open = 1 }) => (
  <group>
    {/* wall with a doorway gap at x 0.7..2.3 */}
    <mesh position={[-3.65, 4.5, -1.2]} receiveShadow>
      <planeGeometry args={[8.7, 11]} />
      <meshStandardMaterial color={C.wall} roughness={0.95} />
    </mesh>
    <mesh position={[6.15, 4.5, -1.2]} receiveShadow>
      <planeGeometry args={[7.7, 11]} />
      <meshStandardMaterial color={C.wall} roughness={0.95} />
    </mesh>
    <mesh position={[1.5, 7.55, -1.2]} receiveShadow>
      <planeGeometry args={[1.6, 4.9]} />
      <meshStandardMaterial color={C.wall} roughness={0.95} />
    </mesh>
    {/* frame */}
    {[0.68, 2.32].map((x) => (
      <RBox key={x} p={[x, 2.55, -1.15]} s={[0.14, 5.1, 0.2]} color="#FFFFFF" r={0.02} />
    ))}
    <RBox p={[1.5, 5.12, -1.15]} s={[1.78, 0.14, 0.2]} color="#FFFFFF" r={0.02} />
    {/* hallway beyond */}
    <mesh position={[1.5, 3, -4]}>
      <planeGeometry args={[8, 8]} />
      <meshStandardMaterial color="#E9D8B8" roughness={0.95} />
    </mesh>
    <mesh position={[1.5, 0.01, -2.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4, 3]} />
      <meshStandardMaterial color="#B98F68" roughness={0.95} />
    </mesh>
    <RBox p={[0.2, 3.2, -3.95]} s={[0.9, 0.12, 0.1]} color="#C9B28C" r={0.02} />
    {/* door swung open into the room, hinged at the right edge */}
    <group position={[2.25, 0, -1.15]} rotation={[0, -open * 1.6, 0]}>
      <RBox p={[-0.78, 2.5, 0]} s={[1.5, 4.95, 0.12]} color="#C98B52" r={0.03} />
      <mesh position={[-1.35, 2.4, 0.09]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <Mat color="#F6C343" />
      </mesh>
    </group>
    <Floor color={C.floor} alt={C.floorAlt} z={4.8} />
    {/* coat hooks */}
    <RBox p={[-1.6, 4.1, -1.15]} s={[1.2, 0.1, 0.1]} color="#FFFFFF" r={0.02} />
    <RBox p={[-1.9, 3.5, -1.05]} s={[0.5, 1.1, 0.18]} color="#E3262E" r={0.08} />
  </group>
);
