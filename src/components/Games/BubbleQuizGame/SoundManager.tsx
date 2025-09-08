import { useRef, useCallback, useEffect } from 'react';

export class SoundManager {
  private audioContext: AudioContext | null = null;
  private masterGainNode: GainNode | null = null;
  private underwaterFilter: BiquadFilterNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private backgroundSound: AudioBufferSourceNode | null = null;
  private backgroundGainNode: GainNode | null = null;
  private isInitialized = false;
  private sounds: Map<string, AudioBuffer> = new Map();

  async initialize() {
    if (this.isInitialized) return;
    
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // **FIX 1: Ensure audio context is running**
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }
      
      this.masterGainNode = this.audioContext.createGain();
      this.masterGainNode.gain.value = 0.4; // Increased volume
      
      // Create underwater filter effect
      this.underwaterFilter = this.audioContext.createBiquadFilter();
      this.underwaterFilter.type = 'lowpass';
      this.underwaterFilter.frequency.value = 1200; // Higher frequency for clearer sound
      this.underwaterFilter.Q.value = 1;
      
      // Create reverb for underwater echo
      this.reverbNode = this.audioContext.createConvolver();
      await this.createReverbBuffer();
      
      // Connect audio nodes
      this.masterGainNode.connect(this.underwaterFilter);
      this.underwaterFilter.connect(this.reverbNode);
      this.reverbNode.connect(this.audioContext.destination);
      
      // Generate sound effects
      await this.generateSounds();
      
      this.isInitialized = true;
      console.log('Sound system initialized, context state:', this.audioContext.state);
    } catch (error) {
      console.warn('Could not initialize audio:', error);
    }
  }

  private async createReverbBuffer() {
    if (!this.audioContext || !this.reverbNode) return;
    
    const sampleRate = this.audioContext.sampleRate;
    const length = sampleRate * 2;
    const impulse = this.audioContext.createBuffer(2, length, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        const decay = Math.pow(1 - i / length, 2);
        channelData[i] = (Math.random() * 2 - 1) * decay * 0.3;
      }
    }
    
    this.reverbNode.buffer = impulse;
  }

  private async generateSounds() {
    if (!this.audioContext) return;
    
    const bubblePopBuffer = this.createBubblePopSound();
    this.sounds.set('bubblePop', bubblePopBuffer);
    
    const correctBuffer = this.createCorrectSound();
    this.sounds.set('correct', correctBuffer);
    
    const wrongBuffer = this.createWrongSound();
    this.sounds.set('wrong', wrongBuffer);
    
    // **FIX 2: Create longer, more detailed ambient sound**
    const ambientBuffer = this.createImprovedAmbientSound();
    this.sounds.set('ambient', ambientBuffer);
  }

  private createBubblePopSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.3;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const envelope = Math.exp(-t * 8);
      
      const freq1 = 300 + Math.sin(t * 50) * 100;
      const freq2 = 800 + Math.sin(t * 30) * 200;
      const freq3 = 1200 + Math.sin(t * 20) * 150;
      
      const wave1 = Math.sin(2 * Math.PI * freq1 * t) * 0.4;
      const wave2 = Math.sin(2 * Math.PI * freq2 * t) * 0.3;
      const wave3 = Math.sin(2 * Math.PI * freq3 * t) * 0.2;
      
      const noise = (Math.random() * 2 - 1) * 0.1;
      data[i] = (wave1 + wave2 + wave3 + noise) * envelope;
    }
    
    return buffer;
  }

  private createCorrectSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.5;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    const frequencies = [261.63, 329.63, 392.00, 523.25];
    
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const noteIndex = Math.floor(t * frequencies.length * 2);
      const freq = frequencies[Math.min(noteIndex, frequencies.length - 1)];
      
      const envelope = Math.exp(-t * 3) * (1 - t / duration);
      const wave = Math.sin(2 * Math.PI * freq * t);
      
      data[i] = wave * envelope * 0.4;
    }
    
    return buffer;
  }

  private createWrongSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.4;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const freq = 200 - t * 100;
      const envelope = Math.exp(-t * 5);
      const wave = Math.sign(Math.sin(2 * Math.PI * freq * t));
      data[i] = wave * envelope * 0.3;
    }
    
    return buffer;
  }

  // **FIX 3: Improved ambient sound generation**
  private createImprovedAmbientSound(): AudioBuffer {
    if (!this.audioContext) throw new Error('Audio context not initialized');
    
    const sampleRate = this.audioContext.sampleRate;
    const duration = 15; // Longer duration for smoother loop
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      
      for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        
        // Ocean waves with varying amplitudes
        const wave1 = Math.sin(2 * Math.PI * 0.05 * t) * 0.15;
        const wave2 = Math.sin(2 * Math.PI * 0.08 * t) * 0.12;
        const wave3 = Math.sin(2 * Math.PI * 0.12 * t) * 0.08;
        const wave4 = Math.sin(2 * Math.PI * 0.03 * t) * 0.1; // Very slow wave
        
        // Bubble sounds with random timing
        let bubbleSound = 0;
        if (Math.random() < 0.0008) { // Reduced frequency
          const bubbleFreq = 150 + Math.random() * 300;
          const bubbleEnv = Math.exp(-((t % 2) * 6));
          bubbleSound = Math.sin(2 * Math.PI * bubbleFreq * t) * 0.04 * bubbleEnv;
        }
        
        // Subtle noise for water texture
        const noise = (Math.random() * 2 - 1) * 0.015;
        
        // Add slight channel variation for stereo effect
        const channelOffset = channel === 0 ? 0 : Math.sin(t * 0.1) * 0.02;
        
        data[i] = (wave1 + wave2 + wave3 + wave4 + bubbleSound + noise + channelOffset) * 0.7;
      }
    }
    
    return buffer;
  }

  playSound(soundName: string, volume: number = 1) {
    if (!this.isInitialized || !this.audioContext || !this.masterGainNode) return;
    
    // **FIX 4: Resume audio context if suspended**
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    
    const buffer = this.sounds.get(soundName);
    if (!buffer) return;
    
    try {
      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();
      
      source.buffer = buffer;
      gainNode.gain.value = volume;
      
      source.connect(gainNode);
      gainNode.connect(this.masterGainNode);
      
      source.start();
      
      source.onended = () => {
        try {
          source.disconnect();
          gainNode.disconnect();
        } catch (e) {
          // Ignore disconnect errors
        }
      };
    } catch (error) {
      console.warn('Error playing sound:', error);
    }
  }

  // **FIX 5: Improved ambient loop with proper state management**
  async playAmbientLoop() {
    console.log('Starting ambient loop...');
    
    if (!this.isInitialized || !this.audioContext || !this.masterGainNode) {
      console.warn('Audio system not ready');
      return;
    }

    // **FIX 6: Always try to resume audio context first**
    if (this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
        console.log('Audio context resumed');
      } catch (error) {
        console.warn('Failed to resume audio context:', error);
        return;
      }
    }
    
    const buffer = this.sounds.get('ambient');
    if (!buffer) {
      console.warn('Ambient buffer not found');
      return;
    }
    
    // Stop any existing ambient sound
    this.stopAmbientLoop();
    
    try {
      this.backgroundSound = this.audioContext.createBufferSource();
      this.backgroundGainNode = this.audioContext.createGain();
      
      this.backgroundSound.buffer = buffer;
      this.backgroundSound.loop = true;
      this.backgroundSound.loopStart = 0;
      this.backgroundSound.loopEnd = buffer.duration;
      
      // Lower volume for background ambience
      this.backgroundGainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      this.backgroundGainNode.gain.linearRampToValueAtTime(0.25, this.audioContext.currentTime + 2);
      
      this.backgroundSound.connect(this.backgroundGainNode);
      this.backgroundGainNode.connect(this.masterGainNode);
      
      this.backgroundSound.start(0);
      
      console.log('Ambient sound started successfully');
      
      // Handle if the sound stops unexpectedly
      this.backgroundSound.onended = () => {
        console.log('Background sound ended unexpectedly');
        this.backgroundSound = null;
        this.backgroundGainNode = null;
      };
      
    } catch (error) {
      console.warn('Error starting ambient sound:', error);
      this.backgroundSound = null;
      this.backgroundGainNode = null;
    }
  }

  stopAmbientLoop() {
    if (this.backgroundSound) {
      try {
        // Fade out before stopping
        if (this.backgroundGainNode && this.audioContext) {
          this.backgroundGainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.5);
          
          setTimeout(() => {
            if (this.backgroundSound) {
              this.backgroundSound.stop();
              this.backgroundSound.disconnect();
            }
            if (this.backgroundGainNode) {
              this.backgroundGainNode.disconnect();
            }
          }, 600);
        } else {
          this.backgroundSound.stop();
          this.backgroundSound.disconnect();
        }
      } catch (error) {
        console.warn('Error stopping ambient sound:', error);
      }
      this.backgroundSound = null;
      this.backgroundGainNode = null;
    }
  }

  setVolume(volume: number) {
    if (this.masterGainNode) {
      this.masterGainNode.gain.setValueAtTime(
        Math.max(0, Math.min(1, volume)), 
        this.audioContext?.currentTime || 0
      );
    }
  }

  suspend() {
    if (this.audioContext && this.audioContext.state === 'running') {
      this.audioContext.suspend();
    }
  }

  async resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
      } catch (error) {
        console.warn('Failed to resume audio context:', error);
      }
    }
  }

  // **FIX 7: Add method to check if ambient is playing**
  isAmbientPlaying(): boolean {
    return this.backgroundSound !== null && this.audioContext?.state === 'running';
  }

  // **FIX 8: Add method to get audio context state**
  getAudioState(): string {
    return this.audioContext?.state || 'not initialized';
  }
}

// **FIX 9: Updated hook with better user interaction handling**
export const useSoundManager = () => {
  const soundManagerRef = useRef<SoundManager>(new SoundManager());

  const initializeSound = useCallback(async () => {
    try {
      await soundManagerRef.current.initialize();
    } catch (error) {
      console.warn('Sound initialization failed:', error);
    }
  }, []);

  // **FIX 10: Enhanced ambient loop with user interaction**
  const playAmbientLoop = useCallback(async () => {
    await soundManagerRef.current.playAmbientLoop();
  }, []);

  const playSound = useCallback((soundName: string, volume: number = 1) => {
    soundManagerRef.current.playSound(soundName, volume);
  }, []);

  const stopAmbientLoop = useCallback(() => {
    soundManagerRef.current.stopAmbientLoop();
  }, []);

  const setVolume = useCallback((volume: number) => {
    soundManagerRef.current.setVolume(volume);
  }, []);

  const suspendAudio = useCallback(() => {
    soundManagerRef.current.suspend();
  }, []);

  const resumeAudio = useCallback(async () => {
    await soundManagerRef.current.resume();
  }, []);

  // **FIX 11: Add method to check ambient status**
  const isAmbientPlaying = useCallback(() => {
    return soundManagerRef.current.isAmbientPlaying();
  }, []);

  const getAudioState = useCallback(() => {
    return soundManagerRef.current.getAudioState();
  }, []);

  // **FIX 12: Auto-handle user interaction for mobile**
  useEffect(() => {
    let hasInteracted = false;

    const handleFirstInteraction = async () => {
      if (!hasInteracted) {
        hasInteracted = true;
        console.log('First user interaction detected');
        
        try {
          await initializeSound();
          // Small delay to ensure audio context is ready
          setTimeout(async () => {
            await playAmbientLoop();
          }, 100);
        } catch (error) {
          console.warn('Failed to start audio on interaction:', error);
        }

        // Remove listeners after first interaction
        document.removeEventListener('touchstart', handleFirstInteraction);
        document.removeEventListener('mousedown', handleFirstInteraction);
        document.removeEventListener('keydown', handleFirstInteraction);
      }
    };

    // Add listeners for various interaction types
    document.addEventListener('touchstart', handleFirstInteraction, { once: true });
    document.addEventListener('mousedown', handleFirstInteraction, { once: true });
    document.addEventListener('keydown', handleFirstInteraction, { once: true });

    return () => {
      document.removeEventListener('touchstart', handleFirstInteraction);
      document.removeEventListener('mousedown', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [initializeSound, playAmbientLoop]);

  return {
    initializeSound,
    playSound,
    playAmbientLoop,
    stopAmbientLoop,
    setVolume,
    suspendAudio,
    resumeAudio,
    isAmbientPlaying,
    getAudioState,
    soundManager: soundManagerRef.current
  };
};
