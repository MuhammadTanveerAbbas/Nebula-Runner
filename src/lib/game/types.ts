/**
 * All shared TypeScript interfaces and types for Nebula Runner.
 * No inline type definitions should exist outside this file.
 */

export type GameState = "countdown" | "playing" | "ended";

export type PowerUpType = "shield" | "slowmo" | "invincible";

export type MoveDirection = "left" | "right" | "up" | "down";

export type DifficultyTier = "easy" | "medium" | "hard" | "insane";

export type ObstacleType =
  | "asteroid"
  | "debris"
  | "blackhole"
  | "laser"
  | "speedzone";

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
  trail: TrailPoint[];
  speedBoosted: boolean;
  speedBoostEnd: number;
}

export interface TrailPoint {
  x: number;
  y: number;
  alpha: number;
}

export interface Obstacle {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  type: ObstacleType;
  rotation: number;
  rotationSpeed: number;
  /** Pre-computed vertex offsets for asteroid polygon  stored so shape is stable per frame */
  shape: ShapePoint[];
  /** Laser-specific: warning phase timer in ms */
  laserPhase?: "warning" | "active" | "done";
  laserTimer?: number;
  /** Speed zone: full canvas height stripe */
  stripeX?: number;
  /** Whether this asteroid has already been checked for near-miss split */
  splitChecked?: boolean;
}

export interface ShapePoint {
  x: number;
  y: number;
}

export interface ScoreBooster {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  phaseOffset: number;
}

export interface PowerUp {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  type: PowerUpType;
  phaseOffset: number;
}

export interface StarLayer {
  stars: Star[];
  speed: number;
  size: number;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  layer: 0 | 1 | 2;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  lifetime: number;
  maxLifetime: number;
  spiral?: boolean;
  angle?: number;
}

export interface GameStats {
  score: number;
  highScore: number;
  combo: number;
  comboMultiplier: number;
  activePowerUp: PowerUpType | null;
  powerUpTimeLeft: number;
  achievements: string[];
  difficulty: DifficultyTier;
  difficultyJustChanged: boolean;
}

export interface CameraShake {
  x: number;
  y: number;
  intensity: number;
  duration: number;
  elapsed: number;
}

export interface GameData {
  highScore: number;
  totalGames: number;
  totalScore: number;
  achievements: string[];
  lastPlayed: string;
  settings: GameSettings;
}

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  particles: boolean;
  screenShake: boolean;
}

export type SoundName =
  | "collect"
  | "collision"
  | "powerup"
  | "combo"
  | "thruster"
  | "combo_increment"
  | "combo_break"
  | "difficulty_up"
  | "near_miss"
  | "asteroid_split"
  | "laser_warning"
  | "laser_hit"
  | "speed_zone_enter"
  | "power_up_expire";
