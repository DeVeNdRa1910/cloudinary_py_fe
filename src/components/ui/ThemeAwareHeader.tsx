"use client";

import { useTheme } from "@/contexts/ThemeContext";
import IgnitionButton from "./IgnitionButton";

export default function ThemeAwareHeader() {
  const { theme } = useTheme();
  const isBlueTheme = theme === "images";
  const borderColor = isBlueTheme ? "#0000ff" : "#ff00ff";
  const logoBg = isBlueTheme ? "rgba(0,0,255,0.2)" : "rgba(255,0,255,0.2)";

  return (
    <header 
      className="sticky top-0 z-50 border-b bg-[rgba(0,0,0,0.9)] backdrop-blur-md transition-all duration-300"
      style={{ borderColor: borderColor }}
      data-scroll
      data-scroll-sticky
      data-scroll-target="#main-content"
    >
      <div className="mx-auto flex w-full max-w-8xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <div 
            className="h-10 w-10 rounded-xl border flex items-center justify-center transition-all duration-300"
            style={{ 
              backgroundColor: logoBg,
              borderColor: borderColor
            }}
          >
            <span className="text-lg">☁️</span>
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-wide text-foreground">
              Cloudinary Media Manager
            </div>
            <div className="text-xs text-(--muted)">
              Images & Files • FastAPI • Next.js
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <IgnitionButton />
          <div className="text-xs text-(--muted) hidden sm:block">
            Powered by Cloudinary
          </div>
        </div>
      </div>
    </header>
  );
}
