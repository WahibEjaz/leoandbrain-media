import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera } from "three";
import { V3 } from "../characters/rig";

// Puts the camera exactly where we say and points it at `target` (R3F otherwise aims at the origin).
export const CameraRig: React.FC<{ position: V3; target: V3; fov?: number }> = ({ position, target, fov }) => {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    camera.position.set(...position);
    if (fov) camera.fov = fov;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, position[0], position[1], position[2], target[0], target[1], target[2], fov]);
  return null;
};
