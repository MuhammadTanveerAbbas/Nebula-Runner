// Game Configuration Constants
export const GAME_CONFIG = {
  PLAYER: {
    WIDTH: 20,
    HEIGHT: 30,
    COLLISION_RADIUS_MULTIPLIER: 0.35,
    TILT_SPEED: 0.15,
    MAX_TILT: 0.3,
    TRAIL_LENGTH: 8,
  },
  OBSTACLES: {
    BASE_SPAWN_INTERVAL: 400,
    MIN_SPAWN_INTERVAL: 100,
    SPAWN_INTERVAL_DECREASE_RATE: 500,
    DEBRIS_CHANCE: 0.6,
    MTA_CHANCE: 0.15,
    MIN_SIZE: 4,
    MAX_SIZE: 12,
    DEBRIS_SIZE_MULTIPLIER: 0.5,
    DEBRIS_SPEED_MULTIPLIER: 1.5,
    BASE_SPEED: 1,
    SPEED_INCREASE_RATE: 2000,
  },
  BOOSTERS: {
    SPAWN_INTERVAL: 6000,
    SIZE: 15,
    BASE_SPEED: 3,
    SPEED_INCREASE_RATE: 4000,
    SCORE_VALUE: 25,
    PULSE_SPEED: 200,
    PULSE_AMOUNT: 2,
  },
  BLACK_HOLES: {
    SPAWN_INTERVAL: 12000,
    MIN_SIZE: 30,
    MAX_SIZE: 55,
    BASE_SPEED: 2,
    SPEED_INCREASE_RATE: 5000,
    PULL_RANGE_MULTIPLIER: 5,
    PULL_STRENGTH: 1.2,
    COLLISION_RADIUS_MULTIPLIER: 0.7,
    MIN_SCORE_TO_SPAWN: 20,
  },
  POWER_UPS: {
    SPAWN_INTERVAL: 15000,
    SIZE: 18,
    BASE_SPEED: 2.5,
    DURATION: 5000,
  },
  STARS: {
    COUNT: 100, // Reduced for mobile performance
    MIN_SIZE: 0.5,
    MAX_SIZE: 3,
    MIN_SPEED: 0.2,
    MAX_SPEED: 0.7,
    WARP_SPEED_MAX: 10,
    WARP_SPEED_SCORE_DIVISOR: 500,
  },
  PARTICLES: {
    COLLISION_COUNT: 30, // Reduced for mobile performance
    COLLECTION_COUNT: 15, // Reduced for mobile performance
    MAX_LIFETIME: 60, // Reduced for mobile performance
    MIN_SPEED: 2,
    MAX_SPEED: 6,
    GLOW_INTENSITY: 15, // Reduced for mobile performance
  },
  SCREEN_SHAKE: {
    DURATION: 200,
    INTENSITY: 8,
  },
  CAMERA: {
    SHAKE_DECAY: 0.9,
    ZOOM_SPEED: 0.05,
  },
  COMBO: {
    TIMEOUT: 3000,
    MULTIPLIER_INCREMENT: 0.5,
    MAX_MULTIPLIER: 5,
  },
  COUNTDOWN: {
    DURATION: 3,
    GO_DURATION: 1000,
  },
  ACHIEVEMENTS: {
    FIRST_BLOOD: 10,
    COMBO_MASTER: 20,
    SURVIVOR: 100,
    LEGEND: 500,
  },
  DIFFICULTY: {
    EASY_THRESHOLD: 50,
    MEDIUM_THRESHOLD: 150,
    HARD_THRESHOLD: 300,
  },
} as const;

export const COLORS = {
  DEBRIS: 'hsl(0 100% 60%)', // Red - dangerous
  ASTEROID: 'hsl(30 100% 50%)', // Orange - dangerous
  BOOSTER: 'hsl(150 100% 60%)', // Green - good
  PLAYER: 'hsl(var(--foreground))',
  MTA_TEXT: 'hsl(var(--background))',
  BLACK_HOLE_INNER: 'hsl(260 100% 20%)', // Purple - dangerous
  BLACK_HOLE_OUTER: 'hsl(260 100% 5%)',
  SHIELD: 'hsl(200 100% 60%)', // Blue - protective
  SLOW_MO: 'hsl(280 100% 60%)', // Purple - helpful
  INVINCIBLE: 'hsl(45 100% 60%)', // Yellow - helpful
  PARTICLE_COLLISION: ['hsl(0 100% 60%)', 'hsl(30 100% 60%)', 'hsl(60 100% 60%)'],
  PARTICLE_COLLECTION: ['hsl(150 100% 60%)', 'hsl(180 100% 60%)', 'hsl(120 100% 60%)'],
} as const;

export const AUDIO_CONFIG = {
  MASTER_VOLUME: 0.7,
  SFX_VOLUME: 0.5,
  MUSIC_VOLUME: 0.3,
} as const;
