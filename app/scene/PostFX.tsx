"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  DepthOfField,
  Noise,
  Vignette,
  ChromaticAberration,
  HueSaturation,
  BrightnessContrast,
} from "@react-three/postprocessing";
import { BlendFunction, KernelSize, DepthOfFieldEffect, ChromaticAberrationEffect } from "postprocessing";
import { Vector2 } from "three";
import { scroll, smoothstep, mix } from "../lib/scroll";

export function PostFX() {
  const dofRef = useRef<DepthOfFieldEffect>(null);
  const chromaRef = useRef<ChromaticAberrationEffect>(null);
  const { size } = useThree();

  useFrame(() => {
    const p = scroll.progress;

    if (dofRef.current) {
      const focusOnText = smoothstep(0.18, 0.32, p) * (1 - smoothstep(0.42, 0.55, p));
      const focusOnForm = smoothstep(0.45, 0.6, p) * (1 - smoothstep(0.65, 0.78, p));
      const focusOnTextAgain = smoothstep(0.7, 0.82, p);

      const targetFocus =
        mix(8, 4, focusOnForm) +
        focusOnText * -2 +
        focusOnTextAgain * -2.5;

      const dof = dofRef.current as unknown as {
        circleOfConfusionMaterial: { uniforms: { focusDistance: { value: number } } };
        bokehScale: number;
      };
      if (dof.circleOfConfusionMaterial) {
        dof.circleOfConfusionMaterial.uniforms.focusDistance.value = Math.max(0.001, targetFocus / 50);
      }

      const bokeh = mix(2, 5, smoothstep(0.0, 0.5, p)) +
                    smoothstep(0.85, 1.0, p) * 4;
      dof.bokehScale = bokeh;
    }

    if (chromaRef.current) {
      const baseOffset = 0.0008 + Math.abs(scroll.velocity) * 0.00002;
      const burst = smoothstep(0.86, 0.97, p) * 0.012;
      const total = baseOffset + burst;
      chromaRef.current.offset.set(total, total);
    }
  });

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <DepthOfField
        ref={(el) => {
          dofRef.current = el;
        }}
        focusDistance={0.04}
        focalLength={0.06}
        bokehScale={3}
        height={Math.min(720, size.height)}
      />
      <Bloom
        intensity={0.9}
        luminanceThreshold={0.25}
        luminanceSmoothing={0.85}
        kernelSize={KernelSize.LARGE}
        mipmapBlur
      />
      <ChromaticAberration
        ref={(el: ChromaticAberrationEffect | null) => {
          chromaRef.current = el;
        }}
        offset={new Vector2(0.0008, 0.0008)}
        radialModulation={false}
        modulationOffset={0}
        blendFunction={BlendFunction.NORMAL}
      />
      <HueSaturation hue={0} saturation={-0.15} />
      <BrightnessContrast brightness={-0.02} contrast={0.12} />
      <Vignette eskil={false} offset={0.15} darkness={0.85} />
      <Noise opacity={0.06} blendFunction={BlendFunction.OVERLAY} premultiply />
    </EffectComposer>
  );
}
