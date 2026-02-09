"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { playSelectedSound } from "@/utils/soundManager";
import { initAudioContext } from "@/utils/audioContext";

// Dynamically import the 3D car scene to avoid SSR issues
const CarScene = dynamic(() => import("@/components/3d/CarScene"), {
  ssr: false,
});

interface UploadCelebrationProps {
  show: boolean;
  onClose: () => void;
  theme?: "images" | "files";
}

export default function UploadCelebration({ show, onClose, theme = "images" }: UploadCelebrationProps) {
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (show) {
      // Play selected engine sound on show
      const playSound = async () => {
        try {
          // Ensure audio context is initialized and running
          const audioContext = await initAudioContext();
          
          // Ensure context is running
          if (audioContext.state === 'suspended') {
            await audioContext.resume();
          }
          
          // Small delay to ensure context is ready
          await new Promise(resolve => setTimeout(resolve, 100));
          
          // Play the selected sound
          await playSelectedSound();
          console.log("Playing selected sound on upload success");
        } catch (error) {
          console.error("Error playing sound:", error);
          // Try fallback
          try {
            const { playF1CarSound } = await import("@/utils/f1Sound");
            await playF1CarSound();
          } catch (fallbackError) {
            console.error("Fallback also failed:", fallbackError);
          }
        }
      };
      
      playSound();

      // Auto-close after 3 seconds
      const timer = setTimeout(() => {
        onClose();
      }, 3000);

      return () => {
        clearTimeout(timer);
      };
    }
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div 
      className="fixed inset-0 z-9999 flex items-center justify-center bg-[rgba(0,0,0,0.9)] backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl mx-4 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Celebration Content */}
        <div className="text-center mb-6">
          <h2 
            className="text-4xl font-bold mb-2"
            style={{ color: theme === "images" ? "#0000ff" : "#ff00ff" }}
          >
            ✓ Upload Successful!
          </h2>
          <p className="text-lg text-(--muted)">
            Your {theme === "images" ? "image" : "file"} has been uploaded successfully
          </p>
        </div>

        {/* 3D F1 Car Animation */}
        <div className="relative">
          <CarScene height="h-96" theme={theme} />
          {/* Success particles effect */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full animate-ping"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  backgroundColor: theme === "images" ? "#0000ff" : "#ff00ff",
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${1 + Math.random()}s`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Close button */}
        <div className="text-center mt-6">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-lg bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.2)] transition-all duration-300 text-white"
            style={{
              borderColor: theme === "images" ? "#0000ff" : "#ff00ff",
              borderWidth: "1px",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

