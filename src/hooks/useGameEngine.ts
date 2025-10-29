import { useRef, useCallback } from 'react';
import type { Player, Obstacle, ScoreBooster, PowerUp, Star, Particle, GameStats, PowerUpType } from '@/lib/game/types';
import { GAME_CONFIG } from '@/lib/game/constants';
import { createRockShape, checkCollision, calculateComboMultiplier } from '@/lib/game/utils';
import { audioManager } from '@/lib/game/audio';
import { storage } from '@/lib/game/storage';

export const useGameEngine = () => {
  const playerRef = useRef<Player>({
    x: 0,
    y: 0,
    width: 20,
    height: 30,
    targetX: 0,
    targetY: 0,
    velocityX: 0,
    velocityY: 0,
    tilt: 0,
    trail: []
  });
  const obstaclesRef = useRef<Obstacle[]>([]);
  const boostersRef = useRef<ScoreBooster[]>([]);
  const powerUpsRef = useRef<PowerUp[]>([]);
  const starsRef = useRef<Star[]>([]);
  const particlesRef = useRef<Particle[]>([]);

  const statsRef = useRef<GameStats>({
    score: 0,
    highScore: storage.getHighScore(),
    combo: 0,
    comboMultiplier: 1,
    activePowerUp: null,
    powerUpTimeLeft: 0,
    achievements: storage.getAchievements(),
    difficulty: 'easy',
  });

  const timersRef = useRef({
    lastObstacle: 0,
    lastBooster: 0,
    lastBlackHole: 0,
    lastPowerUp: 0,
    lastCombo: 0,
    gameTime: 0,
    powerUpStart: 0,
  });

  const nextIdRef = useRef(0);

  const initializeStars = useCallback((width: number, height: number) => {
    starsRef.current = Array.from({ length: GAME_CONFIG.STARS.COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * (GAME_CONFIG.STARS.MAX_SIZE - GAME_CONFIG.STARS.MIN_SIZE) + GAME_CONFIG.STARS.MIN_SIZE,
      speed: Math.random() * (GAME_CONFIG.STARS.MAX_SPEED - GAME_CONFIG.STARS.MIN_SPEED) + GAME_CONFIG.STARS.MIN_SPEED,
    }));
  }, []);

  const reset = useCallback((canvasWidth: number, canvasHeight: number) => {
    playerRef.current = {
      x: canvasWidth / 2,
      y: canvasHeight - 60,
      width: Math.max(12, canvasWidth / 55),
      height: Math.max(18, canvasWidth / 36),
      targetX: canvasWidth / 2,
      targetY: canvasHeight - 60,
      velocityX: 0,
      velocityY: 0,
      tilt: 0,
      trail: [],
    };

    obstaclesRef.current = [];
    boostersRef.current = [];
    powerUpsRef.current = [];
    particlesRef.current = [];

    statsRef.current = {
      score: 0,
      highScore: storage.getHighScore(),
      combo: 0,
      comboMultiplier: 1,
      activePowerUp: null,
      powerUpTimeLeft: 0,
      achievements: storage.getAchievements(),
      difficulty: 'easy',
    };

    timersRef.current = {
      lastObstacle: 0,
      lastBooster: 0,
      lastBlackHole: 0,
      lastPowerUp: 0,
      lastCombo: 0,
      gameTime: 0,
      powerUpStart: 0,
    };

    nextIdRef.current = 0;
    initializeStars(canvasWidth, canvasHeight);
  }, [initializeStars]);

  const spawnObstacle = useCallback((timestamp: number, canvasWidth: number) => {
    const interval = Math.max(
      GAME_CONFIG.OBSTACLES.MIN_SPAWN_INTERVAL,
      GAME_CONFIG.OBSTACLES.BASE_SPAWN_INTERVAL - timersRef.current.gameTime / GAME_CONFIG.OBSTACLES.SPAWN_INTERVAL_DECREASE_RATE
    );

    if (timestamp - timersRef.current.lastObstacle > interval) {
      timersRef.current.lastObstacle = timestamp;
      const size = Math.random() * (GAME_CONFIG.OBSTACLES.MAX_SIZE - GAME_CONFIG.OBSTACLES.MIN_SIZE) + GAME_CONFIG.OBSTACLES.MIN_SIZE;
      const isDebris = Math.random() > GAME_CONFIG.OBSTACLES.DEBRIS_CHANCE;
      const hasMTA = !isDebris && Math.random() < GAME_CONFIG.OBSTACLES.MTA_CHANCE;

      obstaclesRef.current.push({
        id: nextIdRef.current++,
        x: Math.random() * canvasWidth,
        y: -size,
        size: isDebris ? size * GAME_CONFIG.OBSTACLES.DEBRIS_SIZE_MULTIPLIER : size,
        speed: (Math.random() + GAME_CONFIG.OBSTACLES.BASE_SPEED + timersRef.current.gameTime / GAME_CONFIG.OBSTACLES.SPEED_INCREASE_RATE) *
          (isDebris ? GAME_CONFIG.OBSTACLES.DEBRIS_SPEED_MULTIPLIER : 1),
        type: isDebris ? 'debris' : 'asteroid',
        text: hasMTA ? 'MTA' : undefined,
        rotation: 0,
        rotationSpeed: (Math.random() - 0.5) * 0.1,
        shape: isDebris ? [] : createRockShape(size),
      });
    }
  }, []);

  const spawnBooster = useCallback((timestamp: number, canvasWidth: number) => {
    if (timestamp - timersRef.current.lastBooster > GAME_CONFIG.BOOSTERS.SPAWN_INTERVAL) {
      timersRef.current.lastBooster = timestamp;
      boostersRef.current.push({
        id: nextIdRef.current++,
        x: Math.random() * canvasWidth,
        y: -GAME_CONFIG.BOOSTERS.SIZE,
        size: GAME_CONFIG.BOOSTERS.SIZE,
        speed: GAME_CONFIG.BOOSTERS.BASE_SPEED + timersRef.current.gameTime / GAME_CONFIG.BOOSTERS.SPEED_INCREASE_RATE,
      });
    }
  }, []);

  const spawnBlackHole = useCallback((timestamp: number, canvasWidth: number) => {
    if (
      timestamp - timersRef.current.lastBlackHole > GAME_CONFIG.BLACK_HOLES.SPAWN_INTERVAL &&
      statsRef.current.score > GAME_CONFIG.BLACK_HOLES.MIN_SCORE_TO_SPAWN
    ) {
      timersRef.current.lastBlackHole = timestamp;
      const size = Math.random() * (GAME_CONFIG.BLACK_HOLES.MAX_SIZE - GAME_CONFIG.BLACK_HOLES.MIN_SIZE) + GAME_CONFIG.BLACK_HOLES.MIN_SIZE;

      obstaclesRef.current.push({
        id: nextIdRef.current++,
        x: Math.random() * (canvasWidth - size * 2) + size,
        y: -size,
        size,
        speed: GAME_CONFIG.BLACK_HOLES.BASE_SPEED + timersRef.current.gameTime / GAME_CONFIG.BLACK_HOLES.SPEED_INCREASE_RATE,
        type: 'blackhole',
        rotation: 0,
        rotationSpeed: 0.02,
        shape: [],
      });
    }
  }, []);

  const spawnPowerUp = useCallback((timestamp: number, canvasWidth: number) => {
    if (timestamp - timersRef.current.lastPowerUp > GAME_CONFIG.POWER_UPS.SPAWN_INTERVAL) {
      timersRef.current.lastPowerUp = timestamp;
      const types: PowerUpType[] = ['shield', 'slowmo', 'invincible'];
      const type = types[Math.floor(Math.random() * types.length)];

      powerUpsRef.current.push({
        id: nextIdRef.current++,
        x: Math.random() * canvasWidth,
        y: -GAME_CONFIG.POWER_UPS.SIZE,
        size: GAME_CONFIG.POWER_UPS.SIZE,
        speed: GAME_CONFIG.POWER_UPS.BASE_SPEED,
        type,
      });
    }
  }, []);

  const createParticles = useCallback((x: number, y: number, colors: string[], count: number) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * (GAME_CONFIG.PARTICLES.MAX_SPEED - GAME_CONFIG.PARTICLES.MIN_SPEED) + GAME_CONFIG.PARTICLES.MIN_SPEED;

      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        lifetime: GAME_CONFIG.PARTICLES.MAX_LIFETIME,
      });
    }
  }, []);

  const movePlayer = useCallback((direction: 'left' | 'right' | 'up' | 'down', canvasWidth: number, canvasHeight: number) => {
    const player = playerRef.current;
    const moveSpeed = 12; // Increased for better mobile responsiveness

    switch (direction) {
      case 'left':
        player.targetX = Math.max(player.width / 2, player.targetX - moveSpeed);
        break;
      case 'right':
        player.targetX = Math.min(canvasWidth - player.width / 2, player.targetX + moveSpeed);
        break;
      case 'up':
        player.targetY = Math.max(player.height / 2, player.targetY - moveSpeed);
        break;
      case 'down':
        player.targetY = Math.min(canvasHeight - player.height / 2, player.targetY + moveSpeed);
        break;
    }
  }, []);

  return {
    playerRef,
    obstaclesRef,
    boostersRef,
    powerUpsRef,
    starsRef,
    particlesRef,
    statsRef,
    timersRef,
    reset,
    spawnObstacle,
    spawnBooster,
    spawnBlackHole,
    spawnPowerUp,
    createParticles,
    movePlayer,
  };
};
