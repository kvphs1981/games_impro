import { useCallback, useEffect, useRef } from 'react';
import { getSoundManager } from '../utils/soundManager';
import { SoundType } from '../types/gameTypes';

export const useSound = () => {
  const isInitialized = useRef(false);
  const soundManager = getSoundManager();

  useEffect(() => {
    if (!isInitialized.current && typeof window !== 'undefined') {
      // Enable sound interaction on first user interaction
      const enableSound = () => {
        soundManager.enableUserInteraction();
        document.removeEventListener('click', enableSound);
        document.removeEventListener('touchstart', enableSound);
      };
      
      document.addEventListener('click', enableSound, { once: true });
      document.addEventListener('touchstart', enableSound, { once: true });
      
      isInitialized.current = true;
    }
  }, [soundManager]);

  const playSound = useCallback(async (soundType: SoundType, volume?: number) => {
    await soundManager.playSound(soundType, volume);
  }, [soundManager]);

  const stopSound = useCallback((soundType: SoundType) => {
    soundManager.stopSound(soundType);
  }, [soundManager]);

  const toggleMute = useCallback(() => {
    return soundManager.toggleMute();
  }, [soundManager]);

  const isMuted = useCallback(() => {
    return soundManager.isSoundMuted();
  }, [soundManager]);

  return {
    playSound,
    stopSound,
    toggleMute,
    isMuted
  };
};