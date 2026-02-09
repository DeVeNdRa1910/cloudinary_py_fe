"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import RacingCar from "./RacingCar";

interface CarSceneProps {
  className?: string;
  height?: string;
  theme?: "images" | "files";
}

export default function CarScene({ className = "", height = "h-64", theme = "images" }: CarSceneProps) {
  const isBlueTheme = theme === "images";
  const borderColor = isBlueTheme ? "#0000ff" : "#ff00ff";
  const shadowColor = isBlueTheme ? "rgba(0,0,255,0.5)" : "rgba(255,0,255,0.5)";
  const lightColor = isBlueTheme ? "#0000ff" : "#ff00ff";
  const glowFrom = isBlueTheme ? "rgba(0,0,255,0.15)" : "rgba(255,0,255,0.15)";
  const glowTo = isBlueTheme ? "rgba(0,0,255,0.1)" : "rgba(255,0,255,0.1)";

  return (
    <div 
      className={`relative ${height} w-full rounded-xl border-2 overflow-hidden transition-all duration-500 ${className}`}
      style={{
        borderColor: borderColor,
        boxShadow: `0 0 30px ${shadowColor}, 0 0 60px ${shadowColor}, 0 0 90px ${shadowColor}, inset 0 0 30px ${shadowColor}`,
        backgroundColor: "#000000",
        minHeight: "320px"
      }}
    >
      <Suspense fallback={
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-sm text-(--muted)">Loading 3D scene...</div>
        </div>
      }>
        <Canvas
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          dpr={[1, 2]}
          className="w-full h-full"
          camera={{ position: [4, 2, 5], fov: 50 }}
          onCreated={(state) => {
            // Ensure canvas is ready
            state.gl.setClearColor("#000000", 1);
            // Center the camera to look at the origin - 3/4 view angle for better car visibility
            state.camera.lookAt(0, 0, 0);
          }}
        >
          {/* Lighting - Enhanced for red car visibility, centered around origin */}
          <ambientLight intensity={1.5} />
          <directionalLight position={[5, 10, 5]} intensity={2.5} castShadow />
          <pointLight position={[-3, 4, -3]} intensity={2.0} color="#ffffff" />
          <pointLight position={[3, 4, -3]} intensity={2.0} color="#ffffff" />
          <pointLight position={[0, 5, 0]} intensity={1.5} color="#ff0000" />
          <spotLight position={[0, 8, 0]} angle={0.6} intensity={1.5} color="#ffffff" />

          {/* Environment for better reflections */}
          <Environment preset="night" />

          {/* Racing Car - positioned in center */}
          <RacingCar theme={theme} />
        </Canvas>
      </Suspense>
      {/* Glow effect overlay */}
      <div 
        className="absolute inset-0 pointer-events-none bg-linear-to-br transition-all duration-500" 
        style={{
          background: `linear-gradient(to bottom right, ${glowFrom}, transparent, ${glowTo})`
        }}
      />
    </div>
  );
}

