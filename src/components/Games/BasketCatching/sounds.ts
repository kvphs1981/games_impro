
export class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: { [key: string]: AudioBuffer } = {};
  private enabled = true;

  constructor() {
    this.initAudioContext();
    this.generateSounds();
  }

  private initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Web Audio API not supported');
    }
  }

  private generateSounds() {
    if (!this.audioContext) return;

    // Generate catch sound (positive)
    this.sounds.catch = this.generateTone(523.25, 0.3, 'sine'); // C5
    
    // Generate correct sound (very positive)
    this.sounds.correct = this.generateChord([523.25, 659.25, 783.99], 0.5); // C-E-G major
    
    // Generate wrong sound (negative)
    this.sounds.wrong = this.generateTone(220, 0.4, 'sawtooth'); // A3
    
    // Generate spawn sound (neutral)
    this.sounds.spawn = this.generateTone(440, 0.2, 'triangle'); // A4
  }

  private generateTone(frequency: number, duration: number, type: OscillatorType = 'sine'): AudioBuffer {
    if (!this.audioContext) return new AudioBuffer({ numberOfChannels: 1, length: 1, sampleRate: 44100 });

    const sampleRate = this.audioContext.sampleRate;
    const frameCount = sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
      const t = i / sampleRate;
      let sample = 0;
      
      if (type === 'sine') {
        sample = Math.sin(2 * Math.PI * frequency * t);
      } else if (type === 'sawtooth') {
        sample = 2 * (t * frequency - Math.floor(t * frequency + 0.5));
      } else if (type === 'triangle') {
        sample = 2 * Math.abs(2 * (t * frequency - Math.floor(t * frequency + 0.5))) - 1;
      }
      
      // Apply envelope (fade out)
      const envelope = Math.max(0, 1 - (t / duration));
      data[i] = sample * envelope * 0.3; // Volume control
    }

    return buffer;
  }

  private generateChord(frequencies: number[], duration: number): AudioBuffer {
    if (!this.audioContext) return new AudioBuffer({ numberOfChannels: 1, length: 1, sampleRate: 44100 });

    const sampleRate = this.audioContext.sampleRate;
    const frameCount = sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
      const t = i / sampleRate;
      let sample = 0;
      
      frequencies.forEach(freq => {
        sample += Math.sin(2 * Math.PI * freq * t) / frequencies.length;
      });
      
      // Apply envelope
      const envelope = Math.max(0, 1 - (t / duration));
      data[i] = sample * envelope * 0.2;
    }

    return buffer;
  }

  async play(soundName: string) {
    if (!this.enabled || !this.audioContext || !this.sounds[soundName]) return;

    try {
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      const source = this.audioContext.createBufferSource();
      source.buffer = this.sounds[soundName];
      source.connect(this.audioContext.destination);
      source.start();
    } catch (error) {
      console.warn('Error playing sound:', error);
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }
}
