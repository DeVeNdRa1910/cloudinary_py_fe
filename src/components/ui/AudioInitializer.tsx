"use client";

import { useEffect } from "react";
import { setupAudioContext } from "@/utils/audioContext";

/**
 * Component that initializes audio context on page load
 * This ensures audio is ready when user interacts
 */
export default function AudioInitializer() {
  useEffect(() => {
    setupAudioContext();
  }, []);

  return null;
}

