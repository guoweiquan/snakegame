import React from 'react';
import { INITIAL_DIFFICULTIES, useGameContext } from '../game/GameContext';
import styles from './SettingsPanel.module.css';

export const SettingsPanel: React.FC = () => {
  const {
    state: { difficulty, soundEnabled, status },
    dispatch,
  } = useGameContext();

  const handleDifficultyChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const difficultyKey = event.target.value;
    dispatch({ type: 'SET_DIFFICULTY', payload: { difficultyKey } });

    if (status === 'running') {
      dispatch({ type: 'START_GAME', payload: { difficultyKey } });
    }
  };

  const handleSoundToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.checked;
    if (nextValue !== soundEnabled) {
      dispatch({ type: 'TOGGLE_SOUND' });
    }
  };

  return (
    <div className={styles.settings}>
      <div className={styles.section}>
        <label className={styles.label} htmlFor="difficulty">
          难度选择
        </label>
        <select
          id="difficulty"
          className={styles.select}
          value={difficulty.key}
          onChange={handleDifficultyChange}
        >
          {INITIAL_DIFFICULTIES.map((option) => (
            <option key={option.key} value={option.key}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.section}>
        <label className={styles.toggleLabel} htmlFor="sound">
          <input
            id="sound"
            type="checkbox"
            checked={soundEnabled}
            onChange={handleSoundToggle}
          />
          启用音效
        </label>
      </div>
    </div>
  );
};
