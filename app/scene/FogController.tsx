"use client";

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scroll, smoothstep, mix } from "../lib/scroll";

export function FogController() {
  const { scene } = useThree();

  useFrame(() => {
    const p = scroll.progress;
    if (scene.fog instanceof THREE.FogExp2) {
      const density =
        mix(0.32, 0.07, smoothstep(0.05, 0.55, p)) +
        smoothstep(0.65, 0.85, p) * 0.03 -
        smoothstep(0.92, 1.0, p) * 0.1;
      scene.fog.density = Math.max(0.02, density);

      const r = mix(0.02, 0.05, smoothstep(0.5, 0.95, p)) + smoothstep(0.92, 1.0, p) * 0.95;
      const g = mix(0.025, 0.06, smoothstep(0.5, 0.95, p)) + smoothstep(0.92, 1.0, p) * 0.95;
      const b = mix(0.04, 0.09, smoothstep(0.5, 0.95, p)) + smoothstep(0.92, 1.0, p) * 0.95;
      scene.fog.color.setRGB(r, g, b);

      if (scene.background instanceof THREE.Color) {
        scene.background.setRGB(r * 0.5, g * 0.5, b * 0.5);
      }
    }
  });

  return null;
}
