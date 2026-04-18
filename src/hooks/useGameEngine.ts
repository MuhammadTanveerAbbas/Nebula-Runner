/**
 * Core game state and logic hook.
 * Manages all mutable game objects via refs to avoid React re-render overhead in the game loop.
 */

import { useRef, useCallback } from "react";
import type {
  Player,
  Obstacle,
  ScoreBooster,
  PowerUp,
  Star,
  Particle,
  GameStats,
  PowerUpType,
  DifficultyTier,
} from "@/lib/game/types";
import { GAME_CONFIG } from "@/lib/game/constants";
import { createRockShape } from "@/lib/game/utils";
import { audioManager } from "@/lib/game/audio";
import { storage } from "@/lib/game/storage";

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
    trail: [],
    speedBoosted: false,
    speedBoostEnd: 0,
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
    difficulty: "easy",
    difficultyJustChanged: false,
  });

  const timersRef = useRef({
    lastObstacle: 0,
    lastBooster: 0,
    lastBlackHole: 0,
    lastPowerUp: 0,
    lastCombo: 0,
    gameTime: 0,
    powerUpStart: 0,
    lastLaser: 0,
    lastSpeedZone: 0,
    difficultyFlashEnd: 0,
    powerUpExpireWarned: false,
  });

  const nextIdRef = useRef(0);

  const getDifficultySpeedMult = useCallback((diff: DifficultyTier): number => {
    switch (diff) {
      case "medium":
        return GAME_CONFIG.DIFFICULTY.MEDIUM_SPEED_MULT;
      case "hard":
        return GAME_CONFIG.DIFFICULTY.HARD_SPEED_MULT;
      case "insane":
        return GAME_CONFIG.DIFFICULTY.INSANE_SPEED_MULT;
      default:
        return 1;
    }
  }, []);

  const initializeStars = useCallback((width: number, height: number) => {
    const stars: Star[] = [];
    for (let i = 0; i < GAME_CONFIG.STARS.SMALL_COUNT; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1,
        speed: 0.2,
        layer: 0,
      });
    }
    for (let i = 0; i < GAME_CONFIG.STARS.MEDIUM_COUNT; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1.5,
        speed: 0.5,
        layer: 1,
      });
    }
    for (let i = 0; i < GAME_CONFIG.STARS.LARGE_COUNT; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 2,
        speed: 1,
        layer: 2,
      });
    }
    starsRef.current = stars;
  }, []);

  const reset = useCallback(
    (canvasWidth: number, canvasHeight: number) => {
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
        speedBoosted: false,
        speedBoostEnd: 0,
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
        difficulty: "easy",
        difficultyJustChanged: false,
      };

      timersRef.current = {
        lastObstacle: 0,
        lastBooster: 0,
        lastBlackHole: 0,
        lastPowerUp: 0,
        lastCombo: 0,
        gameTime: 0,
        powerUpStart: 0,
        lastLaser: 0,
        lastSpeedZone: 0,
        difficultyFlashEnd: 0,
        powerUpExpireWarned: false,
      };

      nextIdRef.current = 0;
      initializeStars(canvasWidth, canvasHeight);
    },
    [initializeStars],
  );

  const spawnObstacle = useCallback(
    (timestamp: number, canvasWidth: number) => {
      const diff = statsRef.current.difficulty;
      const spawnMult =
        diff === "insane"
          ? GAME_CONFIG.DIFFICULTY.INSANE_SPAWN_MULT
          : diff === "hard"
            ? GAME_CONFIG.DIFFICULTY.HARD_SPAWN_MULT
            : diff === "medium"
              ? GAME_CONFIG.DIFFICULTY.MEDIUM_SPAWN_MULT
              : 1;

      const interval = Math.max(
        GAME_CONFIG.OBSTACLES.MIN_SPAWN_INTERVAL,
        (GAME_CONFIG.OBSTACLES.BASE_SPAWN_INTERVAL -
          timersRef.current.gameTime /
            GAME_CONFIG.OBSTACLES.SPAWN_INTERVAL_DECREASE_RATE) /
          spawnMult,
      );

      if (timestamp - timersRef.current.lastObstacle <= interval) return;
      timersRef.current.lastObstacle = timestamp;

      const speedMult = getDifficultySpeedMult(diff);
      const size =
        Math.random() *
          (GAME_CONFIG.OBSTACLES.MAX_SIZE - GAME_CONFIG.OBSTACLES.MIN_SIZE) +
        GAME_CONFIG.OBSTACLES.MIN_SIZE;
      const isDebris = Math.random() > GAME_CONFIG.OBSTACLES.DEBRIS_CHANCE;

      obstaclesRef.current.push({
        id: nextIdRef.current++,
        x: Math.random() * canvasWidth,
        y: -size,
        size: isDebris
          ? size * GAME_CONFIG.OBSTACLES.DEBRIS_SIZE_MULTIPLIER
          : size,
        speed:
          (Math.random() +
            GAME_CONFIG.OBSTACLES.BASE_SPEED +
            timersRef.current.gameTime /
              GAME_CONFIG.OBSTACLES.SPEED_INCREASE_RATE) *
          (isDebris ? GAME_CONFIG.OBSTACLES.DEBRIS_SPEED_MULTIPLIER : 1) *
          speedMult,
        type: isDebris ? "debris" : "asteroid",
        rotation: 0,
        rotationSpeed: 0.005 + Math.random() * 0.015,
        shape: isDebris ? [] : createRockShape(size),
        splitChecked: false,
      });
    },
    [getDifficultySpeedMult],
  );

  const spawnBooster = useCallback((timestamp: number, canvasWidth: number) => {
    if (
      timestamp - timersRef.current.lastBooster <=
      GAME_CONFIG.BOOSTERS.SPAWN_INTERVAL
    )
      return;
    timersRef.current.lastBooster = timestamp;

    boostersRef.current.push({
      id: nextIdRef.current++,
      x: Math.random() * canvasWidth,
      y: -GAME_CONFIG.BOOSTERS.SIZE,
      size: GAME_CONFIG.BOOSTERS.SIZE,
      speed:
        GAME_CONFIG.BOOSTERS.BASE_SPEED +
        timersRef.current.gameTime / GAME_CONFIG.BOOSTERS.SPEED_INCREASE_RATE,
      phaseOffset: Math.random() * Math.PI * 2,
    });
  }, []);

  const spawnBlackHole = useCallback(
    (timestamp: number, canvasWidth: number) => {
      if (
        timestamp - timersRef.current.lastBlackHole <=
          GAME_CONFIG.BLACK_HOLES.SPAWN_INTERVAL ||
        statsRef.current.score <= GAME_CONFIG.BLACK_HOLES.MIN_SCORE_TO_SPAWN
      )
        return;
      timersRef.current.lastBlackHole = timestamp;

      const size =
        Math.random() *
          (GAME_CONFIG.BLACK_HOLES.MAX_SIZE -
            GAME_CONFIG.BLACK_HOLES.MIN_SIZE) +
        GAME_CONFIG.BLACK_HOLES.MIN_SIZE;
      const speedMult = getDifficultySpeedMult(statsRef.current.difficulty);

      obstaclesRef.current.push({
        id: nextIdRef.current++,
        x: Math.random() * (canvasWidth - size * 2) + size,
        y: -size,
        size,
        speed:
          (GAME_CONFIG.BLACK_HOLES.BASE_SPEED +
            timersRef.current.gameTime /
              GAME_CONFIG.BLACK_HOLES.SPEED_INCREASE_RATE) *
          speedMult,
        type: "blackhole",
        rotation: 0,
        rotationSpeed: 0.02,
        shape: [],
      });
    },
    [getDifficultySpeedMult],
  );

  const spawnPowerUp = useCallback((timestamp: number, canvasWidth: number) => {
    if (
      timestamp - timersRef.current.lastPowerUp <=
      GAME_CONFIG.POWER_UPS.SPAWN_INTERVAL
    )
      return;
    timersRef.current.lastPowerUp = timestamp;

    const types: PowerUpType[] = ["shield", "slowmo", "invincible"];
    const type = types[Math.floor(Math.random() * types.length)];

    let x = Math.random() * canvasWidth;
    const existing = powerUpsRef.current;
    if (existing.length > 0) {
      const last = existing[existing.length - 1];
      if (Math.abs(last.x - x) < GAME_CONFIG.POWER_UPS.MIN_SEPARATION) {
        x = (x + GAME_CONFIG.POWER_UPS.MIN_SEPARATION * 1.5) % canvasWidth;
      }
    }

    powerUpsRef.current.push({
      id: nextIdRef.current++,
      x,
      y: -GAME_CONFIG.POWER_UPS.SIZE,
      size: GAME_CONFIG.POWER_UPS.SIZE,
      speed: GAME_CONFIG.POWER_UPS.BASE_SPEED,
      type,
      phaseOffset: Math.random() * Math.PI * 2,
    });
  }, []);

  const spawnLaser = useCallback((timestamp: number, canvasWidth: number) => {
    if (
      statsRef.current.difficulty !== "hard" &&
      statsRef.current.difficulty !== "insane"
    )
      return;
    if (timestamp - timersRef.current.lastLaser <= 8000) return;
    timersRef.current.lastLaser = timestamp;

    const laserWidth = canvasWidth * GAME_CONFIG.LASER.WIDTH_FRACTION;
    const x = Math.random() * (canvasWidth - laserWidth);
    const y = 100 + Math.random() * 200;

    obstaclesRef.current.push({
      id: nextIdRef.current++,
      x,
      y,
      size: laserWidth,
      speed: 0,
      type: "laser",
      rotation: 0,
      rotationSpeed: 0,
      shape: [],
      laserPhase: "warning",
      laserTimer: timestamp,
    });

    audioManager.playSound("laser_warning");
  }, []);

  const spawnSpeedZone = useCallback(
    (timestamp: number, canvasWidth: number, canvasHeight: number) => {
      if (statsRef.current.difficulty !== "insane") return;
      if (timestamp - timersRef.current.lastSpeedZone <= 12000) return;
      timersRef.current.lastSpeedZone = timestamp;

      const x = Math.random() * (canvasWidth - GAME_CONFIG.SPEED_ZONE.WIDTH);

      obstaclesRef.current.push({
        id: nextIdRef.current++,
        x,
        y: 0,
        size: canvasHeight,
        speed: 0,
        type: "speedzone",
        rotation: 0,
        rotationSpeed: 0,
        shape: [],
        stripeX: x,
      });
    },
    [],
  );

  const createParticles = useCallback(
    (x: number, y: number, colors: string[], count: number, spiral = false) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed =
          Math.random() *
            (GAME_CONFIG.PARTICLES.MAX_SPEED -
              GAME_CONFIG.PARTICLES.MIN_SPEED) +
          GAME_CONFIG.PARTICLES.MIN_SPEED;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 3 + 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          lifetime: GAME_CONFIG.PARTICLES.MAX_LIFETIME,
          maxLifetime: GAME_CONFIG.PARTICLES.MAX_LIFETIME,
          spiral,
          angle: spiral ? angle : undefined,
        });
      }
    },
    [],
  );

  const movePlayer = useCallback(
    (
      direction: "left" | "right" | "up" | "down",
      canvasWidth: number,
      canvasHeight: number,
    ) => {
      const player = playerRef.current;
      const moveSpeed = 12;
      switch (direction) {
        case "left":
          player.targetX = Math.max(
            player.width / 2,
            player.targetX - moveSpeed,
          );
          break;
        case "right":
          player.targetX = Math.min(
            canvasWidth - player.width / 2,
            player.targetX + moveSpeed,
          );
          break;
        case "up":
          player.targetY = Math.max(
            player.height / 2,
            player.targetY - moveSpeed,
          );
          break;
        case "down":
          player.targetY = Math.min(
            canvasHeight - player.height / 2,
            player.targetY + moveSpeed,
          );
          break;
      }
    },
    [],
  );

  const updateDifficulty = useCallback((timestamp: number) => {
    const score = statsRef.current.score;
    const prev = statsRef.current.difficulty;
    let next: DifficultyTier = "easy";
    if (score >= GAME_CONFIG.DIFFICULTY.INSANE_THRESHOLD) next = "insane";
    else if (score >= GAME_CONFIG.DIFFICULTY.HARD_THRESHOLD) next = "hard";
    else if (score >= GAME_CONFIG.DIFFICULTY.MEDIUM_THRESHOLD) next = "medium";

    if (next !== prev) {
      statsRef.current.difficulty = next;
      statsRef.current.difficultyJustChanged = true;
      timersRef.current.difficultyFlashEnd = timestamp + 1000;
      audioManager.playSound("difficulty_up");
    }
  }, []);

  const checkNearMiss = useCallback(() => {
    if (statsRef.current.difficulty === "easy") return;
    const player = playerRef.current;

    obstaclesRef.current.forEach((o) => {
      if (o.type !== "asteroid" || o.splitChecked) return;
      const dist = Math.hypot(player.x - o.x, player.y - o.y);
      const playerRadius =
        player.width * GAME_CONFIG.PLAYER.COLLISION_RADIUS_MULTIPLIER;
      const nearMissDist =
        GAME_CONFIG.NEAR_MISS.DISTANCE + o.size + playerRadius;

      if (dist < nearMissDist && dist > o.size + playerRadius) {
        o.splitChecked = true;
        audioManager.playSound("near_miss");

        if (Math.random() < GAME_CONFIG.NEAR_MISS.SPLIT_CHANCE && o.size > 6) {
          audioManager.playSound("asteroid_split");
          const newSize = o.size * 0.5;
          for (let i = 0; i < 2; i++) {
            const angle = Math.random() * Math.PI * 2;
            obstaclesRef.current.push({
              id: nextIdRef.current++,
              x: o.x + Math.cos(angle) * o.size,
              y: o.y + Math.sin(angle) * o.size,
              size: newSize,
              speed: o.speed * 1.2,
              type: "asteroid",
              rotation: 0,
              rotationSpeed: 0.01 + Math.random() * 0.02,
              shape: createRockShape(newSize),
              splitChecked: true,
            });
          }
          obstaclesRef.current = obstaclesRef.current.filter(
            (obs) => obs.id !== o.id,
          );
        }
      }
    });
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
    spawnLaser,
    spawnSpeedZone,
    createParticles,
    movePlayer,
    updateDifficulty,
    checkNearMiss,
    getDifficultySpeedMult,
  };
};
