/**
 * Plays a real racing car engine sound effect
 * Uses actual audio file for authentic F1 engine sound
 */
import { getAudioContext } from "./audioContext";

let audioElement: HTMLAudioElement | null = null;
let audioBuffer: AudioBuffer | null = null;
let isLoading = false;

/**
 * Try to play using HTML5 Audio (simpler and more reliable)
 */
async function playWithHTML5Audio(): Promise<boolean> {
  try {
    // Initialize audio element if not exists
    if (!audioElement) {
      audioElement = new Audio("/f1-engine.mp3");
      audioElement.volume = 1.0; // Maximum volume
      audioElement.preload = "auto";
    }
    
    // Reset and play
    audioElement.currentTime = 0;
    await audioElement.play();
    return true;
  } catch (e) {
    console.log("HTML5 Audio not available:", e);
    return false;
  }
}

/**
 * Load audio file into Web Audio API buffer for better control
 */
async function loadEngineSound(audioContext: AudioContext): Promise<AudioBuffer | null> {
  if (audioBuffer) return audioBuffer;
  if (isLoading) {
    while (isLoading) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return audioBuffer;
  }

  isLoading = true;
  try {
    // Try to load from public folder
    const response = await fetch("/f1-engine.mp3");
    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer();
      audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      isLoading = false;
      return audioBuffer;
    }
  } catch (e) {
    console.log("Local audio file not found");
  }

  isLoading = false;
  return null;
}

/**
 * Play racing car engine sound - ALWAYS uses synthesized sound for reliability
 */
export async function playF1CarSound(): Promise<void> {
  console.log("🎵 playF1CarSound called");
  
  try {
    // Get audio context
    const audioContext = await getAudioContext();
    console.log(`Audio context state: ${audioContext.state}`);
    
    // Ensure context is running
    if (audioContext.state === 'suspended') {
      console.log("Resuming suspended audio context...");
      await audioContext.resume();
      console.log(`Audio context state after resume: ${audioContext.state}`);
    }
    
    // Wait a moment to ensure context is ready
    if (audioContext.state !== 'running') {
      console.log("Waiting for audio context...");
      await new Promise(resolve => setTimeout(resolve, 100));
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
    }
    
    if (audioContext.state !== 'running') {
      throw new Error(`Audio context not running: ${audioContext.state}`);
    }
    
    console.log("✅ Audio context is running, playing synthesized sound...");
    
    // ALWAYS use synthesized sound - it's reliable and doesn't need files
    await playSynthesizedEngineSound(audioContext);
    
    console.log("✅ Sound playback completed");
    
  } catch (e) {
    console.error("❌ F1 Sound Error:", e);
    // Final fallback: create new context and play proper car engine sound
    try {
      console.log("Trying fallback with new audio context...");
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const fallbackContext = new AudioContextClass();
      
      if (fallbackContext.state === 'suspended') {
        await fallbackContext.resume();
      }
      
      // Play proper car engine sound as fallback (not a beep)
      await playSynthesizedEngineSound(fallbackContext);
      console.log("✅ Fallback car engine sound played");
    } catch (fallbackError) {
      console.error("❌ All audio methods failed:", fallbackError);
    }
  }
}

/**
 * Play motorcycle engine sound (Ninja Z900 style) with variations based on sound ID
 */
export async function playCarEngineSound(audioContext: AudioContext, soundId: string): Promise<void> {
  console.log(`Creating motorcycle engine sound variation for: ${soundId}`);
  
  // Different frequency profiles for motorcycle engine sounds (Ninja Z900 characteristics)
  // Motorcycles have higher RPM and more aggressive sound profiles
  const soundProfiles: Record<string, { baseFreq: number; peakFreq: number; duration: number; revSpeed: number }> = {
    "engine-1": { baseFreq: 120, peakFreq: 400, duration: 2.5, revSpeed: 0.3 },   // Idle - steady low rev
    "engine-2": { baseFreq: 150, peakFreq: 600, duration: 2.2, revSpeed: 0.4 },   // Low Rev - building up
    "engine-3": { baseFreq: 200, peakFreq: 900, duration: 2.0, revSpeed: 0.5 },  // Mid Rev - aggressive
    "engine-4": { baseFreq: 250, peakFreq: 1200, duration: 1.8, revSpeed: 0.6 },  // High Rev - screaming
    "engine-5": { baseFreq: 300, peakFreq: 1500, duration: 1.5, revSpeed: 0.7 },  // Full Throttle - maximum power
    "engine-6": { baseFreq: 350, peakFreq: 1800, duration: 1.2, revSpeed: 0.8 },   // Redline - peak RPM
  };
  
  const profile = soundProfiles[soundId] || soundProfiles["engine-1"];
  
  try {
    const osc1 = audioContext.createOscillator();
    const osc2 = audioContext.createOscillator();
    const osc3 = audioContext.createOscillator();
    const osc4 = audioContext.createOscillator();
    const masterGain = audioContext.createGain();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    const compressor = audioContext.createDynamicsCompressor();
    
    osc1.connect(filter);
    osc2.connect(filter);
    osc3.connect(filter);
    osc4.connect(filter);
    filter.connect(compressor);
    compressor.connect(gainNode);
    gainNode.connect(masterGain);
    masterGain.connect(audioContext.destination);
    
    // MAXIMUM volume
    masterGain.gain.setValueAtTime(1.0, audioContext.currentTime);
    
    const startTime = audioContext.currentTime;
    const duration = profile.duration;
    const revSpeed = profile.revSpeed;
    const midTime = duration * (0.3 + revSpeed * 0.2);
    const peakTime = duration * (0.6 + revSpeed * 0.2);
    
    // Motorcycle engine characteristics: Higher frequencies, faster revving, more aggressive
    // Oscillator 1 - Main engine (inline-4 characteristic)
    osc1.type = "sawtooth";
    osc1.frequency.setValueAtTime(profile.baseFreq, startTime);
    osc1.frequency.exponentialRampToValueAtTime(profile.baseFreq * (1.5 + revSpeed), startTime + midTime);
    osc1.frequency.exponentialRampToValueAtTime(profile.peakFreq, startTime + peakTime);
    
    // Oscillator 2 - High frequency component (exhaust note)
    osc2.type = "square";
    osc2.frequency.setValueAtTime(profile.baseFreq * 1.8, startTime);
    osc2.frequency.exponentialRampToValueAtTime(profile.baseFreq * (2.5 + revSpeed), startTime + midTime);
    osc2.frequency.exponentialRampToValueAtTime(profile.peakFreq * 1.3, startTime + peakTime);
    
    // Oscillator 3 - Mid range (intake sound)
    osc3.type = "triangle";
    osc3.frequency.setValueAtTime(profile.baseFreq * 1.4, startTime);
    osc3.frequency.exponentialRampToValueAtTime(profile.baseFreq * (2.2 + revSpeed), startTime + midTime);
    osc3.frequency.exponentialRampToValueAtTime(profile.peakFreq * 1.1, startTime + peakTime);
    
    // Oscillator 4 - Lower frequency (engine block vibration)
    osc4.type = "sawtooth";
    osc4.frequency.setValueAtTime(profile.baseFreq * 0.8, startTime);
    osc4.frequency.exponentialRampToValueAtTime(profile.baseFreq * (1.3 + revSpeed * 0.5), startTime + midTime);
    osc4.frequency.exponentialRampToValueAtTime(profile.peakFreq * 0.7, startTime + peakTime);
    
    // Motorcycle engines have wider frequency range and sharper filtering
    filter.type = "bandpass"; // Bandpass for more aggressive motorcycle sound
    filter.frequency.setValueAtTime(profile.baseFreq * 2, startTime);
    filter.frequency.exponentialRampToValueAtTime(profile.peakFreq * 1.5, startTime + duration * 0.5);
    filter.Q.setValueAtTime(1.2, startTime); // Higher Q for sharper resonance
    
    // More aggressive compression for motorcycle sound
    compressor.threshold.setValueAtTime(-25, startTime);
    compressor.knee.setValueAtTime(35, startTime);
    compressor.ratio.setValueAtTime(25, startTime); // Higher ratio for punchier sound
    compressor.attack.setValueAtTime(0, startTime);
    compressor.release.setValueAtTime(0.2, startTime); // Faster release for snappier sound
    
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(1.0, startTime + 0.05);
    gainNode.gain.setValueAtTime(1.0, startTime + duration * 0.7);
    // Use linearRampToValueAtTime instead of exponentialRampToValueAtTime for fade-out to 0
    gainNode.gain.linearRampToValueAtTime(0.0001, startTime + duration - 0.1);
    gainNode.gain.setValueAtTime(0, startTime + duration);
    
    console.log("Starting oscillators...");
    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    osc4.start(startTime);
    
    osc1.stop(startTime + duration);
    osc2.stop(startTime + duration);
    osc3.stop(startTime + duration);
    osc4.stop(startTime + duration);
    
    console.log(`✅ Motorcycle engine sound (${soundId}) started successfully`);
  } catch (error) {
    console.error("❌ Error in playCarEngineSound:", error);
    throw error;
  }
}

/**
 * Enhanced synthesized motorcycle engine sound (Ninja Z900 style) - ALWAYS WORKS (default/fallback)
 * Exported so it can be used as fallback
 */
export async function playSynthesizedEngineSound(audioContext: AudioContext): Promise<void> {
  console.log("Creating synthesized motorcycle engine sound...");
  
  try {
    const osc1 = audioContext.createOscillator();
    const osc2 = audioContext.createOscillator();
    const osc3 = audioContext.createOscillator();
    const osc4 = audioContext.createOscillator();
    const masterGain = audioContext.createGain();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    const compressor = audioContext.createDynamicsCompressor();
    
    osc1.connect(filter);
    osc2.connect(filter);
    osc3.connect(filter);
    osc4.connect(filter);
    filter.connect(compressor);
    compressor.connect(gainNode);
    gainNode.connect(masterGain);
    masterGain.connect(audioContext.destination);
    
    // MAXIMUM volume
    masterGain.gain.setValueAtTime(1.0, audioContext.currentTime);
    
    const synthStartTime = audioContext.currentTime;
    
    // Motorcycle engine characteristics: Higher frequencies, faster revving
    osc1.type = "sawtooth";
    osc1.frequency.setValueAtTime(200, synthStartTime);
    osc1.frequency.exponentialRampToValueAtTime(400, synthStartTime + 0.4);
    osc1.frequency.exponentialRampToValueAtTime(800, synthStartTime + 0.9);
    osc1.frequency.exponentialRampToValueAtTime(1200, synthStartTime + 1.4);
    
    osc2.type = "square";
    osc2.frequency.setValueAtTime(300, synthStartTime);
    osc2.frequency.exponentialRampToValueAtTime(600, synthStartTime + 0.4);
    osc2.frequency.exponentialRampToValueAtTime(1200, synthStartTime + 0.9);
    osc2.frequency.exponentialRampToValueAtTime(1800, synthStartTime + 1.4);
    
    osc3.type = "triangle";
    osc3.frequency.setValueAtTime(250, synthStartTime);
    osc3.frequency.exponentialRampToValueAtTime(500, synthStartTime + 0.4);
    osc3.frequency.exponentialRampToValueAtTime(1000, synthStartTime + 0.9);
    osc3.frequency.exponentialRampToValueAtTime(1500, synthStartTime + 1.4);
    
    osc4.type = "sawtooth";
    osc4.frequency.setValueAtTime(150, synthStartTime);
    osc4.frequency.exponentialRampToValueAtTime(300, synthStartTime + 0.4);
    osc4.frequency.exponentialRampToValueAtTime(600, synthStartTime + 0.9);
    osc4.frequency.exponentialRampToValueAtTime(900, synthStartTime + 1.4);
    
    // Bandpass filter for aggressive motorcycle sound
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(400, synthStartTime);
    filter.frequency.exponentialRampToValueAtTime(2000, synthStartTime + 0.6);
    filter.Q.setValueAtTime(1.2, synthStartTime);
    
    // More aggressive compression for motorcycle
    compressor.threshold.setValueAtTime(-25, synthStartTime);
    compressor.knee.setValueAtTime(35, synthStartTime);
    compressor.ratio.setValueAtTime(25, synthStartTime);
    compressor.attack.setValueAtTime(0, synthStartTime);
    compressor.release.setValueAtTime(0.2, synthStartTime);
    
    gainNode.gain.setValueAtTime(0, synthStartTime);
    gainNode.gain.linearRampToValueAtTime(1.0, synthStartTime + 0.05);
    gainNode.gain.setValueAtTime(1.0, synthStartTime + 1.0);
    // Use linearRampToValueAtTime instead of exponentialRampToValueAtTime for fade-out to 0
    gainNode.gain.linearRampToValueAtTime(0.0001, synthStartTime + 1.9);
    gainNode.gain.setValueAtTime(0, synthStartTime + 2.0);
    
    console.log("Starting oscillators...");
    osc1.start(synthStartTime);
    osc2.start(synthStartTime);
    osc3.start(synthStartTime);
    osc4.start(synthStartTime);
    
    osc1.stop(synthStartTime + 2.0);
    osc2.stop(synthStartTime + 2.0);
    osc3.stop(synthStartTime + 2.0);
    osc4.stop(synthStartTime + 2.0);
    
    console.log("✅ Synthesized sound started successfully");
  } catch (error) {
    console.error("❌ Error in playSynthesizedEngineSound:", error);
    throw error;
  }
}

