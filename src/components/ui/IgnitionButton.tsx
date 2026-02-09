"use client";

import { useState, useEffect, useRef } from "react";
import { ENGINE_SOUNDS, getSelectedSound, setSelectedSound, playSoundById, type EngineSound } from "@/utils/soundManager";

export default function IgnitionButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSound, setSelectedSoundState] = useState<EngineSound>(ENGINE_SOUNDS[0]);
  const [playingSoundId, setPlayingSoundId] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load selected sound from storage
    setSelectedSoundState(getSelectedSound());
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function updatePosition() {
      if (buttonRef.current) {
        const rect = buttonRef.current.getBoundingClientRect();
        setDropdownPosition({
          top: rect.bottom + window.scrollY + 8,
          left: rect.left + window.scrollX,
          width: Math.max(rect.width, 300),
        });
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  const handleSoundSelect = (sound: EngineSound) => {
    setSelectedSoundState(sound);
    setSelectedSound(sound.id);
    setIsOpen(false);
  };

  const handlePlaySound = async (soundId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the list item click
    if (playingSoundId === soundId) return; // Prevent multiple simultaneous plays
    
    setPlayingSoundId(soundId);
    console.log(`🔊 User clicked play for sound: ${soundId}`);
    
    try {
      // Ensure audio context is initialized (user interaction unlocks audio)
      const { initAudioContext } = await import("@/utils/audioContext");
      const audioContext = await initAudioContext();
      
      // Ensure context is running
      if (audioContext.state === 'suspended') {
        console.log("Resuming suspended audio context...");
        await audioContext.resume();
      }
      
      // Small delay to ensure context is ready
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Play the sound
      await playSoundById(soundId);
      console.log(`✅ Sound playback started for: ${soundId}`);
    } catch (error) {
      console.error("❌ Error playing sound:", error);
      // Try direct fallback
      try {
        console.log("Trying direct fallback...");
        const { playF1CarSound } = await import("@/utils/f1Sound");
        await playF1CarSound();
      } catch (fallbackError) {
        console.error("❌ Fallback also failed:", fallbackError);
        alert("Sound playback failed. Please check browser audio permissions and try again.");
      }
    }
    setTimeout(() => {
      setPlayingSoundId(null);
    }, 3000);
  };

  return (
    <div ref={buttonRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 rounded-lg bg-[rgba(255,0,0,0.2)] hover:bg-[rgba(255,0,0,0.3)] border border-[#ff0000] text-white text-sm font-medium transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-2"
        title="Set Ignition Sound"
      >
        <span className="transition-transform duration-300">
          🔥
        </span>
        <span>Set Ignition</span>
        <span className={`transition-transform duration-300 text-xs ${isOpen ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && typeof window !== "undefined" && (
        <div
          className="fixed rounded-xl border border-[#ff0000] bg-[rgba(0,0,0,0.95)] backdrop-blur-md shadow-2xl overflow-hidden animate-scale-in z-[1000]"
          style={{
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`,
            width: `${dropdownPosition.width}px`,
            boxShadow: "0 10px 40px rgba(0,0,0,0.8), 0 0 20px rgba(255,0,0,0.4)",
          }}
        >
          <div className="p-2">
            <div className="text-xs text-(--muted) px-3 py-2 mb-1">Select Engine Sound:</div>
            {ENGINE_SOUNDS.map((sound) => {
              const isSelected = sound.id === selectedSound.id;
              const isPlaying = playingSoundId === sound.id;
              return (
                <div
                  key={sound.id}
                  onClick={() => handleSoundSelect(sound)}
                  className={`
                    w-full px-3 py-2.5 rounded-lg
                    transition-all duration-200
                    flex items-center justify-between gap-2
                    cursor-pointer
                    ${
                      isSelected
                        ? "font-semibold text-foreground bg-[rgba(255,0,0,0.15)]"
                        : "text-(--muted) hover:text-foreground hover:bg-[rgba(255,0,0,0.1)]"
                    }
                  `}
                >
                  <div className="flex items-center gap-2 flex-1">
                    <span>{sound.name}</span>
                    {isSelected && (
                      <span className="text-base text-[#ff0000]">✓</span>
                    )}
                  </div>
                  
                  {/* Individual Play Button */}
                  <button
                    type="button"
                    onClick={(e) => handlePlaySound(sound.id, e)}
                    disabled={isPlaying}
                    className={`
                      px-2 py-1 rounded-md
                      transition-all duration-200
                      flex items-center justify-center
                      disabled:opacity-50 disabled:cursor-not-allowed
                      ${
                        isPlaying
                          ? "bg-[rgba(255,0,0,0.3)] border border-[#ff0000]"
                          : "bg-[rgba(255,0,0,0.15)] hover:bg-[rgba(255,0,0,0.25)] border border-[rgba(255,0,0,0.3)]"
                      }
                    `}
                    title="Play this sound"
                  >
                    <span className="text-sm transition-transform duration-300">
                      {isPlaying ? '⏸' : '▶'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
