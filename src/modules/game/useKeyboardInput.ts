import { useEffect } from 'react';
import { Direction, useGameContext } from './GameContext';

const KEY_DIRECTION_MAP: Record<string, Direction> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

export const useKeyboardInput = (): void => {
  const { dispatch } = useGameContext();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = KEY_DIRECTION_MAP[event.code];
      if (direction) {
        event.preventDefault();
        dispatch({ type: 'CHANGE_DIRECTION', payload: { direction } });
      }

      if (event.code === 'Space') {
        event.preventDefault();
        dispatch({ type: 'PAUSE_GAME' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dispatch]);
};
