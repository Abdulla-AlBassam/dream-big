"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { scroll, smoothstep, mix } from "../lib/scroll";

export function CameraRig() {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    function onMove(e: MouseEvent) {
      mouse.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame((state) => {
    const p = scroll.progress;
    const t = state.clock.elapsedTime;

    mouse.current.x += (mouse.current.tx - mouse.current.x) * 0.04;
    mouse.current.y += (mouse.current.ty - mouse.current.y) * 0.04;

    const z = mix(8.5, 3.2, smoothstep(0.0, 0.85, p)) - smoothstep(0.85, 1.0, p) * 0.6;
    const driftX = Math.sin(t * 0.08) * 0.1 + Math.cos(t * 0.05) * 0.05;
    const driftY = Math.sin(t * 0.06) * 0.07 + smoothstep(0.5, 1.0, p) * 0.15;

    const parallaxAmount = mix(0.35, 0.18, smoothstep(0.5, 0.85, p));
    const x = driftX + mouse.current.x * parallaxAmount;
    const y = driftY - mouse.current.y * parallaxAmount * 0.6;

    camera.position.set(x, y, z);
    camera.lookAt(0, 0, 0);
  });

  return null;
}
