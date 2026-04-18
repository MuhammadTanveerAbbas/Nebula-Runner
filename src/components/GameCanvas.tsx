"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useGameEngine } from "@/hooks/useGameEngine";
import { GAME_CONFIG, COLORS } from "@/lib/game/constants";
import {
  checkCollision,
  calculateComboMultiplier,
  formatScore,
  hslToRgba,
} from "@/lib/game/utils";
import { audioManager } from "@/lib/game/audio";
import { storage } from "@/lib/game/storage";
import type { GameState, MoveDirection } from "@/lib/game/types";

interface GameCanvasProps {
  onEndGame: (score: number, isNewHighScore: boolean) => void;
  onCollision: () => void;
  paused: boolean;
  onPauseToggle?: () => void;
}

export default function GameCanvas({
  onEndGame,
  onCollision,
  paused,
  onPauseToggle,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [countdown, setCountdown] = useState<number>(
    GAME_CONFIG.COUNTDOWN.DURATION,
  );
  const [gameState, setGameState] = useState<GameState>("countdown");
  const animationFrameId = useRef<number>();
  const cameraShakeRef = useRef({
    x: 0,
    y: 0,
    intensity: 0,
    duration: 0,
    elapsed: 0,
  });
  const [showAchievement, setShowAchievement] = useState<string | null>(null);
  const scorePulseRef = useRef({ scale: 1, active: false, start: 0 });
  const lastScoreRef = useRef(0);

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
    spawnLaser,
    spawnSpeedZone,
    createParticles,
    movePlayer,
    updateDifficulty,
    checkNearMiss,
  } = useGameEngine();

  const handleMobileMove = useCallback(
    (direction: "left" | "right" | "up" | "down") => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      movePlayer(direction, canvas.width, canvas.height);
    },
    [movePlayer],
  );

  // Expose handleMobileMove for MobileControls via window event
  useEffect(() => {
    const handler = (e: CustomEvent<{ direction: MoveDirection }>) => {
      handleMobileMove(e.detail.direction);
    };
    window.addEventListener("nebula-move", handler as EventListener);
    return () =>
      window.removeEventListener("nebula-move", handler as EventListener);
  }, [handleMobileMove]);

  // ─── Draw: Ship ───────────────────────────────────────────────────────────────
  const drawPlayer = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const player = playerRef.current;
      const { activePowerUp } = statsRef.current;
      const now = Date.now();

      // Thruster particles emitted each frame
      if (gameState === "playing") {
        for (let i = 0; i < GAME_CONFIG.PARTICLES.THRUSTER_COUNT; i++) {
          const spread = (Math.random() - 0.5) * player.width * 0.4;
          particlesRef.current.push({
            x: player.x + spread,
            y: player.y + player.height * 0.5,
            vx: (Math.random() - 0.5) * 1.5,
            vy: 1.5 + Math.random() * 2,
            size: Math.random() * 2 + 0.5,
            color:
              Math.random() > 0.5 ? COLORS.THRUSTER_HOT : COLORS.THRUSTER_COOL,
            lifetime: 18,
            maxLifetime: 18,
          });
        }
      }

      // Trail
      player.trail.forEach((t) => {
        ctx.save();
        ctx.globalAlpha = t.alpha * 0.4;
        ctx.fillStyle = COLORS.SHIP_BASE;
        const s = player.width * (0.3 + t.alpha * 0.3);
        ctx.beginPath();
        ctx.arc(t.x, t.y, s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.tilt);

      const w = player.width;
      const h = player.height;

      // Engine exhaust flame  gradient cone with flicker
      if (gameState === "playing") {
        const flickerAlpha = Math.sin(now * 0.03) * 0.3 + 0.7;
        const flameH = h * 0.7;
        const flameGrad = ctx.createRadialGradient(
          0,
          h * 0.4,
          0,
          0,
          h * 0.4 + flameH * 0.5,
          flameH,
        );
        flameGrad.addColorStop(0, `rgba(255,200,80,${flickerAlpha})`);
        flameGrad.addColorStop(0.4, `rgba(255,100,20,${flickerAlpha * 0.7})`);
        flameGrad.addColorStop(1, "rgba(255,50,0,0)");
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.moveTo(-w * 0.2, h * 0.35);
        ctx.lineTo(w * 0.2, h * 0.35);
        ctx.lineTo(0, h * 0.4 + flameH);
        ctx.closePath();
        ctx.fill();
      }

      // Thruster nozzle trapezoid
      ctx.fillStyle = "#2A2A3A";
      ctx.beginPath();
      ctx.moveTo(-w * 0.18, h * 0.3);
      ctx.lineTo(w * 0.18, h * 0.3);
      ctx.lineTo(w * 0.12, h * 0.45);
      ctx.lineTo(-w * 0.12, h * 0.45);
      ctx.closePath();
      ctx.fill();

      // Main fuselage
      const fuselageGrad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.3);
      fuselageGrad.addColorStop(0, COLORS.SHIP_BASE);
      fuselageGrad.addColorStop(0.6, "#B8D4EE");
      fuselageGrad.addColorStop(1, "#7AAAC8");
      ctx.fillStyle = fuselageGrad;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.5);
      ctx.lineTo(w * 0.28, -h * 0.1);
      ctx.lineTo(w * 0.22, h * 0.3);
      ctx.lineTo(-w * 0.22, h * 0.3);
      ctx.lineTo(-w * 0.28, -h * 0.1);
      ctx.closePath();
      ctx.fill();

      // Left wing
      ctx.fillStyle = "#8BBEDD";
      ctx.beginPath();
      ctx.moveTo(-w * 0.28, -h * 0.1);
      ctx.lineTo(-w * 0.6, h * 0.25);
      ctx.lineTo(-w * 0.22, h * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = COLORS.SHIP_WING_ACCENT;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-w * 0.28, -h * 0.1);
      ctx.lineTo(-w * 0.6, h * 0.25);
      ctx.stroke();

      // Right wing
      ctx.fillStyle = "#8BBEDD";
      ctx.beginPath();
      ctx.moveTo(w * 0.28, -h * 0.1);
      ctx.lineTo(w * 0.6, h * 0.25);
      ctx.lineTo(w * 0.22, h * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = COLORS.SHIP_WING_ACCENT;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.28, -h * 0.1);
      ctx.lineTo(w * 0.6, h * 0.25);
      ctx.stroke();

      // Cockpit dome
      const cockpitGrad = ctx.createRadialGradient(
        -w * 0.05,
        -h * 0.25,
        0,
        0,
        -h * 0.2,
        w * 0.22,
      );
      cockpitGrad.addColorStop(0, "#3A6A9C");
      cockpitGrad.addColorStop(1, COLORS.SHIP_COCKPIT);
      ctx.fillStyle = cockpitGrad;
      ctx.beginPath();
      ctx.arc(0, -h * 0.2, w * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Shield visual  pulsing hexagonal outline
      if (activePowerUp === "shield") {
        const pulse = Math.sin(now * 0.005);
        ctx.globalAlpha = 0.6 + pulse * 0.3;
        ctx.strokeStyle = COLORS.SHIELD;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = COLORS.SHIELD;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
          const r = w * 1.1;
          if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
          else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }

      // Invincibility  rainbow hue-rotating outline
      if (activePowerUp === "invincible") {
        const hue = (now * 0.1) % 360;
        ctx.strokeStyle = hslToRgba(hue, 100, 60, 0.9);
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 20;
        ctx.shadowColor = hslToRgba(hue, 100, 60, 1);
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    },
    [gameState, particlesRef, playerRef, statsRef],
  );

  // ─── Draw: Stars (3-layer parallax) ──────────────────────────────────────────
  const drawStars = useCallback(
    (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
      const score = statsRef.current.score;
      const warpActive = score > GAME_CONFIG.STARS.WARP_SCORE_THRESHOLD;
      const warpFactor =
        1 +
        Math.min(
          score / GAME_CONFIG.STARS.WARP_SPEED_SCORE_DIVISOR,
          GAME_CONFIG.STARS.WARP_SPEED_MAX,
        );
      const slowmo = statsRef.current.activePowerUp === "slowmo" ? 0.5 : 1;

      starsRef.current.forEach((star) => {
        if (gameState === "playing") {
          star.y += star.speed * warpFactor * slowmo;
        }
        if (star.y > canvas.height) {
          star.y = 0;
          star.x = Math.random() * canvas.width;
        }

        ctx.save();
        if (star.layer === 2) {
          ctx.shadowBlur = 6;
          ctx.shadowColor = "rgba(255,255,255,0.8)";
          if (warpActive && gameState === "playing") {
            // Motion-blur trail for large stars at warp speed
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = "white";
            ctx.fillRect(
              star.x - 0.5,
              star.y - warpFactor * 4,
              1,
              warpFactor * 4,
            );
            ctx.globalAlpha = 1;
          }
        }
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    },
    [gameState, starsRef, statsRef],
  );

  // ─── Draw: Particles ──────────────────────────────────────────────────────────
  const drawParticles = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (!p.spiral) p.vy += 0.1;
        p.lifetime--;
        if (p.lifetime <= 0) return false;

        const alpha = p.lifetime / p.maxLifetime;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = GAME_CONFIG.PARTICLES.GLOW_INTENSITY * alpha;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return true;
      });
    },
    [particlesRef],
  );

  // ─── Draw: Asteroid ───────────────────────────────────────────────────────────
  const drawAsteroid = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      o: {
        x: number;
        y: number;
        size: number;
        rotation: number;
        shape: { x: number; y: number }[];
      },
    ) => {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.rotation);

      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, o.size);
      grad.addColorStop(0, COLORS.ASTEROID_CENTER);
      grad.addColorStop(1, COLORS.ASTEROID_EDGE);
      ctx.fillStyle = grad;
      ctx.strokeStyle = COLORS.ASTEROID_STROKE;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(o.shape[0].x, o.shape[0].y);
      for (let i = 1; i < o.shape.length; i++)
        ctx.lineTo(o.shape[i].x, o.shape[i].y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top-left highlight to simulate lighting
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = "#D4A843";
      ctx.beginPath();
      ctx.arc(-o.size * 0.25, -o.size * 0.25, o.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    },
    [],
  );

  // ─── Draw: Black Hole ─────────────────────────────────────────────────────────
  const drawBlackHole = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      o: { x: number; y: number; size: number },
    ) => {
      const now = Date.now();
      ctx.save();
      ctx.translate(o.x, o.y);

      // Accretion disk  3 ellipses at offset rotations
      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI) / 12;
        ctx.save();
        ctx.rotate(angle);
        ctx.scale(1, 0.3);
        const diskGrad = ctx.createLinearGradient(-o.size, 0, o.size, 0);
        diskGrad.addColorStop(0, "transparent");
        diskGrad.addColorStop(0.3, COLORS.BLACK_HOLE_ACCRETION_A);
        diskGrad.addColorStop(0.5, COLORS.BLACK_HOLE_ACCRETION_B);
        diskGrad.addColorStop(0.7, COLORS.BLACK_HOLE_ACCRETION_A);
        diskGrad.addColorStop(1, "transparent");
        ctx.fillStyle = diskGrad;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, o.size * 1.2, o.size * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Gravitational lensing arcs
      ctx.globalAlpha = 0.4;
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const arcR = o.size * 0.9;
        const arcLen = 0.25 + (i % 3) * 0.1;
        ctx.strokeStyle = "rgba(255,200,50,0.4)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, arcR, angle, angle + arcLen);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Event horizon  pulsing dark center
      const pulse = 1 + Math.sin(now * 0.003) * 0.05;
      const coreGrad = ctx.createRadialGradient(
        0,
        0,
        0,
        0,
        0,
        o.size * 0.45 * pulse,
      );
      coreGrad.addColorStop(0, "#000000");
      coreGrad.addColorStop(0.7, "#0A0010");
      coreGrad.addColorStop(1, "rgba(20,0,40,0.8)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, o.size * 0.45 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },
    [],
  );

  // ─── Draw: Score Orb ──────────────────────────────────────────────────────────
  const drawOrb = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      b: { x: number; y: number; size: number; phaseOffset: number },
    ) => {
      const now = Date.now();
      const floatY = b.y + Math.sin(now * 0.003 + b.phaseOffset) * 4;

      ctx.save();
      ctx.shadowBlur = 20;
      ctx.shadowColor = COLORS.ORB_GLOW;

      const grad = ctx.createRadialGradient(
        b.x - b.size * 0.3,
        floatY - b.size * 0.3,
        0,
        b.x,
        floatY,
        b.size,
      );
      grad.addColorStop(0, COLORS.ORB_CENTER);
      grad.addColorStop(1, COLORS.ORB_OUTER);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, floatY, b.size, 0, Math.PI * 2);
      ctx.fill();

      // 4 orbiting diamond shapes
      for (let i = 0; i < 4; i++) {
        const angle = now * 0.002 + (i * Math.PI) / 2;
        const dx = Math.cos(angle) * (b.size + 6);
        const dy = Math.sin(angle) * (b.size + 6);
        ctx.save();
        ctx.translate(b.x + dx, floatY + dy);
        ctx.rotate(angle + Math.PI / 4);
        ctx.fillStyle = "rgba(0,229,255,0.8)";
        ctx.beginPath();
        ctx.moveTo(0, -3);
        ctx.lineTo(3, 0);
        ctx.lineTo(0, 3);
        ctx.lineTo(-3, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    },
    [],
  );

  // ─── Draw: Power-Up ───────────────────────────────────────────────────────────
  const drawPowerUp = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      p: {
        x: number;
        y: number;
        size: number;
        type: string;
        phaseOffset: number;
      },
    ) => {
      const now = Date.now();
      const floatY = p.y + Math.sin(now * 0.003 + p.phaseOffset) * 6;
      const color =
        p.type === "shield"
          ? COLORS.SHIELD
          : p.type === "slowmo"
            ? COLORS.SLOW_MO
            : COLORS.INVINCIBLE;
      const s = p.size;

      ctx.save();
      ctx.translate(p.x, floatY);
      ctx.shadowBlur = 25;
      ctx.shadowColor = color;

      if (p.type === "shield") {
        // Shield bezier outline
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.fillStyle = color + "33";
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s, -s, s, 0, 0, s);
        ctx.bezierCurveTo(-s, 0, -s, -s, 0, -s);
        ctx.fill();
        ctx.stroke();
      } else if (p.type === "slowmo") {
        // Clock face
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, s, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const r1 = s * 0.8;
          const r2 = s * 0.95;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.stroke();
        }
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -s * 0.55);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(s * 0.35, 0);
        ctx.stroke();
      } else {
        // Lightning bolt polygon
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.2, -s);
        ctx.lineTo(-s * 0.1, -s * 0.1);
        ctx.lineTo(s * 0.25, -s * 0.1);
        ctx.lineTo(-s * 0.2, s);
        ctx.lineTo(s * 0.1, s * 0.1);
        ctx.lineTo(-s * 0.25, s * 0.1);
        ctx.closePath();
        ctx.fill();
      }

      // Label below
      ctx.shadowBlur = 0;
      ctx.fillStyle = color;
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const label =
        p.type === "shield"
          ? "SHIELD"
          : p.type === "slowmo"
            ? "SLOW"
            : "INVINCIBLE";
      ctx.fillText(label, 0, s + 4);

      ctx.restore();
    },
    [],
  );

  // ─── Draw: HUD ────────────────────────────────────────────────────────────────
  const drawUI = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      canvas: HTMLCanvasElement,
      timestamp: number,
    ) => {
      const {
        score,
        highScore,
        combo,
        comboMultiplier,
        activePowerUp,
        powerUpTimeLeft,
        difficulty,
        difficultyJustChanged,
      } = statsRef.current;
      const isMobile = canvas.width < 640;
      const scoreSize = isMobile ? 16 : 22;
      const subSize = isMobile ? 11 : 15;
      const now = Date.now();

      // Score pulse animation
      if (score !== lastScoreRef.current) {
        lastScoreRef.current = score;
        scorePulseRef.current = { scale: 1.2, active: true, start: now };
      }
      let scoreScale = 1;
      if (scorePulseRef.current.active) {
        const elapsed = now - scorePulseRef.current.start;
        if (elapsed < 150) {
          scoreScale = 1.2 - (elapsed / 150) * 0.2;
        } else {
          scorePulseRef.current.active = false;
          scoreScale = 1;
        }
      }

      // Score
      ctx.save();
      ctx.translate(15 + (scoreSize * 6) / 2, isMobile ? 30 : 40);
      ctx.scale(scoreScale, scoreScale);
      ctx.font = `bold ${scoreSize}px 'Courier New', monospace`;
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fillText(`SCORE: ${formatScore(score)}`, -(scoreSize * 6) / 2, 0);
      ctx.restore();

      // High score
      ctx.font = `bold ${subSize}px 'Courier New', monospace`;
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.fillText(`HIGH: ${formatScore(highScore)}`, 15, isMobile ? 50 : 65);

      // Difficulty label  color coded
      const diffColors: Record<string, string> = {
        easy: COLORS.DIFFICULTY_EASY,
        medium: COLORS.DIFFICULTY_MEDIUM,
        hard: COLORS.DIFFICULTY_HARD,
        insane: COLORS.DIFFICULTY_INSANE,
      };
      const diffColor = diffColors[difficulty] ?? COLORS.DIFFICULTY_EASY;
      ctx.font = `bold ${subSize}px 'Courier New', monospace`;
      ctx.fillStyle = diffColor;
      if (
        difficultyJustChanged &&
        timersRef.current.difficultyFlashEnd > timestamp
      ) {
        ctx.globalAlpha = 0.5 + Math.sin(now * 0.02) * 0.5;
      }
      ctx.fillText(difficulty.toUpperCase(), 15, isMobile ? 68 : 85);
      ctx.globalAlpha = 1;

      // Difficulty progress bar at top of canvas
      const nextThreshold =
        difficulty === "easy"
          ? GAME_CONFIG.DIFFICULTY.MEDIUM_THRESHOLD
          : difficulty === "medium"
            ? GAME_CONFIG.DIFFICULTY.HARD_THRESHOLD
            : difficulty === "hard"
              ? GAME_CONFIG.DIFFICULTY.INSANE_THRESHOLD
              : null;
      const prevThreshold =
        difficulty === "easy"
          ? 0
          : difficulty === "medium"
            ? GAME_CONFIG.DIFFICULTY.MEDIUM_THRESHOLD
            : difficulty === "hard"
              ? GAME_CONFIG.DIFFICULTY.HARD_THRESHOLD
              : GAME_CONFIG.DIFFICULTY.INSANE_THRESHOLD;
      if (nextThreshold !== null) {
        const progress = Math.min(
          (score - prevThreshold) / (nextThreshold - prevThreshold),
          1,
        );
        ctx.fillStyle = "rgba(255,255,255,0.1)";
        ctx.fillRect(0, 0, canvas.width, 3);
        ctx.fillStyle = diffColor;
        ctx.fillRect(0, 0, canvas.width * progress, 3);
      }

      // Combo
      if (combo > 0) {
        ctx.font = `bold ${isMobile ? 16 : 22}px 'Courier New', monospace`;
        ctx.textAlign = "right";
        ctx.fillStyle = "#00FF88";
        ctx.fillText(
          `COMBO x${comboMultiplier.toFixed(1)}`,
          canvas.width - 15,
          isMobile ? 30 : 40,
        );
      }

      // Power-up bar
      if (activePowerUp && powerUpTimeLeft > 0) {
        const barW = isMobile ? 140 : 190;
        const barH = isMobile ? 14 : 18;
        const bx = canvas.width / 2 - barW / 2;
        const by = isMobile ? 12 : 16;
        const puColor =
          activePowerUp === "shield"
            ? COLORS.SHIELD
            : activePowerUp === "slowmo"
              ? COLORS.SLOW_MO
              : COLORS.INVINCIBLE;
        const progress = powerUpTimeLeft / GAME_CONFIG.POWER_UPS.DURATION;

        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(bx, by, barW, barH);
        ctx.fillStyle = puColor;
        ctx.fillRect(bx, by, barW * progress, barH);
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, barW, barH);

        ctx.font = `bold ${isMobile ? 9 : 11}px 'Courier New', monospace`;
        ctx.textAlign = "center";
        ctx.fillStyle = "white";
        ctx.fillText(
          activePowerUp.toUpperCase(),
          canvas.width / 2,
          by + barH + 12,
        );
      }
    },
    [statsRef, timersRef],
  );

  // ─── Countdown effect ─────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const container = canvas.parentElement;
    if (container) {
      canvas.width = container.offsetWidth;
      canvas.height = container.offsetHeight;
    }

    audioManager.initialize();
    reset(canvas.width, canvas.height);

    if (gameState !== "countdown") return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawStars(ctx, canvas);
    drawPlayer(ctx);

    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    ctx.font = `bold ${canvas.width / 8}px 'Courier New', monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (countdown > 0) {
      ctx.fillText(`${countdown}`, canvas.width / 2, canvas.height / 2);
      const t = setTimeout(() => setCountdown((p) => p - 1), 1000);
      return () => clearTimeout(t);
    } else {
      ctx.fillText("GO!", canvas.width / 2, canvas.height / 2);
      const t = setTimeout(
        () => setGameState("playing"),
        GAME_CONFIG.COUNTDOWN.GO_DURATION,
      );
      return () => clearTimeout(t);
    }
  }, [countdown, gameState, reset, drawStars, drawPlayer]);

  // ─── Handle tab visibility ───────────────────────────────────────────────────
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && gameState === "playing" && !paused) {
        onPauseToggle?.();
        audioManager.stopThruster();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [gameState, paused, onPauseToggle]);

  // ─── Main game loop ───────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || gameState !== "playing") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    audioManager.resumeContext();
    audioManager.startThruster();

    const gameLoop = (timestamp: number) => {
      if (paused) {
        ctx.save();
        ctx.translate(cameraShakeRef.current.x, cameraShakeRef.current.y);
        ctx.clearRect(-10, -10, canvas.width + 20, canvas.height + 20);
        drawStars(ctx, canvas);
        obstaclesRef.current.forEach((o) => {
          if (o.type === "asteroid") drawAsteroid(ctx, o);
          else if (o.type === "blackhole") drawBlackHole(ctx, o);
        });
        boostersRef.current.forEach((b) => drawOrb(ctx, b));
        powerUpsRef.current.forEach((p) => drawPowerUp(ctx, p));
        drawParticles(ctx);
        drawPlayer(ctx);
        ctx.restore();
        drawUI(ctx, canvas, timestamp);

        ctx.fillStyle = "rgba(0,0,0,0.65)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "white";
        ctx.font = `bold 42px 'Courier New', monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
        ctx.font = `20px 'Courier New', monospace`;
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.fillText(
          "Press Space or click Resume",
          canvas.width / 2,
          canvas.height / 2 + 48,
        );

        animationFrameId.current = requestAnimationFrame(gameLoop);
        return;
      }

      timersRef.current.gameTime += 16.67;
      const timeMultiplier =
        statsRef.current.activePowerUp === "slowmo" ? 0.5 : 1;

      // Spawn entities
      spawnObstacle(timestamp, canvas.width);
      spawnBooster(timestamp, canvas.width);
      spawnBlackHole(timestamp, canvas.width);
      spawnPowerUp(timestamp, canvas.width);
      spawnLaser(timestamp, canvas.width);
      spawnSpeedZone(timestamp, canvas.width, canvas.height);

      updateDifficulty(timestamp);
      if (
        statsRef.current.difficultyJustChanged &&
        timersRef.current.difficultyFlashEnd < timestamp
      ) {
        statsRef.current.difficultyJustChanged = false;
      }

      // Player physics
      const player = playerRef.current;
      const speedBoostMult =
        player.speedBoosted && timestamp < player.speedBoostEnd
          ? GAME_CONFIG.SPEED_ZONE.BOOST_MULTIPLIER
          : 1;
      if (player.speedBoosted && timestamp >= player.speedBoostEnd)
        player.speedBoosted = false;

      const dx = player.targetX - player.x;
      const dy = player.targetY - player.y;
      player.velocityX += dx * 0.1 * speedBoostMult;
      player.velocityY += dy * 0.1 * speedBoostMult;
      player.velocityX *= 0.85;
      player.velocityY *= 0.85;
      player.x += player.velocityX;
      player.y += player.velocityY;

      const targetTilt = player.velocityX * GAME_CONFIG.PLAYER.TILT_SPEED;
      player.tilt +=
        (Math.max(
          -GAME_CONFIG.PLAYER.MAX_TILT,
          Math.min(GAME_CONFIG.PLAYER.MAX_TILT, targetTilt),
        ) -
          player.tilt) *
        0.2;

      player.trail.unshift({ x: player.x, y: player.y, alpha: 1 });
      if (player.trail.length > GAME_CONFIG.PLAYER.TRAIL_LENGTH)
        player.trail.pop();
      player.trail.forEach((t, i) => {
        t.alpha = 1 - i / GAME_CONFIG.PLAYER.TRAIL_LENGTH;
      });

      // Camera shake decay
      if (cameraShakeRef.current.intensity > 0) {
        cameraShakeRef.current.x =
          (Math.random() - 0.5) * cameraShakeRef.current.intensity;
        cameraShakeRef.current.y =
          (Math.random() - 0.5) * cameraShakeRef.current.intensity;
        cameraShakeRef.current.intensity *= GAME_CONFIG.CAMERA.SHAKE_DECAY;
        if (cameraShakeRef.current.intensity < 0.1)
          cameraShakeRef.current.intensity = 0;
      }

      // Update laser phases
      obstaclesRef.current = obstaclesRef.current.filter((o) => {
        if (o.type !== "laser") return true;
        const elapsed = timestamp - (o.laserTimer ?? timestamp);
        if (
          o.laserPhase === "warning" &&
          elapsed > GAME_CONFIG.LASER.WARNING_DURATION
        ) {
          o.laserPhase = "active";
          o.laserTimer = timestamp;
        } else if (
          o.laserPhase === "active" &&
          elapsed > GAME_CONFIG.LASER.ACTIVE_DURATION
        ) {
          o.laserPhase = "done";
        }
        return o.laserPhase !== "done";
      });

      // Move obstacles
      obstaclesRef.current = obstaclesRef.current.filter((o) => {
        if (o.type === "laser" || o.type === "speedzone") return true;
        o.y += o.speed * timeMultiplier;
        o.rotation += o.rotationSpeed;

        if (o.y > canvas.height + o.size) {
          // Obstacle dodged  increment combo
          statsRef.current.combo++;
          timersRef.current.lastCombo = timestamp;
          statsRef.current.comboMultiplier = calculateComboMultiplier(
            statsRef.current.combo,
          );
          const points = Math.ceil(1 * statsRef.current.comboMultiplier);
          statsRef.current.score += points;

          if (statsRef.current.combo % 5 === 0)
            audioManager.playSound("combo_increment");
          return false;
        }
        return true;
      });

      // Combo timeout  only counts down when not paused (paused check is at top of loop)
      if (
        timestamp - timersRef.current.lastCombo > GAME_CONFIG.COMBO.TIMEOUT &&
        statsRef.current.combo > 0
      ) {
        statsRef.current.combo = 0;
        statsRef.current.comboMultiplier = 1;
        audioManager.playSound("combo_break");
      }

      // Move boosters and power-ups
      boostersRef.current = boostersRef.current.filter((b) => {
        b.y += b.speed * timeMultiplier;
        return b.y < canvas.height + b.size;
      });
      powerUpsRef.current = powerUpsRef.current.filter((p) => {
        p.y += p.speed * timeMultiplier;
        return p.y < canvas.height + p.size;
      });

      // Power-up timer
      if (statsRef.current.activePowerUp) {
        statsRef.current.powerUpTimeLeft = Math.max(
          0,
          GAME_CONFIG.POWER_UPS.DURATION -
            (timestamp - timersRef.current.powerUpStart),
        );
        if (
          statsRef.current.powerUpTimeLeft <= 2000 &&
          !timersRef.current.powerUpExpireWarned
        ) {
          timersRef.current.powerUpExpireWarned = true;
          audioManager.playSound("power_up_expire");
        }
        if (statsRef.current.powerUpTimeLeft <= 0) {
          statsRef.current.activePowerUp = null;
          timersRef.current.powerUpExpireWarned = false;
        }
      }

      // Black hole gravity  skip if shield or invincible active
      if (
        statsRef.current.activePowerUp !== "shield" &&
        statsRef.current.activePowerUp !== "invincible"
      ) {
        obstaclesRef.current.forEach((o) => {
          if (o.type !== "blackhole") return;
          const dist = Math.hypot(player.x - o.x, player.y - o.y);
          const pullRange =
            o.size * GAME_CONFIG.BLACK_HOLES.PULL_RANGE_MULTIPLIER;
          if (dist < pullRange) {
            const angle = Math.atan2(o.y - player.y, o.x - player.x);
            const strength =
              (1 - dist / pullRange) * GAME_CONFIG.BLACK_HOLES.PULL_STRENGTH;
            player.x += Math.cos(angle) * strength;
            player.y += Math.sin(angle) * strength;
          }
        });
      }

      // Speed zone check
      obstaclesRef.current.forEach((o) => {
        if (o.type !== "speedzone") return;
        const sx = o.stripeX ?? o.x;
        if (
          player.x > sx &&
          player.x < sx + GAME_CONFIG.SPEED_ZONE.WIDTH &&
          !player.speedBoosted
        ) {
          player.speedBoosted = true;
          player.speedBoostEnd =
            timestamp + GAME_CONFIG.SPEED_ZONE.BOOST_DURATION;
          audioManager.playSound("speed_zone_enter");
        }
      });

      // Near-miss detection
      checkNearMiss();

      // Collision detection
      if (statsRef.current.activePowerUp !== "invincible") {
        for (const o of obstaclesRef.current) {
          if (o.type === "speedzone") continue;

          if (o.type === "laser") {
            if (o.laserPhase !== "active") continue;
            const sx = o.x;
            const ex = o.x + o.size;
            if (
              player.x > sx &&
              player.x < ex &&
              Math.abs(player.y - o.y) < 8
            ) {
              if (statsRef.current.activePowerUp === "shield") {
                statsRef.current.activePowerUp = null;
                obstaclesRef.current = obstaclesRef.current.filter(
                  (obs) => obs.id !== o.id,
                );
                audioManager.playSound("laser_hit");
                cameraShakeRef.current.intensity =
                  GAME_CONFIG.SCREEN_SHAKE.INTENSITY / 2;
              } else {
                handleGameOver();
                return;
              }
            }
            continue;
          }

          const collisionR =
            o.type === "blackhole"
              ? o.size * GAME_CONFIG.BLACK_HOLES.COLLISION_RADIUS_MULTIPLIER
              : o.size;
          const playerR =
            player.width * GAME_CONFIG.PLAYER.COLLISION_RADIUS_MULTIPLIER;

          if (
            checkCollision(player.x, player.y, playerR, o.x, o.y, collisionR)
          ) {
            if (statsRef.current.activePowerUp === "shield") {
              statsRef.current.activePowerUp = null;
              obstaclesRef.current = obstaclesRef.current.filter(
                (obs) => obs.id !== o.id,
              );
              createParticles(
                o.x,
                o.y,
                [...COLORS.PARTICLE_COLLISION],
                GAME_CONFIG.PARTICLES.COLLISION_COUNT,
              );
              audioManager.playSound("collision");
              cameraShakeRef.current.intensity =
                GAME_CONFIG.SCREEN_SHAKE.INTENSITY / 2;
              break;
            } else {
              handleGameOver();
              return;
            }
          }
        }
      }

      // Booster collection
      boostersRef.current = boostersRef.current.filter((b) => {
        if (
          !checkCollision(
            player.x,
            player.y,
            player.width / 2,
            b.x,
            b.y,
            b.size,
          )
        )
          return true;
        const points = Math.ceil(
          GAME_CONFIG.BOOSTERS.SCORE_VALUE * statsRef.current.comboMultiplier,
        );
        statsRef.current.score += points;
        createParticles(
          b.x,
          b.y,
          [...COLORS.PARTICLE_COLLECTION],
          GAME_CONFIG.PARTICLES.COLLECTION_COUNT,
          true,
        );
        audioManager.playSound("collect");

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
      });

      // Power-up collection
      powerUpsRef.current = powerUpsRef.current.filter((p) => {
        if (
          !checkCollision(
            player.x,
            player.y,
            player.width / 2,
            p.x,
            p.y,
            p.size,
          )
        )
          return true;
        statsRef.current.activePowerUp = p.type;
        statsRef.current.powerUpTimeLeft = GAME_CONFIG.POWER_UPS.DURATION;
        timersRef.current.powerUpStart = timestamp;
        timersRef.current.powerUpExpireWarned = false;
        createParticles(
          p.x,
          p.y,
          [...COLORS.PARTICLE_COLLECTION],
          GAME_CONFIG.PARTICLES.COLLECTION_COUNT,
        );
        audioManager.playSound("powerup");
        return false;
      });

      // ─── Render ───────────────────────────────────────────────────────────────
      ctx.save();
      ctx.translate(cameraShakeRef.current.x, cameraShakeRef.current.y);
      ctx.clearRect(-10, -10, canvas.width + 20, canvas.height + 20);

      drawStars(ctx, canvas);

      // Speed zones
      obstaclesRef.current.forEach((o) => {
        if (o.type !== "speedzone") return;
        const sx = o.stripeX ?? o.x;
        ctx.save();
        const zoneGrad = ctx.createLinearGradient(
          sx,
          0,
          sx + GAME_CONFIG.SPEED_ZONE.WIDTH,
          0,
        );
        zoneGrad.addColorStop(0, "transparent");
        zoneGrad.addColorStop(0.5, "rgba(255,220,0,0.25)");
        zoneGrad.addColorStop(1, "transparent");
        ctx.fillStyle = zoneGrad;
        ctx.fillRect(sx, 0, GAME_CONFIG.SPEED_ZONE.WIDTH, canvas.height);
        const pulse = 0.5 + Math.sin(Date.now() * 0.005) * 0.5;
        ctx.strokeStyle = `rgba(255,220,0,${pulse})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sx + GAME_CONFIG.SPEED_ZONE.WIDTH, 0);
        ctx.lineTo(sx + GAME_CONFIG.SPEED_ZONE.WIDTH, canvas.height);
        ctx.stroke();
        ctx.restore();
      });

      // Lasers
      obstaclesRef.current.forEach((o) => {
        if (o.type !== "laser") return;
        ctx.save();
        if (o.laserPhase === "warning") {
          const blink = 0.3 + Math.sin(Date.now() * 0.015) * 0.7;
          ctx.globalAlpha = Math.max(0, blink);
          ctx.strokeStyle = "#FF2222";
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
        } else {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "#FF2222";
          ctx.lineWidth = GAME_CONFIG.LASER.LINE_WIDTH;
          ctx.shadowBlur = 15;
          ctx.shadowColor = "#FF0000";
          ctx.setLineDash([]);
        }
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.lineTo(o.x + o.size, o.y);
        ctx.stroke();
        ctx.restore();
      });

      // Asteroids and black holes
      obstaclesRef.current.forEach((o) => {
        if (o.type === "asteroid") drawAsteroid(ctx, o);
        else if (o.type === "blackhole") drawBlackHole(ctx, o);
        else if (o.type === "debris") {
          ctx.save();
          ctx.translate(o.x, o.y);
          ctx.rotate(o.rotation);
          const dGrad = ctx.createLinearGradient(
            -o.size / 2,
            -o.size / 2,
            o.size / 2,
            o.size / 2,
          );
          dGrad.addColorStop(0, "#ff6b6b");
          dGrad.addColorStop(1, "#d32f2f");
          ctx.fillStyle = dGrad;
          ctx.shadowBlur = 8;
          ctx.shadowColor = "rgba(255,107,107,0.6)";
          ctx.fillRect(-o.size / 2, -o.size / 2, o.size, o.size);
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "#b71c1c";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-o.size / 2, -o.size / 2, o.size, o.size);
          ctx.restore();
        }
      });

      boostersRef.current.forEach((b) => drawOrb(ctx, b));
      powerUpsRef.current.forEach((p) => drawPowerUp(ctx, p));
      drawParticles(ctx);
      drawPlayer(ctx);

      ctx.restore();

      drawUI(ctx, canvas, timestamp);

      if (showAchievement) {
        ctx.fillStyle = "rgba(0,0,0,0.85)";
        ctx.fillRect(canvas.width / 2 - 160, 90, 320, 64);
        ctx.fillStyle = "#FFD700";
        ctx.font = `bold 18px 'Courier New', monospace`;
        ctx.textAlign = "center";
        ctx.fillText("ACHIEVEMENT UNLOCKED", canvas.width / 2, 118);
        ctx.font = `14px 'Courier New', monospace`;
        ctx.fillStyle = "white";
        ctx.fillText(showAchievement, canvas.width / 2, 140);
      }

      if (gameState === "playing" || paused) {
        animationFrameId.current = requestAnimationFrame(gameLoop);
      }
    };

    const handleGameOver = () => {
      createParticles(
        playerRef.current.x,
        playerRef.current.y,
        [...COLORS.PARTICLE_COLLISION],
        GAME_CONFIG.PARTICLES.COLLISION_COUNT,
      );
      audioManager.playSound("collision");
      audioManager.stopThruster();
      cameraShakeRef.current.intensity = GAME_CONFIG.SCREEN_SHAKE.INTENSITY;
      onCollision();
      setGameState("ended");
      const isNewHighScore = storage.updateHighScore(statsRef.current.score);
      storage.recordGame(statsRef.current.score);
      onEndGame(statsRef.current.score, isNewHighScore);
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

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
    };

    const handleResize = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.offsetWidth;
        canvas.height = container.offsetHeight;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Escape") {
        e.preventDefault();
        onPauseToggle?.();
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false });
    canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
    animationFrameId.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrameId.current)
        cancelAnimationFrame(animationFrameId.current);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchstart", handleTouchStart);
      audioManager.stopThruster();
    };
  }, [
    gameState,
    paused,
    onEndGame,
    onCollision,
    onPauseToggle,
    spawnObstacle,
    spawnBooster,
    spawnBlackHole,
    spawnPowerUp,
    spawnLaser,
    spawnSpeedZone,
    createParticles,
    updateDifficulty,
    checkNearMiss,
    drawStars,
    drawParticles,
    drawPlayer,
    drawAsteroid,
    drawBlackHole,
    drawOrb,
    drawPowerUp,
    drawUI,
    showAchievement,
    playerRef,
    obstaclesRef,
    boostersRef,
    powerUpsRef,
    statsRef,
    timersRef,
  ]);

  return (
    <div className="flex flex-col items-center gap-2 sm:gap-4 w-full h-full animate-fade-in">
      <div className="w-full h-full max-w-4xl aspect-[4/3] sm:aspect-video bg-black rounded-xl shadow-2xl shadow-primary/20 border-2 border-border/50 overflow-hidden relative">
        <canvas
          ref={canvasRef}
          className="w-full h-full touch-none select-none"
          aria-label="Game canvas"
        />
      </div>
    </div>
  );
}
