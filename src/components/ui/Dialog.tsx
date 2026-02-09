"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";

export default function Dialog({
  open,
  title,
  description,
  children,
  onClose,
  theme = "images",
}: {
  open: boolean;
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
  theme?: "images" | "files";
}) {
  const isBlueTheme = theme === "images";
  const borderColor = isBlueTheme ? "#0000ff" : "#ff00ff";
  const shadowColor = isBlueTheme ? "rgba(0,0,255,0.3)" : "rgba(255,0,255,0.3)";
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{ perspective: "1000px" }}
    >
      <button
        className="absolute inset-0 bg-[rgba(0,0,0,0.72)] backdrop-blur-sm animate-fade-in"
        aria-label="Close dialog"
        onClick={onClose}
      />

      <div 
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border bg-[rgba(0,0,0,0.95)] backdrop-blur-md animate-scale-in transform-gpu transition-all duration-300 hover:scale-[1.02]"
        style={{
          borderColor: borderColor,
          boxShadow: `0 0 0 1px ${shadowColor}, 0 30px 80px rgba(0,0,0,0.8)`
        }}
      >
        <div className="px-5 pt-5">
          <div className="text-lg font-semibold text-foreground">{title}</div>
          {description ? (
            <div className="mt-1 text-sm text-[color:var(--muted)]">
              {description}
            </div>
          ) : null}
        </div>

        <div className="px-5 pb-5 pt-4">{children}</div>
      </div>
    </div>
  );
}


