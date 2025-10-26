import { useEffect, useRef } from 'react';
import { useGameContext } from './GameContext';

interface SoundAssets {
  eat: HTMLAudioElement;
  gameOver: HTMLAudioElement;
}

const createAudio = (src: string): HTMLAudioElement => {
  const audio = new Audio(src);
  audio.volume = 0.6;
  audio.preload = 'auto';
  return audio;
};

export const useSound = (): void => {
  const {
    state: { soundEnabled, status },
  } = useGameContext();

  const assetsRef = useRef<SoundAssets | null>(null);
  if (assetsRef.current === null) {
    assetsRef.current = {
      eat: createAudio('/assets/sounds/eat.mp3'),
      gameOver: createAudio('/assets/sounds/game-over.mp3'),
    };
  }

  const previousStatus = useRef(status);

  useEffect(() => {
    const assets = assetsRef.current;
    if (!assets || !soundEnabled) {
      previousStatus.current = status;
      return;
    }

    if (status === 'running' && previousStatus.current !== 'running') {
      assets.eat.play().catch(() => {});
    }

    if (status === 'over' && previousStatus.current !== 'over') {
      assets.gameOver.play().catch(() => {});
    }

    previousStatus.current = status;
  }, [soundEnabled, status]);
};
