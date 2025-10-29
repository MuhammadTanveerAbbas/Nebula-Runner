export type GameState = 'countdown' | 'playing' | 'ended';

export type PowerUpType = 'shield' | 'slowmo' | 'invincible';

export type MoveDirection = "left" | "right" | "up" | "down";

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  targetX: number;
  targetY: number;
  velocityX: number;
  velocityY: number;
  tilt: number;
  trail: { x: number; y: number; alpha: number }[];
}

export interface Obstacle {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  type: 'asteroid' | 'debris' | 'blackhole';
  text?: string;
  rotation: number;
  rotationSpeed: number;
  shape: { x: number; y: number }[];
}

export interface ScoreBooster {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
}

export interface PowerUp {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  type: PowerUpType;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  lifetime: number;
}

export interface GameStats {
  score: number;
  highScore: number;
  combo: number;
  comboMultiplier: number;
  activePowerUp: PowerUpType | null;
  powerUpTimeLeft: number;
  achievements: string[];
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
}

export interface CameraShake {
  x: number;
  y: number;
  intensity: number;
}
