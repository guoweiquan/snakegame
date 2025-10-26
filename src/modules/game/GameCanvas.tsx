import React, { useEffect, useRef } from 'react';
import { useGameContext } from './GameContext';
import styles from './GameCanvas.module.css';

const CELL_SIZE = 20;

const computeCanvasSize = (gridWidth: number, gridHeight: number) => {
  const pixelWidth = gridWidth * CELL_SIZE;
  const pixelHeight = gridHeight * CELL_SIZE;
  const devicePixelRatio = window.devicePixelRatio ?? 1;
  return {
    pixelWidth,
    pixelHeight,
    scaledWidth: pixelWidth * devicePixelRatio,
    scaledHeight: pixelHeight * devicePixelRatio,
    devicePixelRatio,
  };
};

export const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const {
    state: { snakeBody, foodPosition, gridHeight, gridWidth, obstacles, status, score },
  } = useGameContext();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const { pixelHeight, pixelWidth, scaledHeight, scaledWidth, devicePixelRatio } =
      computeCanvasSize(gridWidth, gridHeight);

    canvas.width = scaledWidth;
    canvas.height = scaledHeight;
    canvas.style.width = `${pixelWidth}px`;
    canvas.style.height = `${pixelHeight}px`;

    ctx.scale(devicePixelRatio, devicePixelRatio);

    ctx.fillStyle = '#0d1b2a';
    ctx.fillRect(0, 0, pixelWidth, pixelHeight);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= pixelWidth; x += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, pixelHeight);
      ctx.stroke();
    }
    for (let y = 0; y <= pixelHeight; y += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(pixelWidth, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#4a69bd';
    obstacles.forEach((obstacle) => {
      ctx.fillRect(obstacle.x * CELL_SIZE, obstacle.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    });

    snakeBody.forEach((segment, index) => {
      const gradient = ctx.createLinearGradient(0, 0, CELL_SIZE, CELL_SIZE);
      const headColor = status === 'over' ? '#ff4d6d' : '#38ef7d';
      const bodyColor = '#11998e';
      gradient.addColorStop(0, index === 0 ? headColor : bodyColor);
      gradient.addColorStop(1, '#0feb9e');
      ctx.fillStyle = gradient;
      ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);

      if (index === 0) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(
          segment.x * CELL_SIZE + 2,
          segment.y * CELL_SIZE + 2,
          CELL_SIZE - 4,
          CELL_SIZE - 4,
        );
      }
    });

    if (foodPosition) {
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath();
      ctx.arc(
        foodPosition.x * CELL_SIZE + CELL_SIZE / 2,
        foodPosition.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2 - 2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.font = 'bold 64px Roboto';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`SCORE ${score}`, pixelWidth / 2, pixelHeight / 2);
  }, [snakeBody, foodPosition, gridHeight, gridWidth, obstacles, status, score]);

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }
      const { pixelHeight, pixelWidth, scaledHeight, scaledWidth, devicePixelRatio } =
        computeCanvasSize(gridWidth, gridHeight);
      canvas.width = scaledWidth;
      canvas.height = scaledHeight;
      canvas.style.width = `${pixelWidth}px`;
      canvas.style.height = `${pixelHeight}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(devicePixelRatio, devicePixelRatio);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [gridHeight, gridWidth]);

  return (
    <div className={styles.canvasWrapper}>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
};
