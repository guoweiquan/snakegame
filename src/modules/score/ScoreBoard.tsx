import React from 'react';
import { useGameContext } from '../game/GameContext';
import styles from './ScoreBoard.module.css';

export const ScoreBoard: React.FC = () => {
  const {
    state: { score, highScore, status },
  } = useGameContext();

  return (
    <div className={styles.scoreBoard}>
      <div className={styles.scoreCard}>
        <span className={styles.label}>当前得分</span>
        <strong className={styles.value}>{score}</strong>
      </div>
      <div className={styles.scoreCard}>
        <span className={styles.label}>最高纪录</span>
        <strong className={styles.value}>{highScore}</strong>
      </div>
      <div className={styles.status}>
        <span>状态：{status === 'running' ? '进行中' : status === 'paused' ? '暂停' : status === 'over' ? '结束' : '未开始'}</span>
      </div>
    </div>
  );
};
