import React, { useMemo } from 'react';
import { Direction, useGameContext } from './GameContext';
import styles from './useVirtualButtons.module.css';

interface VirtualButtonsProps {
  onDirection: (direction: Direction) => void;
}

const buttonLabels: Record<Direction, string> = {
  up: '上',
  down: '下',
  left: '左',
  right: '右',
};

export const VirtualButtons: React.FC<VirtualButtonsProps> = ({ onDirection }) => {
  const buttonItems = useMemo(() => Object.entries(buttonLabels), []);

  return (
    <div className={styles.virtualPad}>
      {buttonItems.map(([direction, label]) => (
        <button
          key={direction}
          type="button"
          className={`${styles.button} ${styles[direction as Direction]}`}
          onClick={() => onDirection(direction as Direction)}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export const useVirtualButtons = (): React.ReactNode => {
  const { dispatch } = useGameContext();

  const handleDirectionClick = (direction: Direction) => {
    dispatch({ type: 'CHANGE_DIRECTION', payload: { direction } });
  };

  return <VirtualButtons onDirection={handleDirectionClick} />;
};
