"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scroll, smoothstep, mix } from "../lib/scroll";

const SPAWN_RADIUS = 14;
const KILL_RADIUS = 1.6;

type Particle = {
  px: number; py: number; pz: number;
  vx: number; vy: number; vz: number;
  trail: number;
  hue: number;
};

function spawn(p: Particle) {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const r = SPAWN_RADIUS * (0.85 + Math.random() * 0.15);
  p.px = r * Math.sin(phi) * Math.cos(theta);
  p.py = r * Math.sin(phi) * Math.sin(theta);
  p.pz = r * Math.cos(phi);
  const speed = 0.022 + Math.random() * 0.04;
  p.vx = (-p.px / r) * speed;
  p.vy = (-p.py / r) * speed;
  p.vz = (-p.pz / r) * speed;
  p.trail = 0.15 + Math.random() * 0.5;
  p.hue = Math.random();
}

export function WindParticles({ count = 500 }: { count?: number }) {
  const { geometry, material, particles } = useMemo(() => {
    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const p: Particle = {
        px: 0, py: 0, pz: 0,
        vx: 0, vy: 0, vz: 0,
        trail: 0,
        hue: 0,
      };
      spawn(p);
      const r = Math.sqrt(p.px * p.px + p.py * p.py + p.pz * p.pz);
      const t = Math.random();
      const newR = mix(KILL_RADIUS + 0.3, r, t);
      const scale = newR / r;
      p.px *= scale;
      p.py *= scale;
      p.pz *= scale;
      particles.push(p);
    }

    const positions = new Float32Array(count * 6);
    const hues = new Float32Array(count * 2);
    const ends = new Float32Array(count * 2);

    for (let i = 0; i < count; i++) {
      ends[i * 2 + 0] = 0;
      ends[i * 2 + 1] = 1;
      hues[i * 2 + 0] = particles[i].hue;
      hues[i * 2 + 1] = particles[i].hue;
    }

    const geo = new THREE.BufferGeometry();
    const positionAttr = new THREE.BufferAttribute(positions, 3);
    positionAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("position", positionAttr);
    geo.setAttribute("aHue", new THREE.BufferAttribute(hues, 1));
    geo.setAttribute("aEnd", new THREE.BufferAttribute(ends, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uIntensity: { value: 0 },
      },
      vertexShader: `
        attribute float aHue;
        attribute float aEnd;
        varying float vFade;
        varying float vEnd;
        varying float vHue;

        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float dist = length(position);
          float farFade = smoothstep(14.0, 8.0, dist);
          float closeFade = smoothstep(1.7, 3.5, dist);
          vFade = farFade * closeFade;
          vEnd = aEnd;
          vHue = aHue;
        }
      `,
      fragmentShader: `
        uniform float uIntensity;
        varying float vFade;
        varying float vEnd;
        varying float vHue;

        void main() {
          vec3 cool = vec3(0.7, 0.82, 1.0);
          vec3 warm = vec3(1.0, 0.86, 0.7);
          vec3 color = mix(cool, warm, vHue * 0.5);

          float headWeight = 1.0 - vEnd;
          float a = headWeight * vFade * uIntensity;
          gl_FragColor = vec4(color, a);
        }
      `,
    });

    return { geometry: geo, material: mat, particles };
  }, [count]);

  useFrame((state, delta) => {
    const p = scroll.progress;
    material.uniforms.uIntensity.value =
      mix(0.9, 1.05, smoothstep(0.0, 0.15, p)) *
      (1 - smoothstep(0.5, 0.78, p));

    const positionAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const pos = positionAttr.array as Float32Array;
    const dt = Math.min(delta, 0.05);
    const stepScale = dt * 60;

    for (let i = 0; i < count; i++) {
      const part = particles[i];
      const dist = Math.sqrt(part.px * part.px + part.py * part.py + part.pz * part.pz);

      const accel = 0.05 / Math.max(dist, 1.5);
      const inv = 1 / Math.max(dist, 0.0001);
      part.vx += -part.px * inv * accel * stepScale;
      part.vy += -part.py * inv * accel * stepScale;
      part.vz += -part.pz * inv * accel * stepScale;

      part.px += part.vx * stepScale;
      part.py += part.vy * stepScale;
      part.pz += part.vz * stepScale;

      if (dist < KILL_RADIUS) {
        spawn(part);
      }

      const i6 = i * 6;
      pos[i6 + 0] = part.px;
      pos[i6 + 1] = part.py;
      pos[i6 + 2] = part.pz;

      const tx = part.px - part.vx * stepScale * part.trail * 8;
      const ty = part.py - part.vy * stepScale * part.trail * 8;
      const tz = part.pz - part.vz * stepScale * part.trail * 8;
      pos[i6 + 3] = tx;
      pos[i6 + 4] = ty;
      pos[i6 + 5] = tz;
    }

    positionAttr.needsUpdate = true;
  });

  return <lineSegments geometry={geometry} material={material} frustumCulled={false} />;
}
