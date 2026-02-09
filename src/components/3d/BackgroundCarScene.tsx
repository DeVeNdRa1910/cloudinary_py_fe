"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import RacingCar from "./RacingCar";

interface BackgroundCarSceneProps {
  theme?: "images" | "files";
}

export default function BackgroundCarScene({ theme = "images" }: BackgroundCarSceneProps) {
  return (
    <div className="w-full h-full">
      <Suspense fallback={null}>
        <Canvas
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          dpr={[1, 2]}
          className="w-full h-full"
          camera={{ position: [5, 3, 6], fov: 55 }}
          onCreated={(state) => {
            // Semi-transparent black background
            state.gl.setClearColor("#000000", 0.3);
            state.camera.lookAt(0, 0, 0);
          }}
        >
          {/* Lighting - Enhanced for better visibility */}
          <ambientLight intensity={2.0} />
          <directionalLight position={[5, 10, 5]} intensity={3.0} castShadow />
          <pointLight position={[-3, 4, -3]} intensity={2.5} color="#ffffff" />
          <pointLight position={[3, 4, -3]} intensity={2.5} color="#ffffff" />
          <pointLight position={[0, 5, 0]} intensity={2.0} color="#ff0000" />
          <spotLight position={[0, 8, 0]} angle={0.6} intensity={2.0} color="#ffffff" />
          {/* Additional theme-colored lights for visibility */}
          {theme === "images" ? (
            <>
              <pointLight position={[-5, 3, 0]} intensity={1.5} color="#0000ff" />
              <pointLight position={[5, 3, 0]} intensity={1.5} color="#0000ff" />
            </>
          ) : (
            <>
              <pointLight position={[-5, 3, 0]} intensity={1.5} color="#ff00ff" />
              <pointLight position={[5, 3, 0]} intensity={1.5} color="#ff00ff" />
            </>
          )}

          {/* Environment for better reflections */}
          <Environment preset="night" />

          {/* Racing Car - positioned in center */}
          <RacingCar theme={theme} />
        </Canvas>
      </Suspense>
    </div>
  );
}

