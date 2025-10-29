import { GAME_CONFIG } from './constants';

export const createRockShape = (size: number) => {
  const points = [];
  const numPoints = 8 + Math.floor(Math.random() * 5);
  const angleStep = (Math.PI * 2) / numPoints;
  for (let i = 0; i < numPoints; i++) {
    const angle = i * angleStep;
    const radius = size * (0.7 + Math.random() * 0.3);
    points.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    });
  }
  return points;
};

export const checkCollision = (
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number
): boolean => {
  const dist = Math.hypot(x1 - x2, y1 - y2);
  return dist < r1 + r2;
};

export const calculateComboMultiplier = (combo: number): number => {
  return Math.min(
    1 + combo * GAME_CONFIG.COMBO.MULTIPLIER_INCREMENT,
    GAME_CONFIG.COMBO.MAX_MULTIPLIER
  );
};

export const formatScore = (score: number): string => {
  return score.toString().padStart(6, '0');
};

export const lerp = (start: number, end: number, t: number): number => {
  return start + (end - start) * t;
};
