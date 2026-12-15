import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";
import { RBox, TextPlane } from "./CallSets";
import { THEME } from "../../config/theme";
import { V3 } from "../characters/rig";

// Sets and props for Ep04 (the coffee shop): counter, espresso machine, brick wall, cups with names,
// a birthday cake, a party hat and the brain's name sticker. Same matte low-poly look as the other sets.

const C = THEME.colors;
const marker = loadMarker("normal", { weights: ["400"], subsets: ["latin"] });
export const MARKER = `${marker.fontFamily}, 'Comic Relief', cursive`;

const Mat: React.FC<{ color: string; ei?: number; rough?: number }> = ({ color, ei = 0, rough = 0.85 }) => (
  <meshStandardMaterial color={color} flatShading roughness={rough} metalness={0} emissive={ei ? color : "#000000"} emissiveIntensity={ei} />
);

// Waits (with delayRender) until the marker font is ready, so canvas textures never bake a fallback font.
const useMarkerReady = () => {
  const [ready, setReady] = useState(() => typeof document !== "undefined" && document.fonts.check(`80px ${marker.fontFamily}`));
  useEffect(() => {
    if (ready) return;
    const h = delayRender("marker font");
    document.fonts
      .load(`80px ${marker.fontFamily}`)
      .then(() => {
        setReady(true);
        continueRender(h);
      })
      .catch(() => {
        setReady(true);
        continueRender(h);
      });
  }, [ready]);
  return ready;
};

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

const fitFont = (g: CanvasRenderingContext2D, text: string, font: (s: number) => string, size: number, maxW: number) => {
  g.font = font(size);
  const w = g.measureText(text).width;
  if (w > maxW) size *= maxW / w;
  g.font = font(size);
  return size;
};

// ---------- handwriting on a cup sleeve ----------
const SleeveText: React.FC<{ name: string; heart?: boolean; w: number; h: number; p: V3 }> = ({ name, heart, w, h, p }) => {
  const ready = useMarkerReady();
  const tex = useMemo(
    () =>
      canvasTex(512, Math.round((512 * h) / w), (g, W, H) => {
        g.clearRect(0, 0, W, H);
        g.fillStyle = "#1B1B1B";
        g.textAlign = "center";
        g.textBaseline = "middle";
        const label = heart ? `${name} ♥` : name;
        fitFont(g, label, (s) => `400 ${s}px ${MARKER}`, H * 0.72, W * 0.9);
        g.save();
        g.translate(W / 2, H * 0.55);
        g.rotate(-0.05);
        g.fillText(name, heart ? -W * 0.07 : 0, 0);
        if (heart) {
          g.fillStyle = "#E3262E";
          const nw = g.measureText(name).width;
          g.fillText("♥", -W * 0.07 + nw / 2 + H * 0.28, 0);
        }
        g.restore();
      }),
    [name, heart, w, h, ready],
  );
  return (
    <mesh position={p}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
};

// Paper takeaway cup: white body, kraft sleeve with the (wrong) name, white lid. Origin at the cup's centre.
export const Cup: React.FC<{ name?: string; heart?: boolean; position?: V3; rotation?: V3; scale?: number }> = ({
  name = "",
  heart = false,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow>
      <cylinderGeometry args={[0.16, 0.12, 0.44, 14]} />
      <Mat color="#FFFFFF" />
    </mesh>
    <mesh position={[0, 0.0, 0]}>
      <cylinderGeometry args={[0.158, 0.138, 0.2, 14]} />
      <Mat color="#C89A6A" />
    </mesh>
    <mesh position={[0, 0.235, 0]}>
      <cylinderGeometry args={[0.172, 0.172, 0.04, 14]} />
      <Mat color="#F2F2F2" />
    </mesh>
    <mesh position={[0, 0.265, 0]}>
      <cylinderGeometry args={[0.12, 0.16, 0.03, 14]} />
      <Mat color="#F2F2F2" />
    </mesh>
    {name ? <SleeveText name={name} heart={heart} w={0.3} h={0.17} p={[0, 0.005, 0.158]} /> : null}
  </group>
);

// ---------- the brain's "HELLO my name is" sticker (brain space) ----------
export const NameSticker: React.FC<{ name: string; position?: V3; rotation?: V3; scale?: number }> = ({
  name,
  position = [-0.3, -0.26, 0.42],
  rotation = [0.25, -0.25, 0.16],
  scale = 1,
}) => {
  const ready = useMarkerReady();
  const tex = useMemo(
    () =>
      canvasTex(640, 460, (g, W, H) => {
        const r = 46;
        g.clearRect(0, 0, W, H);
        g.beginPath();
        g.roundRect(4, 4, W - 8, H - 8, r);
        g.fillStyle = "#FFFFFF";
        g.fill();
        // red band
        g.save();
        g.beginPath();
        g.roundRect(4, 4, W - 8, H - 8, r);
        g.clip();
        g.fillStyle = "#E3262E";
        g.fillRect(0, 0, W, H * 0.36);
        g.fillRect(0, H * 0.9, W, H * 0.1);
        g.restore();
        g.fillStyle = "#FFFFFF";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `900 ${H * 0.17}px 'DejaVu Sans', Arial, sans-serif`;
        g.fillText("HELLO", W / 2, H * 0.12);
        g.font = `700 ${H * 0.085}px 'DejaVu Sans', Arial, sans-serif`;
        g.fillText("my name is", W / 2, H * 0.27);
        g.fillStyle = "#151515";
        fitFont(g, name, (s) => `400 ${s}px ${MARKER}`, H * 0.38, W * 0.88);
        g.fillText(name, W / 2, H * 0.63);
      }),
    [name, ready],
  );
  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={[0.46, 0.33]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} side={2} />
    </mesh>
  );
};

// ---------- party hat (head space, sits on top of Leo's hair) ----------
export const PartyHat: React.FC = () => {
  const tex = useMemo(
    () =>
      canvasTex(256, 256, (g, W, H) => {
        for (let i = 0; i < 8; i++) {
          g.fillStyle = i % 2 ? "#FFE14D" : "#7C4DFF";
          g.fillRect((i * W) / 8, 0, W / 8, H);
        }
        g.fillStyle = "#FF4F9A";
        for (let k = 0; k < 14; k++) {
          g.beginPath();
          g.arc((k * 53) % W, (k * 97) % H, 9, 0, Math.PI * 2);
          g.fill();
        }
      }),
    [],
  );
  return (
    <group position={[0.08, 0.86, 0.02]} rotation={[0.05, 0, -0.16]}>
      <mesh castShadow>
        <coneGeometry args={[0.26, 0.62, 12, 1, true]} />
        <meshStandardMaterial map={tex} roughness={0.8} side={2} />
      </mesh>
      <mesh position={[0, 0.33, 0]}>
        <icosahedronGeometry args={[0.07, 1]} />
        <Mat color="#FF4F9A" />
      </mesh>
    </group>
  );
};

// ---------- birthday cake on a plate. Origin at the plate. ----------
export const Cake: React.FC<{ position?: V3; lit?: number; t?: number; name?: string }> = ({ position = [0, 0, 0], lit = 1, t = 0, name = "CLEO" }) => (
  <group position={position}>
    <mesh position={[0, 0.02, 0]} receiveShadow>
      <cylinderGeometry args={[0.62, 0.6, 0.04, 18]} />
      <Mat color="#FFFFFF" />
    </mesh>
    <mesh position={[0, 0.22, 0]} castShadow>
      <cylinderGeometry args={[0.5, 0.5, 0.36, 18]} />
      <Mat color="#FFB3CF" />
    </mesh>
    <mesh position={[0, 0.41, 0]}>
      <cylinderGeometry args={[0.52, 0.52, 0.06, 18]} />
      <Mat color="#FFFFFF" />
    </mesh>
    {/* drips */}
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.sin(a) * 0.505, 0.33 - (i % 3) * 0.025, Math.cos(a) * 0.505]} scale={[1, 1.6 + (i % 3) * 0.4, 1]}>
          <icosahedronGeometry args={[0.045, 0]} />
          <Mat color="#FFFFFF" />
        </mesh>
      );
    })}
    <TextPlane text={name} p={[0, 0.22, 0.505]} w={0.62} h={0.2} color="#E3262E" weight={900} />
    {/* candles */}
    {[-0.26, -0.09, 0.09, 0.26].map((x, i) => (
      <group key={x} position={[x, 0.44, i % 2 ? -0.12 : 0.06]}>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.26, 8]} />
          <Mat color={["#7FD1FF", "#FFE14D", "#A8E6CF", "#FF8FB8"][i]} />
        </mesh>
        {lit > 0 ? (
          <mesh position={[0, 0.32 + Math.sin(t * 17 + i) * 0.01, 0]} scale={[lit, lit * (1 + Math.sin(t * 23 + i * 2) * 0.12), lit]}>
            <coneGeometry args={[0.045, 0.13, 8]} />
            <meshBasicMaterial color="#FFC23C" toneMapped={false} />
          </mesh>
        ) : null}
      </group>
    ))}
  </group>
);

// ---------- textures ----------
const useBrickTexture = () =>
  useMemo(() => {
    const t = canvasTex(512, 512, (g, W, H) => {
      g.fillStyle = "#E7C9AE";
      g.fillRect(0, 0, W, H);
      const rows = 8;
      const bh = H / rows;
      for (let r = 0; r < rows; r++) {
        const off = r % 2 ? W / 8 : 0;
        for (let k = -1; k < 4; k++) {
          const x = k * (W / 4) + off;
          const shade = ["#C8664A", "#C25F43", "#CE6D50", "#BF5A40"][(r * 3 + k + 8) % 4];
          g.fillStyle = shade;
          g.fillRect(x + 5, r * bh + 5, W / 4 - 10, bh - 10);
        }
      }
    });
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.repeat.set(5, 4);
    return t;
  }, []);

const useTileTexture = () =>
  useMemo(() => {
    const t = canvasTex(256, 256, (g, W, H) => {
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 2; j++) {
          g.fillStyle = (i + j) % 2 ? "#2F3640" : "#F3EEE4";
          g.fillRect((i * W) / 2, (j * H) / 2, W / 2, H / 2);
        }
    });
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.repeat.set(8, 6);
    return t;
  }, []);

const CupStack: React.FC<{ p: V3; n?: number }> = ({ p, n = 5 }) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => (
      <mesh key={i} position={[0, i * 0.075, 0]}>
        <cylinderGeometry args={[0.15, 0.12, 0.1, 12]} />
        <Mat color={i % 2 ? "#FFFFFF" : "#F4F1EA"} />
      </mesh>
    ))}
  </group>
);

const EspressoMachine: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <RBox p={[0, 0.55, 0]} s={[1.5, 1.1, 0.8]} color="#C9D1D9" r={0.08} />
    <RBox p={[0, 1.16, 0]} s={[1.5, 0.12, 0.8]} color="#2D3748" r={0.03} />
    <RBox p={[0, 0.8, 0.41]} s={[1.2, 0.3, 0.04]} color="#E3262E" r={0.02} cast={false} />
    {[-0.4, 0.4].map((x) => (
      <group key={x} position={[x, 0.42, 0.45]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.14, 10]} />
          <Mat color="#2D3748" />
        </mesh>
        <mesh position={[0, -0.04, 0.12]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.3, 6]} />
          <Mat color="#1A202C" />
        </mesh>
      </group>
    ))}
    {/* cups warming on top */}
    {[-0.45, -0.15, 0.15, 0.45].map((x) => (
      <mesh key={x} position={[x, 1.3, 0]}>
        <cylinderGeometry args={[0.1, 0.08, 0.16, 10]} />
        <Mat color="#FFFFFF" />
      </mesh>
    ))}
  </group>
);

const Pendant: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 1.0, 0]}>
      <cylinderGeometry args={[0.015, 0.015, 2.0, 4]} />
      <Mat color="#2D3748" />
    </mesh>
    <mesh position={[0, -0.05, 0]}>
      <coneGeometry args={[0.38, 0.36, 12, 1, true]} />
      <meshStandardMaterial color="#2F6B4F" flatShading side={2} roughness={0.8} />
    </mesh>
    <mesh position={[0, -0.18, 0]}>
      <sphereGeometry args={[0.13, 10, 8]} />
      <meshBasicMaterial color="#FFF3C4" toneMapped={false} />
    </mesh>
  </group>
);

const Balloon: React.FC<{ p: V3; color: string; t: number; k: number }> = ({ p, color, t, k }) => (
  <group position={[p[0] + Math.sin(t * 1.3 + k) * 0.05, p[1] + Math.sin(t * 1.7 + k * 2) * 0.06, p[2]]}>
    <mesh scale={[1, 1.18, 1]} castShadow>
      <icosahedronGeometry args={[0.36, 2]} />
      <Mat color={color} rough={0.5} />
    </mesh>
    <mesh position={[0, -0.45, 0]}>
      <coneGeometry args={[0.05, 0.08, 6]} />
      <Mat color={color} />
    </mesh>
    <mesh position={[0, -1.3, 0]}>
      <cylinderGeometry args={[0.006, 0.006, 1.7, 4]} />
      <meshBasicMaterial color="#FFFFFF" />
    </mesh>
  </group>
);

const Bunting: React.FC<{ y: number; z: number; x0: number; x1: number }> = ({ y, z, x0, x1 }) => {
  const n = 14;
  const cols = ["#FF4F9A", "#FFE14D", "#7FD1FF", "#A8E6CF", "#B39DDB"];
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
        const sag = Math.sin(((i + 0.5) / n) * Math.PI) * 0.35;
        return (
          <mesh key={i} position={[x, y - sag, z]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.16, 0.36, 3]} />
            <Mat color={cols[i % cols.length]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------- the coffee shop ----------
// World layout: back wall z -3.0, counter top y 2.3 from x -0.15 to 3.8 (front face z -0.25),
// back bench with the espresso machine at z -2.55. Customers stand in front (z > 0), the barista behind.
export const CafeSet: React.FC<{ party?: boolean; t?: number }> = ({ party = false, t = 0 }) => {
  const brick = useBrickTexture();
  const tile = useTileTexture();
  return (
    <group>
      {/* brick back wall */}
      <mesh position={[0, 5, -3.0]} receiveShadow>
        <planeGeometry args={[18, 10]} />
        <meshStandardMaterial map={brick} roughness={0.95} />
      </mesh>
      {/* green wainscot under the brick */}
      <RBox p={[0, 0.9, -2.95]} s={[18, 1.8, 0.08]} color="#2F6B4F" r={0.02} cast={false} />
      {/* checker floor */}
      <mesh position={[0, 0, 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial map={tile} roughness={0.9} />
      </mesh>
      {/* sign */}
      <RBox p={[-1.3, 5.5, -2.9]} s={[1.8, 0.66, 0.12]} color="#2F6B4F" r={0.12} cast={false} />
      <TextPlane text="BEAN THERE" p={[-1.3, 5.55, -2.83]} w={1.6} h={0.38} color="#FFF3C4" />
      <TextPlane text="coffee · cake · chat" p={[-1.3, 5.3, -2.83]} w={1.3} h={0.13} color="#FFF3C4" weight={700} />
      {/* chalkboard menu */}
      <group position={[1.8, 5.0, -2.9]}>
        <RBox p={[0, 0, 0]} s={[2.3, 1.55, 0.08]} color="#8B5A2B" r={0.04} cast={false} />
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[2.1, 1.35]} />
          <meshStandardMaterial color="#26302B" roughness={0.95} />
        </mesh>
        <TextPlane text={"LATTE  4\nFLAT WHITE  4\nCROISSANT  3"} p={[0, -0.02, 0.06]} w={1.8} h={1.1} color="#F4F1EA" weight={700} />
      </group>
      {/* shelf with cups */}
      <RBox p={[-1.5, 4.15, -2.85]} s={[2.4, 0.08, 0.3]} color="#A8743F" r={0.02} />
      {[-2.4, -2.0, -1.6, -1.2, -0.8].map((x, i) => (
        <mesh key={x} position={[x, 4.3, -2.82]}>
          <cylinderGeometry args={[0.12, 0.1, 0.22, 10]} />
          <Mat color={["#FFFFFF", "#A8E6CF", "#FFE14D", "#FFFFFF", "#FF8FB8"][i]} />
        </mesh>
      ))}
      {/* back bench + espresso machine */}
      <RBox p={[1.4, 1.1, -2.6]} s={[6, 2.2, 0.7]} color="#E9E1D3" r={0.04} />
      <EspressoMachine p={[2.35, 2.2, -2.55]} />
      <CupStack p={[0.9, 2.25, -2.5]} n={6} />
      <CupStack p={[0.55, 2.25, -2.5]} n={4} />
      {/* front counter */}
      <RBox p={[1.85, 2.24, -0.6]} s={[4.0, 0.14, 0.9]} color="#F7F3EA" r={0.04} />
      <RBox p={[1.85, 1.1, -0.27]} s={[3.9, 2.2, 0.1]} color="#A8743F" r={0.03} />
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[0.05 + i * 0.5, 1.1, -0.21]}>
          <boxGeometry args={[0.04, 2.1, 0.02]} />
          <Mat color="#8E5F31" />
        </mesh>
      ))}
      {/* pastry case on the counter */}
      <group position={[2.95, 2.32, -0.6]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[1.2, 0.6, 0.7]} />
          <meshStandardMaterial color="#DFF3FF" transparent opacity={0.35} roughness={0.2} />
        </mesh>
        {[-0.35, 0, 0.35].map((x) => (
          <mesh key={x} position={[x, 0.12, 0.05]} rotation={[0, 0, Math.PI / 2]} scale={[0.6, 1, 0.8]}>
            <torusGeometry args={[0.12, 0.07, 6, 10, Math.PI]} />
            <Mat color="#E0A04F" />
          </mesh>
        ))}
      </group>
      {/* tip jar */}
      <mesh position={[1.75, 2.48, -0.45]}>
        <cylinderGeometry args={[0.13, 0.13, 0.32, 10]} />
        <meshStandardMaterial color="#DFF3FF" transparent opacity={0.5} roughness={0.2} />
      </mesh>
      <TextPlane text="TIPS" p={[1.75, 2.5, -0.31]} w={0.24} h={0.09} color="#2D3748" bg="#FFFFFF" />
      {/* pendant lamps */}
      <Pendant p={[-1.2, 6.4, -1.2]} />
      <Pendant p={[1.6, 6.4, -1.2]} />
      {/* plant */}
      <group position={[-3.4, 0, -2.2]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.3, 0.9, 10]} />
          <Mat color={C.plantPot} />
        </mesh>
        {[-1, -0.4, 0.3, 0.9].map((a, i) => (
          <group key={i} position={[0, 0.9, 0]} rotation={[0, a * 1.7, a * 0.5]}>
            <mesh position={[0, 0.6, 0]} scale={[0.5, 1, 0.2]} castShadow>
              <icosahedronGeometry args={[0.5, 1]} />
              <Mat color={C.plantLeaf} />
            </mesh>
          </group>
        ))}
      </group>
      {party ? (
        <group>
          <Bunting y={6.2} z={-2.7} x0={-4.2} x1={4.2} />
          <RBox p={[0.2, 5.4, -2.7]} s={[4.5, 0.55, 0.06]} color="#FFFFFF" r={0.05} cast={false} />
          <TextPlane text="HAPPY BIRTHDAY CLEO!" p={[0.2, 5.4, -2.66]} w={4.3} h={0.44} color="#E3262E" />
          <Balloon p={[-2.9, 4.6, -2.3]} color="#FF4F9A" t={t} k={0} />
          <Balloon p={[-2.35, 4.9, -2.45]} color="#7FD1FF" t={t} k={1} />
          <Balloon p={[3.4, 4.7, -2.3]} color="#FFE14D" t={t} k={2} />
          <Balloon p={[3.95, 4.4, -2.1]} color="#B39DDB" t={t} k={3} />
        </group>
      ) : null}
    </group>
  );
};
