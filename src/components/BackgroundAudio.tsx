import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

// You can replace this with your actual horror background music file
// For now, using a placeholder - add your audio file to public/assets/
const BACKGROUND_MUSIC = "/assets/horror-bg.mp3";

export const BackgroundAudio = () => {
  const audioEnabled = useGameStore((state) => state.audioEnabled);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasInteracted = useRef(false);

  useEffect(() => {
    // Create audio element
    if (!audioRef.current) {
      audioRef.current = new Audio(BACKGROUND_MUSIC);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.3; // Set to 30% volume for background ambience
    }

    const audio = audioRef.current;

    // Function to start audio on user interaction
    const startAudioOnInteraction = () => {
      if (!hasInteracted.current && audioEnabled) {
        audio.play().catch((error) => {
          console.log('Audio autoplay prevented:', error);
        });
        hasInteracted.current = true;
      }
    };

    // Add event listeners for user interaction
    if (!hasInteracted.current) {
      document.addEventListener('click', startAudioOnInteraction, { once: true });
      document.addEventListener('keydown', startAudioOnInteraction, { once: true });
    }

    // Play or pause based on audioEnabled state
    if (audioEnabled && hasInteracted.current) {
      audio.play().catch((error) => {
        console.log('Audio play prevented:', error);
      });
    } else {
      audio.pause();
    }

    // Cleanup on unmount
    return () => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      document.removeEventListener('click', startAudioOnInteraction);
      document.removeEventListener('keydown', startAudioOnInteraction);
    };
  }, [audioEnabled]);

  return null; // This component doesn't render anything
};
