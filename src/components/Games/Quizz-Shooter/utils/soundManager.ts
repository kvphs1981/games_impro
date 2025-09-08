import { GameSounds, SoundType } from "../types/gameTypes";

class SoundManager {
  private sounds: Partial<GameSounds> = {};
  private isMuted: boolean = false;
  private masterVolume: number = 0.7;
  private musicVolume: number = 0.3;
  private sfxVolume: number = 0.5;
  private isInitialized: boolean = false;

  // Sound file paths
  private soundPaths = {
    shoot: "/assets/games/quizshooter/shoot.wav",
    correctHit: "/assets/games/quizshooter/correct.wav",
    wrongHit: "/assets/games/quizshooter/wrong.mp3",
    lifeLost: "/assets/games/quizshooter/life-lost.mp3",
    gameOver: "/assets/games/quizshooter/game-over.mp3",
    gameWin: "/assets/games/quizshooter/game-win.mp3",
    backgroundMusic: "/assets/games/quizshooter/background-music.mp3",
    questionAppear: "/assets/games/quizshooter/question-appear.mp3",
    uiClick: "/assets/games/quizshooter/ui-click.mp3",
    hoverSound: "/assets/games/quizshooter/hover.mp3",
  };

  constructor() {
    if (typeof window !== "undefined") {
      this.initializeSounds();
    }
  }

  private async initializeSounds(): Promise<void> {
    if (this.isInitialized) return;

    try {
      for (const [key, path] of Object.entries(this.soundPaths)) {
        const audio = new Audio();
        audio.preload = "auto";
        audio.src = path;

        // Set initial volumes
        if (key === "backgroundMusic") {
          audio.volume = this.musicVolume * this.masterVolume;
          audio.loop = true;
        } else {
          audio.volume = this.sfxVolume * this.masterVolume;
          audio.loop = false;
        }

        // Handle loading errors gracefully
        audio.onerror = () => {
          console.warn(`Failed to load sound: ${path}`);
        };

        this.sounds[key as SoundType] = audio;
      }

      this.isInitialized = true;
    } catch (error) {
      console.error("Error initializing sounds:", error);
    }
  }

  public async playSound(soundType: SoundType, volume?: number): Promise<void> {
    if (this.isMuted || !this.isInitialized) return;

    const sound = this.sounds[soundType];
    if (!sound) {
      console.warn(`Sound not found: ${soundType}`);
      return;
    }

    try {
      // Reset the audio to the beginning for SFX
      if (soundType !== "backgroundMusic") {
        sound.currentTime = 0;
      }

      // Set custom volume if provided
      if (volume !== undefined) {
        sound.volume = Math.min(1, Math.max(0, volume * this.masterVolume));
      }

      await sound.play();
    } catch (error) {
      // Silently handle autoplay restrictions
      console.warn(`Failed to play sound ${soundType}:`, error);
    }
  }

  public stopSound(soundType: SoundType): void {
    const sound = this.sounds[soundType];
    if (sound) {
      sound.pause();
      sound.currentTime = 0;
    }
  }

  public pauseSound(soundType: SoundType): void {
    const sound = this.sounds[soundType];
    if (sound) {
      sound.pause();
    }
  }

  public resumeSound(soundType: SoundType): void {
    if (this.isMuted) return;

    const sound = this.sounds[soundType];
    if (sound) {
      sound.play().catch((error) => {
        console.warn(`Failed to resume sound ${soundType}:`, error);
      });
    }
  }

  public setMasterVolume(volume: number): void {
    this.masterVolume = Math.min(1, Math.max(0, volume));
    this.updateAllVolumes();
  }

  public setSFXVolume(volume: number): void {
    this.sfxVolume = Math.min(1, Math.max(0, volume));
    this.updateAllVolumes();
  }

  public setMusicVolume(volume: number): void {
    this.musicVolume = Math.min(1, Math.max(0, volume));
    this.updateAllVolumes();
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;

    if (this.isMuted) {
      this.stopSound("backgroundMusic");
    } else {
      this.playSound("backgroundMusic");
    }

    return this.isMuted;
  }

  public isSoundMuted(): boolean {
    return this.isMuted;
  }

  private updateAllVolumes(): void {
    Object.entries(this.sounds).forEach(([key, audio]) => {
      if (audio) {
        if (key === "backgroundMusic") {
          audio.volume = this.musicVolume * this.masterVolume;
        } else {
          audio.volume = this.sfxVolume * this.masterVolume;
        }
      }
    });
  }

  public async enableUserInteraction(): Promise<void> {
    try {
      const promises = Object.values(this.sounds).map(async (audio) => {
        if (audio) {
          try {
            await audio.play();
            audio.pause();
            audio.currentTime = 0;
          } catch (e) {
            // Ignore autoplay errors during initialization
          }
        }
      });
      await Promise.all(promises);
    } catch (error) {
      console.warn("Error enabling user interaction for audio:", error);
    }
  }
}

// Create and export singleton instance
let soundManagerInstance: SoundManager | null = null;

export const getSoundManager = (): SoundManager => {
  if (!soundManagerInstance) {
    soundManagerInstance = new SoundManager();
  }
  return soundManagerInstance;
};

export const soundManager = getSoundManager();
