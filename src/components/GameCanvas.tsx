"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useGameEngine } from "@/hooks/useGameEngine";
import { GAME_CONFIG, COLORS } from "@/lib/game/constants";
import {
  checkCollision,
  calculateComboMultiplier,
  formatScore,
} from "@/lib/game/utils";
import { audioManager } from "@/lib/game/audio";
import { storage } from "@/lib/game/storage";
import type { GameState } from "@/lib/game/types";
import { MoveDirection } from "@/lib/game/types";

interface GameCanvasProps {
  onEndGame: (score: number, isNewHighScore: boolean) => void;
  onCollision: () => void;
  paused: boolean;
  onPauseToggle?: () => void;
  onMobileMove: (direction: MoveDirection) => void;
  isGameActive: boolean;
}

export default function GameCanvas({
  onEndGame,
  onCollision,
  paused,
  onPauseToggle,
  onMobileMove,
  isGameActive,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [countdown, setCountdown] = useState<number>(
    GAME_CONFIG.COUNTDOWN.DURATION
  );
  const [gameState, setGameState] = useState<GameState>("countdown");

  const animationFrameId = useRef<number>();
  const cameraShakeRef = useRef({ x: 0, y: 0, intensity: 0 });
  const [showAchievement, setShowAchievement] = useState<string | null>(null);

  const {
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
  } = useGameEngine();

  const handleMobileMove = useCallback(
    (direction: "left" | "right" | "up" | "down") => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      movePlayer(direction, canvas.width, canvas.height);
    },
    [movePlayer]
  );

  const drawPlayer = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const player = playerRef.current;
      const { activePowerUp } = statsRef.current;

      player.trail.forEach((t) => {
        ctx.globalAlpha = t.alpha;
        ctx.fillStyle = COLORS.PLAYER;
        const size = player.width * (0.5 + t.alpha * 0.5);
        ctx.fillRect(t.x - size / 2, t.y - size / 2, size, size);
      });
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.tilt);

      if (activePowerUp === "shield") {
        const pulse = Math.sin(Date.now() / 200) * 3;
        ctx.strokeStyle = COLORS.SHIELD;
        ctx.lineWidth = 3;
        ctx.shadowBlur = 20 + pulse;
        ctx.shadowColor = COLORS.SHIELD;
        ctx.beginPath();
        ctx.arc(0, 0, player.width + pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      if (activePowerUp === "invincible") {
        ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 100) * 0.3;
        ctx.shadowBlur = 25;
        ctx.shadowColor = COLORS.INVINCIBLE;
      }

      const w = player.width;
      const h = player.height;

      const gradient = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.5, "#e0e0e0");
      gradient.addColorStop(1, "#a0a0a0");
      ctx.fillStyle = gradient;

      ctx.beginPath();
      ctx.moveTo(0, -h / 2);
      ctx.lineTo(w / 3, -h / 4);
      ctx.lineTo(w / 2, h / 4);
      ctx.lineTo(w / 4, h / 2);
      ctx.lineTo(0, h / 3);
      ctx.lineTo(-w / 4, h / 2);
      ctx.lineTo(-w / 2, h / 4);
      ctx.lineTo(-w / 3, -h / 4);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#606060";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#1a1a1a";
      ctx.beginPath();
      ctx.arc(0, 0, w / 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#404040";
      ctx.beginPath();
      ctx.arc(-w / 8, -h / 8, w / 10, 0, Math.PI * 2);
      ctx.fill();

      if (gameState === "playing") {
        const time = Date.now();
        const exhaustCount = 5;

        for (let i = 0; i < exhaustCount; i++) {
          const t = time / 30 + i * 100;
          const flameHeight =
            player.height / 2 + (Math.sin(t / 20) * player.height) / 3;
          const offsetX = ((i - (exhaustCount - 1) / 2) * player.width) / 6;
          const flameWidth = player.width / 8;

          const gradient = ctx.createLinearGradient(
            offsetX,
            player.height / 3,
            offsetX,
            player.height / 3 + flameHeight
          );
          gradient.addColorStop(
            0,
            `hsla(0, 0%, 90%, ${0.9 + Math.sin(t / 15) * 0.1})`
          );
          gradient.addColorStop(
            0.3,
            `hsla(0, 0%, 70%, ${0.7 + Math.sin(t / 12) * 0.2})`
          );
          gradient.addColorStop(
            0.7,
            `hsla(0, 0%, 40%, ${0.5 + Math.sin(t / 10) * 0.3})`
          );
          gradient.addColorStop(1, "hsla(0, 0%, 20%, 0)");

          ctx.fillStyle = gradient;
          ctx.globalAlpha = 0.8 + Math.sin(t / 18) * 0.2;

          ctx.beginPath();
          ctx.moveTo(offsetX - flameWidth / 2, player.height / 3);
          ctx.quadraticCurveTo(
            offsetX + (Math.sin(t / 25) * flameWidth) / 3,
            player.height / 3 + flameHeight / 2,
            offsetX + (Math.sin(t / 20) * flameWidth) / 4,
            player.height / 3 + flameHeight
          );
          ctx.quadraticCurveTo(
            offsetX - (Math.sin(t / 22) * flameWidth) / 3,
            player.height / 3 + flameHeight / 2,
            offsetX + flameWidth / 2,
            player.height / 3
          );
          ctx.closePath();
          ctx.fill();
        }
      }

      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    },
    [gameState]
  );

  const drawStars = useCallback(
    (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
      const warpSpeedFactor =
        1 +
        Math.min(
          statsRef.current.score / GAME_CONFIG.STARS.WARP_SPEED_SCORE_DIVISOR,
          GAME_CONFIG.STARS.WARP_SPEED_MAX
        );
      ctx.fillStyle = "white";

      starsRef.current.forEach((star) => {
        if (gameState === "playing") {
          star.y +=
            star.speed *
            warpSpeedFactor *
            (statsRef.current.activePowerUp === "slowmo" ? 0.5 : 1);
        }
        if (star.y > canvas.height) {
          star.y = 0;
          star.x = Math.random() * canvas.width;
        }
        ctx.fillRect(star.x, star.y, star.size, star.size);
      });
    },
    [gameState]
  );

  const drawParticles = useCallback((ctx: CanvasRenderingContext2D) => {
    particlesRef.current = particlesRef.current.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.1;
      p.lifetime--;

      if (p.lifetime <= 0) return false;

      const alpha = p.lifetime / GAME_CONFIG.PARTICLES.MAX_LIFETIME;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = GAME_CONFIG.PARTICLES.GLOW_INTENSITY * alpha;
      ctx.shadowColor = p.color;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();

      return true;
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }, []);

  const drawUI = useCallback(
    (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
      const {
        score,
        highScore,
        combo,
        comboMultiplier,
        activePowerUp,
        powerUpTimeLeft,
        difficulty,
      } = statsRef.current;

      const isMobile = canvas.width < 640;
      const scoreSize = isMobile ? 16 : 24;
      const subSize = isMobile ? 12 : 16;

      // Helper function to draw text with background
      const drawTextWithBackground = (
        text: string,
        x: number,
        y: number,
        fontSize: number,
        color: string,
        bgColor: string = "rgba(0, 0, 0, 0.7)"
      ) => {
        ctx.font = `bold ${fontSize}px Silkscreen`;
        ctx.textAlign = "left";

        // Draw background
        const metrics = ctx.measureText(text);
        const padding = 8;
        ctx.fillStyle = bgColor;
        ctx.fillRect(
          x - padding,
          y - fontSize - padding,
          metrics.width + padding * 2,
          fontSize + padding * 2
        );

        // Draw text
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
      };

      // Draw score with background
      drawTextWithBackground(
        `SCORE: ${formatScore(score)}`,
        15,
        isMobile ? 30 : 40,
        scoreSize,
        "rgba(255, 255, 255, 0.95)"
      );

      // Draw high score with background
      drawTextWithBackground(
        `HIGH: ${formatScore(highScore)}`,
        15,
        isMobile ? 50 : 65,
        subSize,
        "rgba(255, 255, 255, 0.8)"
      );

      // Draw difficulty with background - moved lower
      const diffColor =
        difficulty === "extreme"
          ? "#ff0000"
          : difficulty === "hard"
          ? "#ff6600"
          : difficulty === "medium"
          ? "#ffaa00"
          : "#00ff00";
      drawTextWithBackground(
        difficulty.toUpperCase(),
        15,
        isMobile ? 70 : 90, // Moved lower
        subSize,
        diffColor
      );

      // Draw combo with background
      if (combo > 0) {
        ctx.font = `bold ${isMobile ? 14 : 20}px Silkscreen`;
        ctx.textAlign = "right";
        const comboText = `COMBO x${comboMultiplier.toFixed(1)}`;
        const metrics = ctx.measureText(comboText);
        const padding = 8;
        const x = canvas.width - 15;
        const y = isMobile ? 30 : 40;

        // Draw background
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(
          x - metrics.width - padding,
          y - (isMobile ? 14 : 20) - padding,
          metrics.width + padding * 2,
          (isMobile ? 14 : 20) + padding * 2
        );

        // Draw text
        ctx.fillStyle = COLORS.BOOSTER;
        ctx.fillText(comboText, x, y);
      }

      if (activePowerUp && powerUpTimeLeft > 0) {
        const barWidth = isMobile ? 150 : 200;
        const barHeight = isMobile ? 16 : 20;
        const x = canvas.width / 2 - barWidth / 2;
        const y = isMobile ? 15 : 20;

        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(x, y, barWidth, barHeight);

        const progress = powerUpTimeLeft / GAME_CONFIG.POWER_UPS.DURATION;
        const color =
          activePowerUp === "shield"
            ? COLORS.SHIELD
            : activePowerUp === "slowmo"
            ? COLORS.SLOW_MO
            : COLORS.INVINCIBLE;

        ctx.fillStyle = color;
        ctx.fillRect(x, y, barWidth * progress, barHeight);

        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, barWidth, barHeight);

        ctx.fillStyle = "white";
        ctx.font = `bold ${isMobile ? 10 : 12}px Silkscreen`;
        ctx.textAlign = "center";

        // Draw background for power-up text
        const powerUpText = activePowerUp.toUpperCase();
        const textMetrics = ctx.measureText(powerUpText);
        const textPadding = 4;
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(
          canvas.width / 2 - textMetrics.width / 2 - textPadding,
          y + (isMobile ? 8 : 10),
          textMetrics.width + textPadding * 2,
          (isMobile ? 10 : 12) + textPadding * 2
        );

        // Draw power-up text
        ctx.fillStyle = "white";
        ctx.fillText(powerUpText, canvas.width / 2, y + (isMobile ? 12 : 15));
      }
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const containerElement = canvas.parentElement;
    if (containerElement) {
      canvas.width = containerElement.offsetWidth;
      canvas.height = containerElement.offsetHeight;
    }

    audioManager.initialize();
    reset(canvas.width, canvas.height);

    if (gameState === "countdown") {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawStars(ctx, canvas);
      drawPlayer(ctx);

      ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "white";
      ctx.font = `bold ${canvas.width / 8}px Silkscreen`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (countdown > 0) {
        ctx.fillText(`${countdown}`, canvas.width / 2, canvas.height / 2);
        const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
        return () => clearTimeout(timer);
      } else {
        ctx.fillText("GO!", canvas.width / 2, canvas.height / 2);
        const timer = setTimeout(
          () => setGameState("playing"),
          GAME_CONFIG.COUNTDOWN.GO_DURATION
        );
        return () => clearTimeout(timer);
      }
    }
  }, [countdown, gameState, reset, drawStars, drawPlayer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || gameState !== "playing") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const gameLoop = (timestamp: number) => {
      if (paused) {
        // When paused, only render the current state without updating game logic
        ctx.save();
        ctx.translate(cameraShakeRef.current.x, cameraShakeRef.current.y);
        ctx.clearRect(-10, -10, canvas.width + 20, canvas.height + 20);
        drawStars(ctx, canvas);
        drawPlayer(ctx);
        drawUI(ctx, canvas);

        // Draw pause overlay
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "white";
        ctx.font = "bold 48px Silkscreen";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
        ctx.font = "24px Silkscreen";
        ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
        ctx.fillText(
          "Click the play button to resume",
          canvas.width / 2,
          canvas.height / 2 + 50
        );
        ctx.restore();

        animationFrameId.current = requestAnimationFrame(gameLoop);
        return;
      }

      timersRef.current.gameTime += 16.67;

      const timeMultiplier =
        statsRef.current.activePowerUp === "slowmo" ? 0.5 : 1;

      spawnObstacle(timestamp, canvas.width);
      spawnBooster(timestamp, canvas.width);
      spawnBlackHole(timestamp, canvas.width);
      spawnPowerUp(timestamp, canvas.width);

      const player = playerRef.current;

      const dx = player.targetX - player.x;
      const dy = player.targetY - player.y;
      player.velocityX += dx * 0.1;
      player.velocityY += dy * 0.1;
      player.velocityX *= 0.85;
      player.velocityY *= 0.85;
      player.x += player.velocityX;
      player.y += player.velocityY;

      const targetTilt = player.velocityX * GAME_CONFIG.PLAYER.TILT_SPEED;
      player.tilt +=
        (Math.max(
          -GAME_CONFIG.PLAYER.MAX_TILT,
          Math.min(GAME_CONFIG.PLAYER.MAX_TILT, targetTilt)
        ) -
          player.tilt) *
        0.2;

      player.trail.unshift({ x: player.x, y: player.y, alpha: 1 });
      if (player.trail.length > GAME_CONFIG.PLAYER.TRAIL_LENGTH) {
        player.trail.pop();
      }
      player.trail.forEach((t, i) => {
        t.alpha = 1 - i / GAME_CONFIG.PLAYER.TRAIL_LENGTH;
      });

      if (cameraShakeRef.current.intensity > 0) {
        cameraShakeRef.current.x =
          (Math.random() - 0.5) * cameraShakeRef.current.intensity;
        cameraShakeRef.current.y =
          (Math.random() - 0.5) * cameraShakeRef.current.intensity;
        cameraShakeRef.current.intensity *= GAME_CONFIG.CAMERA.SHAKE_DECAY;
      }

      const score = statsRef.current.score;
      if (score > GAME_CONFIG.DIFFICULTY.HARD_THRESHOLD) {
        statsRef.current.difficulty = "extreme";
      } else if (score > GAME_CONFIG.DIFFICULTY.MEDIUM_THRESHOLD) {
        statsRef.current.difficulty = "hard";
      } else if (score > GAME_CONFIG.DIFFICULTY.EASY_THRESHOLD) {
        statsRef.current.difficulty = "medium";
      }

      obstaclesRef.current = obstaclesRef.current.filter((o) => {
        o.y += o.speed * timeMultiplier;
        o.rotation += o.rotationSpeed;

        if (o.y > canvas.height + o.size) {
          statsRef.current.combo++;
          timersRef.current.lastCombo = timestamp;
          statsRef.current.comboMultiplier = calculateComboMultiplier(
            statsRef.current.combo
          );

          const points = Math.ceil(1 * statsRef.current.comboMultiplier);
          statsRef.current.score += points;

          if (statsRef.current.combo > 0 && statsRef.current.combo % 5 === 0) {
            audioManager.playSFX("combo");
          }

          return false;
        }
        return true;
      });

      if (timestamp - timersRef.current.lastCombo > GAME_CONFIG.COMBO.TIMEOUT) {
        statsRef.current.combo = 0;
        statsRef.current.comboMultiplier = 1;
      }

      boostersRef.current = boostersRef.current.filter((b) => {
        b.y += b.speed * timeMultiplier;
        return b.y < canvas.height + b.size;
      });

      powerUpsRef.current = powerUpsRef.current.filter((p) => {
        p.y += p.speed * timeMultiplier;
        return p.y < canvas.height + p.size;
      });

      if (statsRef.current.activePowerUp) {
        statsRef.current.powerUpTimeLeft = Math.max(
          0,
          GAME_CONFIG.POWER_UPS.DURATION -
            (timestamp - timersRef.current.powerUpStart)
        );
        if (statsRef.current.powerUpTimeLeft <= 0) {
          statsRef.current.activePowerUp = null;
        }
      }

      obstaclesRef.current.forEach((o) => {
        if (o.type === "blackhole") {
          const dist = Math.hypot(player.x - o.x, player.y - o.y);
          const pullRange =
            o.size * GAME_CONFIG.BLACK_HOLES.PULL_RANGE_MULTIPLIER;
          if (dist < pullRange) {
            const angle = Math.atan2(o.y - player.y, o.x - player.x);
            const pullStrength =
              (1 - dist / pullRange) * GAME_CONFIG.BLACK_HOLES.PULL_STRENGTH;
            player.x += Math.cos(angle) * pullStrength;
            player.y += Math.sin(angle) * pullStrength;
          }
        }
      });

      if (statsRef.current.activePowerUp !== "invincible") {
        for (const o of obstaclesRef.current) {
          const collisionThreshold =
            o.type === "blackhole"
              ? o.size * GAME_CONFIG.BLACK_HOLES.COLLISION_RADIUS_MULTIPLIER
              : o.size;
          const playerRadius =
            player.width * GAME_CONFIG.PLAYER.COLLISION_RADIUS_MULTIPLIER;

          if (
            checkCollision(
              player.x,
              player.y,
              playerRadius,
              o.x,
              o.y,
              collisionThreshold
            )
          ) {
            if (statsRef.current.activePowerUp === "shield") {
              statsRef.current.activePowerUp = null;
              obstaclesRef.current = obstaclesRef.current.filter(
                (obs) => obs.id !== o.id
              );
              createParticles(
                o.x,
                o.y,
                [...COLORS.PARTICLE_COLLISION],
                GAME_CONFIG.PARTICLES.COLLISION_COUNT
              );
              audioManager.playSFX("collision");
              cameraShakeRef.current.intensity =
                GAME_CONFIG.SCREEN_SHAKE.INTENSITY / 2;
              break;
            } else {
              createParticles(
                player.x,
                player.y,
                [...COLORS.PARTICLE_COLLISION],
                GAME_CONFIG.PARTICLES.COLLISION_COUNT
              );
              audioManager.playSFX("collision");
              cameraShakeRef.current.intensity =
                GAME_CONFIG.SCREEN_SHAKE.INTENSITY;
              onCollision();
              setGameState("ended");

              const isNewHighScore = storage.updateHighScore(
                statsRef.current.score
              );
              storage.recordGame(statsRef.current.score);
              onEndGame(statsRef.current.score, isNewHighScore);
              return;
            }
          }
        }
      }

      boostersRef.current = boostersRef.current.filter((b) => {
        if (
          checkCollision(player.x, player.y, player.width / 2, b.x, b.y, b.size)
        ) {
          const points = Math.ceil(
            GAME_CONFIG.BOOSTERS.SCORE_VALUE * statsRef.current.comboMultiplier
          );
          statsRef.current.score += points;
          createParticles(
            b.x,
            b.y,
            [...COLORS.PARTICLE_COLLECTION],
            GAME_CONFIG.PARTICLES.COLLECTION_COUNT
          );
          audioManager.playSFX("collect");

          if (
            statsRef.current.score >= GAME_CONFIG.ACHIEVEMENTS.LEGEND &&
            storage.addAchievement("Legend")
          ) {
            setShowAchievement("Legend: 500+ Score!");
            setTimeout(() => setShowAchievement(null), 3000);
          } else if (
            statsRef.current.score >= GAME_CONFIG.ACHIEVEMENTS.SURVIVOR &&
            storage.addAchievement("Survivor")
          ) {
            setShowAchievement("Survivor: 100+ Score!");
            setTimeout(() => setShowAchievement(null), 3000);
          }

          return false;
        }
        return true;
      });

      powerUpsRef.current = powerUpsRef.current.filter((p) => {
        if (
          checkCollision(player.x, player.y, player.width / 2, p.x, p.y, p.size)
        ) {
          statsRef.current.activePowerUp = p.type;
          statsRef.current.powerUpTimeLeft = GAME_CONFIG.POWER_UPS.DURATION;
          timersRef.current.powerUpStart = timestamp;
          createParticles(
            p.x,
            p.y,
            [...COLORS.PARTICLE_COLLECTION],
            GAME_CONFIG.PARTICLES.COLLECTION_COUNT
          );
          audioManager.playSFX("powerup");
          return false;
        }
        return true;
      });

      ctx.save();
      ctx.translate(cameraShakeRef.current.x, cameraShakeRef.current.y);

      ctx.clearRect(-10, -10, canvas.width + 20, canvas.height + 20);
      drawStars(ctx, canvas);

      obstaclesRef.current.forEach((o) => {
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(o.rotation);

        if (o.type === "blackhole") {
          const time = Date.now();
          for (let ring = 3; ring > 0; ring--) {
            const ringSize = o.size * (0.3 + ring * 0.25);
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, ringSize);
            gradient.addColorStop(
              0,
              `hsla(260, 100%, ${20 + ring * 5}%, ${0.8 - ring * 0.2})`
            );
            gradient.addColorStop(
              0.5,
              `hsla(260, 100%, ${10 + ring * 3}%, ${0.5 - ring * 0.1})`
            );
            gradient.addColorStop(1, "transparent");
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(
              Math.sin(time / 500 + ring) * 2,
              Math.cos(time / 500 + ring) * 2,
              ringSize,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }

          const coreGradient = ctx.createRadialGradient(
            0,
            0,
            0,
            0,
            0,
            o.size * 0.2
          );
          coreGradient.addColorStop(0, "#000000");
          coreGradient.addColorStop(1, "hsla(260, 100%, 10%, 0.9)");
          ctx.fillStyle = coreGradient;
          ctx.beginPath();
          ctx.arc(0, 0, o.size * 0.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          if (o.type === "debris") {
            // Red debris - dangerous
            const gradient = ctx.createLinearGradient(
              -o.size / 2,
              -o.size / 2,
              o.size / 2,
              o.size / 2
            );
            gradient.addColorStop(0, "#ff6b6b");
            gradient.addColorStop(0.5, "#ff5252");
            gradient.addColorStop(1, "#d32f2f");
            ctx.fillStyle = gradient;
            ctx.shadowBlur = 8;
            ctx.shadowColor = "rgba(255, 107, 107, 0.6)";
            ctx.beginPath();
            ctx.rect(-o.size / 2, -o.size / 2, o.size, o.size);
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.strokeStyle = "#b71c1c";
            ctx.lineWidth = 2;
            ctx.strokeRect(-o.size / 2, -o.size / 2, o.size, o.size);
          } else {
            if (o.shape.length > 0) {
              // Orange asteroids - dangerous
              const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, o.size);
              gradient.addColorStop(0, "#ff9800");
              gradient.addColorStop(0.5, "#f57c00");
              gradient.addColorStop(1, "#e65100");
              ctx.fillStyle = gradient;

              ctx.shadowBlur = 10;
              ctx.shadowColor = "rgba(255, 152, 0, 0.6)";

              ctx.beginPath();
              ctx.moveTo(o.shape[0].x, o.shape[0].y);
              for (let i = 1; i < o.shape.length; i++) {
                ctx.lineTo(o.shape[i].x, o.shape[i].y);
              }
              ctx.closePath();
              ctx.fill();

              ctx.shadowBlur = 0;
              ctx.strokeStyle = "#bf360c";
              ctx.lineWidth = 2;
              ctx.stroke();

              for (let i = 0; i < 3; i++) {
                const cx = (Math.random() - 0.5) * o.size * 0.6;
                const cy = (Math.random() - 0.5) * o.size * 0.6;
                const cr = Math.random() * o.size * 0.15;
                ctx.fillStyle = "rgba(191, 54, 12, 0.4)";
                ctx.beginPath();
                ctx.arc(cx, cy, cr, 0, Math.PI * 2);
                ctx.fill();
              }
            }
          }

          if (o.text) {
            ctx.fillStyle = COLORS.MTA_TEXT;
            ctx.font = `bold ${o.size * 0.7}px Silkscreen`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(o.text, 0, 0);
          }
        }
        ctx.restore();
      });

      boostersRef.current.forEach((b) => {
        const pulse =
          Math.sin(
            timersRef.current.gameTime / GAME_CONFIG.BOOSTERS.PULSE_SPEED
          ) * GAME_CONFIG.BOOSTERS.PULSE_AMOUNT;
        const time = timersRef.current.gameTime;

        for (let ring = 2; ring >= 0; ring--) {
          const ringSize = (b.size + pulse) * (1 + ring * 0.3);
          const gradient = ctx.createRadialGradient(
            b.x,
            b.y,
            0,
            b.x,
            b.y,
            ringSize
          );
          gradient.addColorStop(0, `hsla(150, 100%, 70%, ${0.8 - ring * 0.3})`);
          gradient.addColorStop(
            0.5,
            `hsla(150, 100%, 60%, ${0.5 - ring * 0.2})`
          );
          gradient.addColorStop(1, "transparent");
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(b.x, b.y, ringSize, 0, Math.PI * 2);
          ctx.fill();
        }

        const coreGradient = ctx.createRadialGradient(
          b.x - b.size / 4,
          b.y - b.size / 4,
          0,
          b.x,
          b.y,
          b.size + pulse
        );
        coreGradient.addColorStop(0, "#ffffff");
        coreGradient.addColorStop(0.4, "#80ff80");
        coreGradient.addColorStop(1, "#00ff00");
        ctx.fillStyle = coreGradient;
        ctx.shadowBlur = 25;
        ctx.shadowColor = COLORS.BOOSTER;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size + pulse, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 6; i++) {
          const angle = (time / 500 + (i * Math.PI) / 3) % (Math.PI * 2);
          const sparkX = b.x + Math.cos(angle) * (b.size + pulse + 5);
          const sparkY = b.y + Math.sin(angle) * (b.size + pulse + 5);
          ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
          ctx.beginPath();
          ctx.arc(sparkX, sparkY, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.shadowBlur = 0;

      powerUpsRef.current.forEach((p) => {
        const color =
          p.type === "shield"
            ? COLORS.SHIELD
            : p.type === "slowmo"
            ? COLORS.SLOW_MO
            : COLORS.INVINCIBLE;
        const time = timersRef.current.gameTime;
        const rotation = time / 300;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(rotation);

        // Enhanced power-up glow effect
        const pulse = Math.sin(time / 200) * 3;
        const glowSize = p.size * 2 + pulse;

        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
        gradient.addColorStop(0, color);
        gradient.addColorStop(0.3, color.replace("60%", "40%"));
        gradient.addColorStop(0.7, color.replace("60%", "20%"));
        gradient.addColorStop(1, "transparent");
        ctx.fillStyle = gradient;
        ctx.shadowBlur = 25 + pulse;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
        ctx.fill();

        // Enhanced inner power-up design
        const innerGradient = ctx.createLinearGradient(
          -p.size / 2,
          -p.size / 2,
          p.size / 2,
          p.size / 2
        );
        innerGradient.addColorStop(0, "#ffffff");
        innerGradient.addColorStop(0.3, color);
        innerGradient.addColorStop(0.7, color.replace("60%", "40%"));
        innerGradient.addColorStop(1, color.replace("60%", "20%"));
        ctx.fillStyle = innerGradient;
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.rect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.fill();

        // Enhanced border with pulsing effect
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2 + Math.sin(time / 150) * 1;
        ctx.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);

        // Add power-up type indicator
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${p.size * 0.3}px Silkscreen`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const typeText =
          p.type === "shield" ? "🛡️" : p.type === "slowmo" ? "⏰" : "⚡";
        ctx.fillText(typeText, 0, 0);

        ctx.restore();
        ctx.shadowBlur = 0;
      });

      drawParticles(ctx);
      drawPlayer(ctx);

      ctx.restore();

      drawUI(ctx, canvas);

      if (showAchievement) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(canvas.width / 2 - 150, 100, 300, 60);
        ctx.fillStyle = "#FFD700";
        ctx.font = "bold 20px Silkscreen";
        ctx.textAlign = "center";
        ctx.fillText("🏆 Achievement Unlocked!", canvas.width / 2, 125);
        ctx.font = "16px Silkscreen";
        ctx.fillStyle = "white";
        ctx.fillText(showAchievement, canvas.width / 2, 145);
      }

      if (gameState === "playing" || paused) {
        animationFrameId.current = requestAnimationFrame(gameLoop);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      playerRef.current.targetX = e.clientX - rect.left;
      playerRef.current.targetY = e.clientY - rect.top;
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      playerRef.current.targetX = e.touches[0].clientX - rect.left;
      playerRef.current.targetY = e.touches[0].clientY - rect.top;
    };

    const handleResize = () => {
      const containerElement = canvas.parentElement;
      if (containerElement) {
        canvas.width = containerElement.offsetWidth;
        canvas.height = containerElement.offsetHeight;
      }
    };

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Escape") {
        e.preventDefault();
        onPauseToggle && onPauseToggle();
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyPress);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false });
    canvas.addEventListener("touchstart", (e) => e.preventDefault(), {
      passive: false,
    });
    animationFrameId.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyPress);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("touchmove", handleTouchMove);
    };
  }, [
    gameState,
    paused,
    onEndGame,
    onCollision,
    spawnObstacle,
    spawnBooster,
    spawnBlackHole,
    spawnPowerUp,
    createParticles,
    movePlayer,
    drawStars,
    drawParticles,
    drawPlayer,
    drawUI,
  ]);

  return (
    <div className="flex flex-col items-center gap-2 sm:gap-4 w-full h-full animate-fade-in">
      <div className="w-full h-full max-w-4xl aspect-[4/3] sm:aspect-video bg-gradient-to-b from-muted/40 to-muted/20 rounded-xl shadow-2xl shadow-primary/20 border-2 border-border/50 overflow-hidden relative backdrop-blur-sm">
        <canvas
          ref={canvasRef}
          className="w-full h-full touch-none select-none mobile-optimized"
          aria-label="Game canvas"
        />
      </div>
    </div>
  );
}
