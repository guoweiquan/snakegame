import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

export type GameStatus = 'idle' | 'running' | 'paused' | 'over';

export interface GridPosition {
  x: number;
  y: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface DifficultyOption {
  key: string;
  label: string;
  speed: number;
  obstacles: number;
}

export interface GameState {
  status: GameStatus;
  snakeBody: GridPosition[];
  direction: Direction;
  nextDirection: Direction;
  foodPosition: GridPosition | null;
  score: number;
  highScore: number;
  tickIntervalMs: number;
  gridWidth: number;
  gridHeight: number;
  obstacles: GridPosition[];
  difficulty: DifficultyOption;
  soundEnabled: boolean;
  speedMultiplier: number;
}

export type GameAction =
  | { type: 'START_GAME'; payload: { difficultyKey: string } }
  | { type: 'PAUSE_GAME' }
  | { type: 'RESUME_GAME' }
  | { type: 'END_GAME' }
  | { type: 'TICK' }
  | { type: 'CHANGE_DIRECTION'; payload: { direction: Direction } }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'SET_DIFFICULTY'; payload: { difficultyKey: string } }
  | { type: 'SET_SPEED_MULTIPLIER'; payload: { multiplier: number } }
  | { type: 'LOAD_HIGH_SCORE'; payload: { highScore: number } };

export const INITIAL_DIFFICULTIES: DifficultyOption[] = [
  { key: 'easy', label: '轻松', speed: 180, obstacles: 0 },
  { key: 'normal', label: '标准', speed: 140, obstacles: 3 },
  { key: 'hard', label: '狂热', speed: 100, obstacles: 6 },
];

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const GameContext = createContext<GameContextValue | undefined>(undefined);

const GRID_SIZE = 24;
const MAX_FOOD_ATTEMPTS = GRID_SIZE * GRID_SIZE;

const serializePosition = (position: GridPosition): string => `${position.x},${position.y}`;

const generateInitialSnake = (): GridPosition[] => {
  const startPosition = Math.floor(GRID_SIZE / 2);
  return [
    { x: startPosition, y: startPosition },
    { x: startPosition - 1, y: startPosition },
    { x: startPosition - 2, y: startPosition },
  ];
};

const getDifficultyConfig = (key: string): DifficultyOption => {
  const fallback = INITIAL_DIFFICULTIES[1];
  return INITIAL_DIFFICULTIES.find((option) => option.key === key) ?? fallback;
};

const readHighScore = (): number => {
  if (typeof window === 'undefined') {
    return 0;
  }

  const stored = window.localStorage.getItem('snake-high-score');
  if (!stored) {
    return 0;
  }

  const parsed = Number.parseInt(stored, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const writeHighScore = (score: number): void => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem('snake-high-score', String(score));
};

const generateFoodPosition = (
  snakeBody: GridPosition[],
  obstacles: GridPosition[],
  gridWidth: number,
  gridHeight: number,
): GridPosition => {
  const occupied = new Set<string>();
  snakeBody.forEach((segment) => occupied.add(serializePosition(segment)));
  obstacles.forEach((obstacle) => occupied.add(serializePosition(obstacle)));

  for (let attempt = 0; attempt < MAX_FOOD_ATTEMPTS; attempt += 1) {
    const x = Math.floor(Math.random() * gridWidth);
    const y = Math.floor(Math.random() * gridHeight);
    const key = `${x},${y}`;
    if (!occupied.has(key)) {
      return { x, y };
    }
  }

  return { x: 0, y: 0 };
};

const generateObstacles = (
  count: number,
  snakeBody: GridPosition[],
  gridWidth: number,
  gridHeight: number,
): GridPosition[] => {
  const obstacles: GridPosition[] = [];
  const occupied = new Set<string>();
  snakeBody.forEach((segment) => occupied.add(serializePosition(segment)));

  while (obstacles.length < count && occupied.size < gridWidth * gridHeight) {
    const x = Math.floor(Math.random() * gridWidth);
    const y = Math.floor(Math.random() * gridHeight);
    const key = `${x},${y}`;

    if (!occupied.has(key)) {
      obstacles.push({ x, y });
      occupied.add(key);
    }
  }

  return obstacles;
};

const INITIAL_STATE: GameState = {
  status: 'idle',
  snakeBody: generateInitialSnake(),
  direction: 'right',
  nextDirection: 'right',
  foodPosition: null,
  score: 0,
  highScore: 0,
  tickIntervalMs: 140,
  gridWidth: GRID_SIZE,
  gridHeight: GRID_SIZE,
  obstacles: [],
  difficulty: getDifficultyConfig('normal'),
  soundEnabled: true,
  speedMultiplier: 1,
};

const moveSnake = (
  snakeBody: GridPosition[],
  direction: Direction,
): { nextSnake: GridPosition[]; newHead: GridPosition } => {
  const head = snakeBody[0];
  let newHead: GridPosition;

  switch (direction) {
    case 'up':
      newHead = { x: head.x, y: head.y - 1 };
      break;
    case 'down':
      newHead = { x: head.x, y: head.y + 1 };
      break;
    case 'left':
      newHead = { x: head.x - 1, y: head.y };
      break;
    case 'right':
    default:
      newHead = { x: head.x + 1, y: head.y };
      break;
  }

  const nextSnake = [newHead, ...snakeBody.slice(0, snakeBody.length - 1)];
  return { nextSnake, newHead };
};

const hasCollision = (
  head: GridPosition,
  snakeBody: GridPosition[],
  gridWidth: number,
  gridHeight: number,
  obstacles: GridPosition[],
): boolean => {
  if (head.x < 0 || head.x >= gridWidth || head.y < 0 || head.y >= gridHeight) {
    return true;
  }

  const occupied = new Set<string>();
  snakeBody.slice(1).forEach((segment) => occupied.add(serializePosition(segment)));

  if (occupied.has(serializePosition(head))) {
    return true;
  }

  return obstacles.some((obstacle) => obstacle.x === head.x && obstacle.y === head.y);
};

const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'START_GAME': {
      const difficulty = getDifficultyConfig(action.payload.difficultyKey);
      const snakeBody = generateInitialSnake();
      const obstacles = generateObstacles(
        difficulty.obstacles,
        snakeBody,
        state.gridWidth,
        state.gridHeight,
      );
      const foodPosition = generateFoodPosition(
        snakeBody,
        obstacles,
        state.gridWidth,
        state.gridHeight,
      );

      return {
        ...state,
        status: 'running',
        snakeBody,
        direction: 'right',
        nextDirection: 'right',
        obstacles,
        foodPosition,
        score: 0,
        tickIntervalMs: Math.round(difficulty.speed / state.speedMultiplier),
        difficulty,
      };
    }
    case 'PAUSE_GAME':
      return state.status === 'running' ? { ...state, status: 'paused' } : state;
    case 'RESUME_GAME':
      return state.status === 'paused' ? { ...state, status: 'running' } : state;
    case 'END_GAME': {
      const nextHighScore = Math.max(state.highScore, state.score);
      writeHighScore(nextHighScore);
      return {
        ...state,
        status: 'over',
        highScore: nextHighScore,
      };
    }
    case 'CHANGE_DIRECTION': {
      if (state.status !== 'running') {
        return state;
      }

      const { direction } = action.payload;
      const oppositeDirections: Record<Direction, Direction> = {
        up: 'down',
        down: 'up',
        left: 'right',
        right: 'left',
      };

      if (direction === oppositeDirections[state.direction]) {
        return state;
      }

      return {
        ...state,
        nextDirection: direction,
      };
    }
    case 'TICK': {
      if (state.status !== 'running' || !state.foodPosition) {
        return state;
      }

      const { nextSnake, newHead } = moveSnake(state.snakeBody, state.nextDirection);
      const didCollide = hasCollision(
        newHead,
        nextSnake,
        state.gridWidth,
        state.gridHeight,
        state.obstacles,
      );

      if (didCollide) {
        const nextHighScore = Math.max(state.highScore, state.score);
        if (nextHighScore > state.highScore) {
          writeHighScore(nextHighScore);
        }

        return {
          ...state,
          snakeBody: nextSnake,
          direction: state.nextDirection,
          status: 'over',
          highScore: nextHighScore,
        };
      }

      const didEatFood =
        newHead.x === state.foodPosition.x && newHead.y === state.foodPosition.y;

      if (didEatFood) {
        const extendedSnake = [newHead, ...state.snakeBody];
        const nextFood = generateFoodPosition(
          extendedSnake,
          state.obstacles,
          state.gridWidth,
          state.gridHeight,
        );
        return {
          ...state,
          snakeBody: extendedSnake,
          direction: state.nextDirection,
          foodPosition: nextFood,
          score: state.score + 10,
        };
      }

      return {
        ...state,
        snakeBody: nextSnake,
        direction: state.nextDirection,
      };
    }
    case 'SET_DIFFICULTY': {
      const difficulty = getDifficultyConfig(action.payload.difficultyKey);
      return {
        ...state,
        difficulty,
        tickIntervalMs: Math.round(difficulty.speed / state.speedMultiplier),
      };
    }
    case 'SET_SPEED_MULTIPLIER': {
      const { multiplier } = action.payload;
      const normalizedMultiplier = multiplier <= 0 ? 1 : multiplier;
      return {
        ...state,
        speedMultiplier: normalizedMultiplier,
        tickIntervalMs: Math.round(state.difficulty.speed / normalizedMultiplier),
      };
    }
    case 'TOGGLE_SOUND':
      return {
        ...state,
        soundEnabled: !state.soundEnabled,
      };
    case 'LOAD_HIGH_SCORE':
      return {
        ...state,
        highScore: action.payload.highScore,
      };
    default:
      return state;
  }
};

export const GameProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [state, dispatch] = useReducer(gameReducer, INITIAL_STATE);

  useEffect(() => {
    const storedHighScore = readHighScore();
    if (storedHighScore > 0) {
      dispatch({ type: 'LOAD_HIGH_SCORE', payload: { highScore: storedHighScore } });
    }
  }, []);

  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGameContext = (): GameContextValue => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGameContext must be used within GameProvider');
  }
  return context;
};
