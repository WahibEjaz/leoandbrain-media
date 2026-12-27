// Cinematic layer for every 3D scene (owner, 27 Dec 2026: use the cinematic-blender skill's ten effects).
// Blender/Cycles is too slow for full episodes on this 2-CPU machine, so the same ten effects are
// rebuilt here in three.js. Effect names and order follow the skill:
//  1 procedural noise   -> noisy()         per-object shade jitter for set materials
//  2 softbox key light  -> SoftboxKey      one large soft key from one side, soft shadows
//  3 bump               -> noisy({bump})   procedural surface grain
//  4 scattering         -> Scatter         instanced small pieces (snow, crumbs, confetti, leaves)
//  5 roughness variation-> noisy({rough})  shiny here, dull there
//  6 water              -> (MeshPhysicalMaterial transmission, only when a scene has water)
//  7 practical lights   -> Practical       visible lamp + real light (fairy lights, phone screen, oven)
//  8 steam              -> Steam           soft rising puffs (tea, cooking, breath, smoke)
//  9 depth of field     -> CinematicFX     subject sharp, far background a little soft
// 10 bloom + grade      -> CinematicFX     glow on bright bits, cool shadows, warm highlights, vignette
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, Effect, EffectComposer, RenderPass, EffectPass, BloomEffect, DepthOfFieldEffect, VignetteEffect } from "postprocessing";
import { getInputProps } from "remotion";

type V3 = [number, number, number];

// Set FX off with inputProps {fx:false} (fast drafts, comparisons).
export const fxOn = (): boolean => (getInputProps() as { fx?: boolean }).fx !== false;

// ---------- 10. split-tone grade ----------
const splitToneFrag = /* glsl */ `
uniform vec3 shadowTint;
uniform vec3 lightTint;
uniform float contrast;
uniform float saturation;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = pow(max(inputColor.rgb, 0.0), vec3(1.0 / 2.2)); // grade in display space so 0.5 is mid grey
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, saturation);
  c = (c - 0.5) * contrast + 0.5;
  c += shadowTint * (1.0 - smoothstep(0.0, 0.45, l));
  vec3 tint = lightTint / dot(lightTint, vec3(0.2126, 0.7152, 0.0722)); // warm the hue, keep the brightness
  c *= mix(vec3(1.0), tint, smoothstep(0.55, 1.0, l));
  outputColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), inputColor.a);
}`;
class SplitToneEffect extends Effect {
  constructor({ shadowTint = [0.0, 0.008, 0.018], lightTint = [1.02, 1.0, 0.97], contrast = 1.04, saturation = 1.06 } = {}) {
    super("SplitToneEffect", splitToneFrag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ["shadowTint", new THREE.Uniform(new THREE.Vector3(...shadowTint))],
        ["lightTint", new THREE.Uniform(new THREE.Vector3(...lightTint))],
        ["contrast", new THREE.Uniform(contrast)],
        ["saturation", new THREE.Uniform(saturation)],
      ]),
    });
  }
}
// ---------- 9 + 10. post stack ----------
// Hand-built composer: the @react-three/postprocessing wrapper draws nothing inside Remotion's
// ThreeCanvas (tested 27 Dec 2026); a plain postprocessing EffectComposer works.
// focus: the world point that must be sharp (usually the camera target / Leo's face).
// dof: 0 = off (default), 1 = soft far background. Only for close-ups with real depth behind the subject;
// Leo, the Brain and any on-set text must stay sharp. Keep the look clean like the approved style.
type FxProps = { focus?: V3; dof?: number; bloom?: number; vignette?: number; contrast?: number; saturation?: number };
export const CinematicFX: React.FC<FxProps> = (p) => (fxOn() ? <Composer {...p} /> : null);
const Composer: React.FC<FxProps> = ({ focus, dof = 0, bloom = 0.35, vignette = 0.22, contrast = 1.04, saturation = 1.06 }) => {
  const { gl, scene, camera, size } = useThree();
  const { composer, dofFx } = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera));
    const effects: Effect[] = [];
    let d: DepthOfFieldEffect | null = null;
    if (dof > 0) {
      d = new DepthOfFieldEffect(camera, { focusRange: 0.25, bokehScale: 1.6 * dof, resolutionScale: 0.5 });
      effects.push(d);
    }
    effects.push(new BloomEffect({ intensity: bloom, luminanceThreshold: 0.96, luminanceSmoothing: 0.08, mipmapBlur: true }));
    effects.push(new SplitToneEffect({ contrast, saturation }));
    effects.push(new VignetteEffect({ offset: 0.32, darkness: vignette }));
    c.addPass(new EffectPass(camera, ...effects));
    return { composer: c, dofFx: d };
  }, [gl, scene, camera, dof, bloom, vignette, contrast, saturation]);
  useEffect(() => { const v = gl.getSize(new THREE.Vector2()); composer.setSize(v.x, v.y, false); }, [composer, gl, size.width, size.height]); // the renderer's own size, so nothing gets resampled
  useEffect(() => () => composer.dispose(), [composer]);
  useFrame((_, dt) => {
    if (dofFx && focus) dofFx.target = new THREE.Vector3(...focus);
    composer.render(dt);
  }, 1);
  return null;
};

// ---------- 2. softbox key light ----------
// Drop-in replacement for the old Lights: one big soft key from the left, gentle fill, warm bounce.
export const SoftboxKey: React.FC<{ strength?: number; warm?: boolean }> = ({ strength: k = 1, warm = true }) => (
  <>
    <ambientLight intensity={0.8} />
    <hemisphereLight args={["#FFFFFF", warm ? "#D8B898" : "#B8C4D8", 0.5]} />
    <directionalLight
      position={[-5, 7.5, 8]}
      intensity={2.1 * k}
      color={warm ? "#FFF3E2" : "#FFFFFF"}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-7}
      shadow-camera-right={7}
      shadow-camera-top={8}
      shadow-camera-bottom={-2}
      shadow-bias={-0.0004}
      shadow-radius={9}
    />
    <directionalLight position={[5, 2.5, 6]} intensity={0.6} color="#EAF0FF" />
    <directionalLight position={[0, 4, -6]} intensity={0.55} color="#FFE7C7" />
  </>
);

// ---------- 1, 3, 5. noisy set material ----------
// A MeshStandardMaterial with world-space value noise on colour (amount), roughness range and a
// fine bump. Use for walls, floors, wood, boxes, food. Never on faces, eyes or text.
const noiseChunk = /* glsl */ `
float hsh(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return 0.55*vnoise(p)+0.3*vnoise(p*2.1)+0.15*vnoise(p*4.3); }
`;
export const noisy = (color: string, opts: { amount?: number; scale?: number; rough?: [number, number]; bump?: number; metal?: number; flat?: boolean } = {}) => {
  const { amount = 0.22, scale = 2.5, rough = [0.45, 0.85], bump = 0.0, metal = 0, flat = true } = opts;
  const m = new THREE.MeshStandardMaterial({ color, roughness: (rough[0] + rough[1]) / 2, metalness: metal, flatShading: flat });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.nAmount = { value: amount };
    sh.uniforms.nScale = { value: scale };
    sh.uniforms.nRough = { value: new THREE.Vector2(rough[0], rough[1]) };
    sh.uniforms.nBump = { value: bump };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWp;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed,1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vWp;\nuniform float nAmount; uniform float nScale; uniform vec2 nRough; uniform float nBump;\n${noiseChunk}`)
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat nz = fbm(vWp*nScale);\ndiffuseColor.rgb *= 1.0 + (nz-0.5)*2.0*nAmount;")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(nRough.x, nRough.y, fbm(vWp*nScale*1.7+7.0));")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nif (nBump > 0.0) { float e=0.02; float h0=fbm(vWp*nScale*9.0); vec3 g=vec3(fbm((vWp+vec3(e,0,0))*nScale*9.0)-h0, fbm((vWp+vec3(0,e,0))*nScale*9.0)-h0, fbm((vWp+vec3(0,0,e))*nScale*9.0)-h0); normal = normalize(normal - g*nBump*20.0); }");
  };
  m.customProgramCacheKey = () => `noisy-${amount}-${scale}-${rough.join("-")}-${bump}`;
  return m;
};

// ---------- 4. scattering ----------
// n small pieces scattered on a rectangle (deterministic). Each piece gets its own shade.
export const Scatter: React.FC<{ center: V3; size: [number, number]; n: number; piece: "crumb" | "snow" | "confetti" | "leaf"; colors: string[]; scale?: number; seed?: number }> = ({ center, size, n, piece, colors, scale = 1, seed = 1 }) => {
  const mesh = useMemo(() => {
    const geo = piece === "snow" ? new THREE.IcosahedronGeometry(0.035 * scale, 0) : piece === "confetti" ? new THREE.PlaneGeometry(0.06 * scale, 0.035 * scale) : piece === "leaf" ? new THREE.CircleGeometry(0.06 * scale, 5) : new THREE.DodecahedronGeometry(0.025 * scale, 0);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.8, flatShading: true, side: THREE.DoubleSide });
    const im = new THREE.InstancedMesh(geo, mat, n);
    let s = seed * 9301 + 49297;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const m4 = new THREE.Matrix4();
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28));
      const k = 0.6 + rnd() * 0.8;
      m4.compose(new THREE.Vector3(center[0] + (rnd() - 0.5) * size[0], center[1], center[2] + (rnd() - 0.5) * size[1]), q, new THREE.Vector3(k, k, k));
      im.setMatrixAt(i, m4);
      c.set(colors[Math.floor(rnd() * colors.length)]).offsetHSL(0, 0, (rnd() - 0.5) * 0.12);
      im.setColorAt(i, c);
    }
    im.castShadow = true;
    im.receiveShadow = true;
    return im;
  }, [center.join(","), size.join(","), n, piece, colors.join(","), scale, seed]);
  return <primitive object={mesh} />;
};

// ---------- 7. practical light ----------
// A visible glowing bulb plus a real point light. glow > 1 makes it bloom.
export const Practical: React.FC<{ position: V3; color?: string; glow?: number; energy?: number; radius?: number; distance?: number }> = ({ position, color = "#FFB060", glow = 3, energy = 1.2, radius = 0.06, distance = 4 }) => (
  <group position={position}>
    <mesh>
      <sphereGeometry args={[radius, 12, 8]} />
      <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(glow)} toneMapped={false} />
    </mesh>
    <pointLight color={color} intensity={energy} distance={distance} decay={2} />
  </group>
);

// ---------- 8. steam / smoke ----------
// t: seconds. Soft camera-facing puffs that rise, grow and fade. dark=true for smoke.
const puffTex = (() => {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.5, "rgba(255,255,255,0.45)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
})();
export const Steam: React.FC<{ base: V3; t: number; height?: number; width?: number; count?: number; dark?: boolean; strength?: number; lean?: [number, number] }> = ({ base, t, height = 1.2, width = 0.35, count = 9, dark = false, strength = 1, lean = [0.15, 0] }) => (
  <group position={base}>
    {Array.from({ length: count }).map((_, i) => {
      const life = 2.2;
      const p = ((t + (i * life) / count) % life) / life;
      const x = Math.sin(i * 12.9898 + p * 3) * width * 0.35 + lean[0] * p * height;
      const s = (0.18 + p * 0.55) * width * 2.2;
      const a = Math.sin(p * Math.PI) * 0.42 * strength;
      return (
        <sprite key={i} position={[x, p * height, lean[1] * p]} scale={[s, s, s]}>
          <spriteMaterial map={puffTex ?? undefined} color={dark ? "#3A3A3A" : "#FFFFFF"} transparent opacity={a} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);
