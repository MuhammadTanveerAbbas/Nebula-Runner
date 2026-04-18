/**
 * Pure utility functions shared across game logic.
 * No side effects  all functions are deterministic given their inputs.
 */

import { GAME_CONFIG } from "./constants";

/** Generates a stable irregular polygon for an asteroid.
 *  Vertices are randomized once on spawn and stored  not re-randomized per frame. */
export const createRockShape = (size: number): { x: number; y: number }[] => {
  const numPoints = 7 + Math.floor(Math.random() * 4);
  const angleStep = (Math.PI * 2) / numPoints;
  return Array.from({ length: numPoints }, (_, i) => {
    const angle = i * angleStep;
    const radius = size * (0.7 + Math.random() * 0.6);
    return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
  });
};

/** Circular collision  more accurate than bounding-box for irregular shapes */
export const checkCollision = (
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number,
): boolean => Math.hypot(x1 - x2, y1 - y2) < r1 + r2;

export const calculateComboMultiplier = (combo: number): number =>
  Math.min(
    1 + combo * GAME_CONFIG.COMBO.MULTIPLIER_INCREMENT,
    GAME_CONFIG.COMBO.MAX_MULTIPLIER,
  );

/** Pads score to 6 digits for consistent HUD display */
export const formatScore = (score: number): string =>
  score.toString().padStart(6, "0");

export const lerp = (start: number, end: number, t: number): number =>
  start + (end - start) * t;

/** Converts HSL to an rgba string for canvas drawing */
export const hslToRgba = (
  h: number,
  s: number,
  l: number,
  a: number,
): string => {
  const sn = s / 100;
  const ln = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const f = (n: number) =>
    ln -
    sn *
      Math.min(ln, 1 - ln) *
      Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const r = Math.round(f(0) * 255);
  const g = Math.round(f(8) * 255);
  const b = Math.round(f(4) * 255);
  return `rgba(${r},${g},${b},${a})`;
};
