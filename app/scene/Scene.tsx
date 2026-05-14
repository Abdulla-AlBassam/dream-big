"use client";

import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import * as THREE from "three";
import { OrganicForm } from "./OrganicForm";
import { CameraRig } from "./CameraRig";
import { PostFX } from "./PostFX";
import { FogController } from "./FogController";
import { Starfield } from "./Starfield";
import { WindParticles } from "./WindParticles";

export function Scene() {
  return (
    <Canvas
      className="!fixed !inset-0 !w-screen !h-screen"
      gl={{
        antialias: false,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
      }}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 8.5], fov: 35, near: 0.1, far: 100 }}
      onCreated={({ scene, gl }) => {
        scene.background = new THREE.Color("#000000");
        scene.fog = new THREE.FogExp2("#05060a", 0.18);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <FogController />
      <ambientLight intensity={0.05} color="#3a4a6a" />
      <directionalLight
        position={[6, 4, 5]}
        intensity={1.2}
        color="#a8b8d8"
      />
      <directionalLight
        position={[-5, -2, -3]}
        intensity={0.6}
        color="#ff7a4a"
      />
      <pointLight position={[0, 0, 4]} intensity={0.4} color="#ffffff" distance={10} decay={1.5} />
      <Environment preset="warehouse" environmentIntensity={0.6} />
      <CameraRig />
      <Starfield />
      <WindParticles />
      <OrganicForm />
      <PostFX />
    </Canvas>
  );
}
