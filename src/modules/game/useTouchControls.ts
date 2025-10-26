import { useEffect } from 'react';
import { Direction, useGameContext } from './GameContext';

interface Point {
  x: number;
  y: number;
}

const MIN_SWIPE_DISTANCE = 32;

const detectDirection = (start: Point, end: Point): Direction | null => {
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);

  if (absX < MIN_SWIPE_DISTANCE && absY < MIN_SWIPE_DISTANCE) {
    return null;
  }

  if (absX > absY) {
    return deltaX > 0 ? 'right' : 'left';
  }

  return deltaY > 0 ? 'down' : 'up';
};

export const useTouchControls = (): void => {
  const { dispatch } = useGameContext();

  useEffect(() => {
    let touchStart: Point | null = null;

    const handleTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      touchStart = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (!touchStart) {
        return;
      }

      const touch = event.changedTouches[0];
      const endPoint: Point = { x: touch.clientX, y: touch.clientY };
      const direction = detectDirection(touchStart, endPoint);
      if (direction) {
        dispatch({ type: 'CHANGE_DIRECTION', payload: { direction } });
      }
      touchStart = null;
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [dispatch]);
};
