/**
 * Global Audio Context Manager
 * Ensures audio context is initialized and ready on user interaction
 */

let globalAudioContext: AudioContext | null = null;
let isInitialized = false;

/**
 * Initialize audio context on first user interaction
 * This is required by browser autoplay policies
 */
export async function initAudioContext(): Promise<AudioContext> {
  if (globalAudioContext && globalAudioContext.state !== 'closed') {
    // Resume if suspended
    if (globalAudioContext.state === 'suspended') {
      await globalAudioContext.resume();
    }
    return globalAudioContext;
  }

  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  globalAudioContext = new AudioContextClass();
  
  // Resume immediately if suspended
  if (globalAudioContext.state === 'suspended') {
    await globalAudioContext.resume();
  }
  
  isInitialized = true;
  return globalAudioContext;
}

/**
 * Get or create audio context
 */
export async function getAudioContext(): Promise<AudioContext> {
  if (!isInitialized) {
    // Try to initialize - this will work if user has interacted
    try {
      return await initAudioContext();
    } catch (e) {
      // If initialization fails, create a new context
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      return new AudioContextClass();
    }
  }
  
  return globalAudioContext || await initAudioContext();
}

/**
 * Initialize audio on page load by listening for any user interaction
 */
export function setupAudioContext() {
  if (typeof window === 'undefined') return;
  
  const initOnInteraction = async () => {
    try {
      await initAudioContext();
      // Remove listeners after first successful initialization
      document.removeEventListener('click', initOnInteraction);
      document.removeEventListener('touchstart', initOnInteraction);
      document.removeEventListener('keydown', initOnInteraction);
    } catch (e) {
      console.log('Audio initialization:', e);
    }
  };

  // Listen for any user interaction
  document.addEventListener('click', initOnInteraction, { once: true });
  document.addEventListener('touchstart', initOnInteraction, { once: true });
  document.addEventListener('keydown', initOnInteraction, { once: true });
}

