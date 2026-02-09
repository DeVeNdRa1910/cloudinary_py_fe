/**
 * Sound Manager - Manages motorcycle engine sound selection and playback (Ninja Z900 style)
 */

export interface EngineSound {
  id: string;
  name: string;
  url: string;
}

// 6 different motorcycle engine sounds (Ninja Z900 style)
export const ENGINE_SOUNDS: EngineSound[] = [
  {
    id: "engine-1",
    name: "Ninja Z900 - Idle",
    url: "/engine-sounds/engine-1.mp3"
  },
  {
    id: "engine-2",
    name: "Ninja Z900 - Low Rev",
    url: "/engine-sounds/engine-2.mp3"
  },
  {
    id: "engine-3",
    name: "Ninja Z900 - Mid Rev",
    url: "/engine-sounds/engine-3.mp3"
  },
  {
    id: "engine-4",
    name: "Ninja Z900 - High Rev",
    url: "/engine-sounds/engine-4.mp3"
  },
  {
    id: "engine-5",
    name: "Ninja Z900 - Full Throttle",
    url: "/engine-sounds/engine-5.mp3"
  },
  {
    id: "engine-6",
    name: "Ninja Z900 - Redline",
    url: "/engine-sounds/engine-6.mp3"
  }
];

const STORAGE_KEY = "selected-engine-sound";

/**
 * Get the currently selected engine sound
 */
export function getSelectedSound(): EngineSound {
  if (typeof window === "undefined") return ENGINE_SOUNDS[0];
  
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const sound = ENGINE_SOUNDS.find(s => s.id === stored);
    if (sound) return sound;
  }
  
  return ENGINE_SOUNDS[0]; // Default to first sound
}

/**
 * Set the selected engine sound
 */
export function setSelectedSound(soundId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, soundId);
}

/**
 * Play the selected engine sound
 */
export async function playSelectedSound(): Promise<void> {
  const sound = getSelectedSound();
  await playEngineSound(sound);
}

/**
 * Play a specific engine sound by ID
 */
export async function playSoundById(soundId: string): Promise<void> {
  const sound = ENGINE_SOUNDS.find(s => s.id === soundId);
  if (sound) {
    await playEngineSound(sound);
  } else {
    // Fallback to selected sound
    await playSelectedSound();
  }
}

/**
 * Play a specific engine sound with unique characteristics based on sound ID
 */
async function playEngineSound(sound: EngineSound): Promise<void> {
  console.log(`🎵 Attempting to play sound: ${sound.id}`);
  
  try {
    // Initialize audio context first
    const { initAudioContext } = await import("./audioContext");
    const audioContext = await initAudioContext();
    
    // Ensure context is running
    if (audioContext.state === 'suspended') {
      console.log("Audio context suspended, resuming...");
      await audioContext.resume();
    }
    
    // Wait a moment for context to be ready
    await new Promise(resolve => setTimeout(resolve, 50));
    
    // Verify audio context is running
    if (audioContext.state !== 'running') {
      console.log("Audio context not running, attempting to resume...");
      await audioContext.resume();
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    if (audioContext.state !== 'running') {
      throw new Error(`Audio context not running: ${audioContext.state}`);
    }
    
    // Play synthesized motorcycle engine sound with variations based on sound ID
    console.log(`Playing synthesized motorcycle engine sound: ${sound.id}...`);
    const { playCarEngineSound } = await import("./f1Sound");
    await playCarEngineSound(audioContext, sound.id);
    console.log("✅ Sound playback initiated");
    
  } catch (error) {
    console.error("❌ Error in playEngineSound:", error);
    // Try the default F1 sound as fallback
    try {
      const { playF1CarSound } = await import("./f1Sound");
      await playF1CarSound();
    } catch (fallbackError) {
      console.error("❌ All sound methods failed:", fallbackError);
    }
  }
}

