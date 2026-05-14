"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scroll, smoothstep, mix } from "../lib/scroll";
import { SIMPLEX_NOISE_3D } from "../lib/glsl";

const DISPLACEMENT_GLSL = `
${SIMPLEX_NOISE_3D}

float displaceFn(vec3 p, float t, float intensity){
  float n1 = snoise(p * 1.1 + vec3(0.0, t * 0.18, 0.0));
  float n2 = snoise(p * 2.4 + vec3(t * 0.22, 0.0, t * 0.11));
  float n3 = snoise(p * 5.5 + vec3(0.0, 0.0, t * 0.35));
  return (n1 * 0.55 + n2 * 0.28 + n3 * 0.12) * intensity;
}
`;

export function OrganicForm() {
  const meshRef = useRef<THREE.Mesh>(null);
  const shaderRef = useRef<{
    uTime: { value: number };
    uIntensity: { value: number };
  } | null>(null);

  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#0a0a14"),
      metalness: 0.2,
      roughness: 0.25,
      iridescence: 1.0,
      iridescenceIOR: 1.5,
      iridescenceThicknessRange: [200, 800],
      clearcoat: 1.0,
      clearcoatRoughness: 0.15,
      sheen: 0.4,
      sheenColor: new THREE.Color("#3a4a6a"),
      sheenRoughness: 0.6,
      envMapIntensity: 1.2,
    });

    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uIntensity = { value: 0.0 };

      shader.vertexShader = `
        uniform float uTime;
        uniform float uIntensity;
        varying float vDisplacement;
        ${DISPLACEMENT_GLSL}
        ${shader.vertexShader}
      `;

      shader.vertexShader = shader.vertexShader.replace(
        "#include <beginnormal_vertex>",
        `
        float eps = 0.001;
        vec3 _t1 = normalize(cross(normal, vec3(1.0, 0.0, 0.0)));
        if (length(_t1) < 0.5) _t1 = normalize(cross(normal, vec3(0.0, 1.0, 0.0)));
        vec3 _t2 = normalize(cross(normal, _t1));

        vec3 _posA = position + _t1 * eps;
        vec3 _posB = position + _t2 * eps;

        float _dC = displaceFn(position, uTime, uIntensity);
        float _dA = displaceFn(_posA, uTime, uIntensity);
        float _dB = displaceFn(_posB, uTime, uIntensity);

        vec3 _displacedC = position + normal * _dC;
        vec3 _displacedA = _posA + normal * _dA;
        vec3 _displacedB = _posB + normal * _dB;

        vec3 objectNormal = normalize(cross(_displacedA - _displacedC, _displacedB - _displacedC));
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3(_t1.xyz);
        #endif

        vDisplacement = _dC;
        `
      );

      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        float _disp = displaceFn(position, uTime, uIntensity);
        vec3 transformed = position + normal * _disp;
        `
      );

      shader.fragmentShader = `
        varying float vDisplacement;
        ${shader.fragmentShader}
      `;

      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        float depthTint = smoothstep(-0.6, 0.6, vDisplacement);
        diffuseColor.rgb = mix(vec3(0.02, 0.03, 0.08), diffuseColor.rgb, 0.3 + depthTint * 0.7);
        diffuseColor.rgb += vec3(0.05, 0.08, 0.15) * depthTint;
        `
      );

      shaderRef.current = shader.uniforms as typeof shaderRef.current;
    };

    return m;
  }, []);

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.6, 96), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = scroll.progress;

    if (shaderRef.current) {
      shaderRef.current.uTime.value = t;
      const intensityCurve =
        smoothstep(0.05, 0.4, p) * 0.6 +
        smoothstep(0.5, 0.85, p) * 0.5;
      const breathing = Math.sin(t * 0.4) * 0.05;
      shaderRef.current.uIntensity.value = intensityCurve + breathing * smoothstep(0.2, 0.4, p);
    }

    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.05 + p * 0.3;
      meshRef.current.rotation.x = Math.sin(t * 0.07) * 0.15;
      const scale = mix(0.6, 1.15, smoothstep(0.0, 0.6, p)) +
                    smoothstep(0.7, 0.95, p) * 0.3;
      meshRef.current.scale.setScalar(scale);
      meshRef.current.position.z = mix(-1.5, 0.8, smoothstep(0.0, 0.85, p));
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} material={material} castShadow receiveShadow />
  );
}
