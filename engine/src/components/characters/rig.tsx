import React, { useMemo } from "react";
import { Quaternion, Vector3 } from "three";

export type V3 = [number, number, number];

const UP = new Vector3(0, 1, 0);

// A low-poly tube from point a to point b (used for arms and legs).
export const Limb: React.FC<{
  a: V3;
  b: V3;
  r1: number;
  r2: number;
  sides?: number;
  children: React.ReactNode; // the material
}> = ({ a, b, r1, r2, sides = 6, children }) => {
  const { mid, quat, len } = useMemo(() => {
    const va = new Vector3(...a);
    const vb = new Vector3(...b);
    const dir = vb.clone().sub(va);
    const l = dir.length();
    const q = new Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
    return { mid: va.clone().add(vb).multiplyScalar(0.5), quat: q, len: l };
  }, [a, b]);
  return (
    <mesh position={mid} quaternion={quat} castShadow>
      <cylinderGeometry args={[r2, r1, len, sides]} />
      {children}
    </mesh>
  );
};

// Two-bone IK: returns the middle joint (elbow or knee) for a chain from `root` to `target`.
export const solveJoint = (root: V3, target: V3, lenA: number, lenB: number, pole: V3): V3 => {
  const A = new Vector3(...root);
  const C = new Vector3(...target);
  const dirV = C.clone().sub(A);
  const d = Math.min(dirV.length(), (lenA + lenB) * 0.999);
  const dir = dirV.normalize();
  const cosA = (lenA * lenA + d * d - lenB * lenB) / (2 * lenA * d);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const p = new Vector3(...pole);
  const perp = p.sub(dir.clone().multiplyScalar(p.dot(dir))).normalize();
  const B = A.clone()
    .add(dir.clone().multiplyScalar(lenA * cosA))
    .add(perp.multiplyScalar(lenA * sinA));
  return [B.x, B.y, B.z];
};

// End point of a chain when the target is out of reach (keeps the hand on the straight line).
export const reach = (root: V3, target: V3, maxLen: number): V3 => {
  const A = new Vector3(...root);
  const C = new Vector3(...target);
  const dir = C.clone().sub(A);
  if (dir.length() <= maxLen) return target;
  const P = A.add(dir.normalize().multiplyScalar(maxLen));
  return [P.x, P.y, P.z];
};
