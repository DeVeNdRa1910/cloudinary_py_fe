"use client";

import { useEffect, useRef } from "react";
import LocomotiveScroll from "locomotive-scroll";

interface SmoothScrollProps {
  children: React.ReactNode;
}

export default function SmoothScroll({ children }: SmoothScrollProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const locomotiveScrollRef = useRef<LocomotiveScroll | null>(null);

  useEffect(() => {
    // Wait for DOM to be ready
    if (typeof window === "undefined") return;
    
    if (!scrollRef.current) return;

    // Load CSS dynamically (only if not already loaded)
    if (!document.querySelector('link[href="/locomotive-scroll.css"]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "/locomotive-scroll.css";
      document.head.appendChild(link);
    }

    // Small delay to ensure CSS is loaded
    const initTimer = setTimeout(() => {
      if (!scrollRef.current) return;

      // Initialize Locomotive Scroll (v5 API)
      try {
        locomotiveScrollRef.current = new LocomotiveScroll({
          el: scrollRef.current,
          smooth: true,
          smoothMobile: true,
          resetNativeScroll: true,
          class: "is-revealed",
          lerp: 0.1,
          multiplier: 1,
          firefoxMultiplier: 50,
          touchMultiplier: 2,
          scrollFromAnywhere: false,
          gestureDirection: "vertical",
          reloadOnContextChange: true,
          smartphone: {
            smooth: true,
          },
          tablet: {
            smooth: true,
          },
        } as any);
      } catch (error) {
        console.error("Locomotive Scroll initialization error:", error);
      }
    }, 100);

    // Cleanup on unmount
    return () => {
      clearTimeout(initTimer);
      if (locomotiveScrollRef.current) {
        try {
          locomotiveScrollRef.current.destroy();
        } catch (e) {
          // Ignore destroy errors
        }
      }
      // Remove CSS link
      const link = document.querySelector('link[href*="locomotive-scroll"]');
      if (link) {
        link.remove();
      }
    };
  }, []);

  // Note: Locomotive Scroll v5 handles updates automatically via reloadOnContextChange
  // No manual update() call needed

  return (
    <div ref={scrollRef} data-scroll-container>
      {children}
    </div>
  );
}
