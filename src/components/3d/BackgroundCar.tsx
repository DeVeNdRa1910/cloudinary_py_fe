"use client";

import dynamic from "next/dynamic";

// Dynamically import the background car scene to avoid SSR issues
const BackgroundCarScene = dynamic(() => import("@/components/3d/BackgroundCarScene"), {
  ssr: false,
});

interface BackgroundCarProps {
  theme?: "images" | "files";
}

export default function BackgroundCar({ theme = "images" }: BackgroundCarProps) {
  const isBlueTheme = theme === "images";
  const glowColor = isBlueTheme ? "rgba(0,0,255,0.3)" : "rgba(255,0,255,0.3)";
  
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Glow effect behind car */}
      <div 
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, ${glowColor} 0%, transparent 70%)`,
        }}
      />
      {/* Car with higher opacity - full size, no scaling */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-full h-full min-h-screen" style={{ opacity: 0.7 }}>
          <BackgroundCarScene theme={theme} />
        </div>
      </div>
    </div>
  );
}

