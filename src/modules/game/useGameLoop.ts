import { useEffect, useRef } from 'react';
import { useGameContext } from './GameContext';

export const useGameLoop = (): void => {
  const {
    state: { status, tickIntervalMs },
    dispatch,
  } = useGameContext();

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (status !== 'running') {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      dispatch({ type: 'TICK' });
    }, tickIntervalMs);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [status, tickIntervalMs, dispatch]);
};
