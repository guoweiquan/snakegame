import React from 'react';
import { useGameContext } from '../game/GameContext';
import { useGameLoop } from '../game/useGameLoop';
import { useKeyboardInput } from '../game/useKeyboardInput';
import styles from './ControlPanel.module.css';
import { useTouchControls } from '../game/useTouchControls';

export const ControlPanel: React.FC = () => {
  const { state, dispatch } = useGameContext();
  useGameLoop();
  useKeyboardInput();
  useTouchControls();

  const handleStart = () => {
    dispatch({ type: 'START_GAME', payload: { difficultyKey: state.difficulty.key } });
  };

  const handlePauseToggle = () => {
    dispatch({ type: state.status === 'running' ? 'PAUSE_GAME' : 'RESUME_GAME' });
  };

  const handleRestart = () => {
    dispatch({ type: 'START_GAME', payload: { difficultyKey: state.difficulty.key } });
  };

  const speedOptions = [
    { label: '20%', multiplier: 0.2 },
    { label: '40%', multiplier: 0.4 },
    { label: '60%', multiplier: 0.6 },
    { label: '80%', multiplier: 0.8 },
    { label: '100%', multiplier: 1 },
  ];

  const handleSpeedChange = (multiplier: number) => {
    dispatch({ type: 'SET_SPEED_MULTIPLIER', payload: { multiplier } });
  };

  return (
    <div className={styles.panel}>
      <div className={styles.actions}>
        <button
          type="button"
          onClick={handleStart}
          className={styles.primary}
          aria-label={state.status === 'idle' ? '开始游戏' : '重新开始'}
        >
          {state.status === 'idle' ? '开始游戏' : '重新开始'}
        </button>
        <button
          type="button"
          onClick={handlePauseToggle}
          className={styles.secondary}
          aria-label={state.status === 'running' ? '暂停游戏' : '继续游戏'}
        >
          {state.status === 'running' ? '暂停' : '继续'}
        </button>
        <button
          type="button"
          onClick={handleRestart}
          className={styles.secondary}
          aria-label="重置游戏"
        >
          重来
        </button>
      </div>
      <div className={styles.speedControls}>
        {speedOptions.map((option) => {
          const isActive = Math.abs(option.multiplier - state.speedMultiplier) < 0.001;
          return (
            <button
              key={option.label}
              type="button"
              onClick={() => handleSpeedChange(option.multiplier)}
              className={isActive ? `${styles.speedButton} ${styles.speedButtonActive}` : styles.speedButton}
              aria-pressed={isActive}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <div className={styles.caption}>
        <span>方向键或 W/A/S/D 控制，空格键暂停/继续</span>
      </div>
    </div>
  );
};
