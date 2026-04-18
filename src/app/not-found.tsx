"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

function AsteroidField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Stars
    const stars = Array.from({ length: 150 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.2,
      alpha: Math.random() * 0.8 + 0.2,
      speed: Math.random() * 0.4 + 0.1,
    }));

    // Asteroids drifting across
    const asteroids = Array.from({ length: 12 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 18 + 6,
      vx: (Math.random() - 0.5) * 0.6,
      vy: Math.random() * 0.5 + 0.2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.01,
      sides: Math.floor(Math.random() * 4) + 6,
    }));

    let raf: number;

    const drawAsteroid = (
      ax: number,
      ay: number,
      ar: number,
      rot: number,
      sides: number,
    ) => {
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2 + rot;
        const jitter = ar * 0.75; // stable shape per frame
        const px = ax + Math.cos(angle) * jitter;
        const py = ay + Math.sin(angle) * jitter;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = "rgba(139,105,20,0.5)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "rgba(61,43,6,0.3)";
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Stars
      for (const s of stars) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
        ctx.fill();
        s.y += s.speed;
        if (s.y > canvas.height) {
          s.y = 0;
          s.x = Math.random() * canvas.width;
        }
      }

      // Asteroids
      for (const a of asteroids) {
        drawAsteroid(a.x, a.y, a.r, a.rot, a.sides);
        a.x += a.vx;
        a.y += a.vy;
        a.rot += a.rotSpeed;
        if (a.y > canvas.height + 30) {
          a.y = -30;
          a.x = Math.random() * canvas.width;
        }
        if (a.x < -30) a.x = canvas.width + 30;
        if (a.x > canvas.width + 30) a.x = -30;
      }

      raf = requestAnimationFrame(draw);
    };
    draw();

    const onResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />
  );
}

export default function NotFound() {
  return (
    <div className="relative min-h-screen bg-black overflow-hidden flex items-center justify-center font-[family-name:var(--font-silkscreen)]">
      <AsteroidField />

      {/* Black hole glow behind 404 */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-gradient-radial from-orange-500/10 via-transparent to-transparent blur-3xl pointer-events-none z-0" />

      <div className="relative z-10 flex flex-col items-center gap-8 text-center px-4">
        {/* 404 */}
        <div className="relative">
          <p
            className="text-[10rem] sm:text-[14rem] font-bold leading-none select-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,107,0,0.15) 0%, rgba(255,107,0,0.03) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              filter: "drop-shadow(0 0 60px rgba(255,107,0,0.2))",
            }}
          >
            404
          </p>
          {/* Pixel ship drifting over the 404 */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <svg
              width="48"
              height="48"
              viewBox="0 0 16 16"
              className="text-white/60 animate-bounce"
              fill="currentColor"
              style={{ filter: "drop-shadow(0 0 8px rgba(74,158,255,0.8))" }}
            >
              <path d="M7 2H9V3H7V2Z" />
              <path d="M6 3H7V4H6V3Z" />
              <path d="M9 3H10V4H9V3Z" />
              <path d="M5 4H6V5H5V4Z" />
              <path d="M10 4H11V5H10V4Z" />
              <path d="M7 4H9V6H7V4Z" />
              <path d="M5 5H7V7H5V5Z" />
              <path d="M9 5H11V7H9V5Z" />
              <path d="M5 7H6V9H5V7Z" />
              <path d="M10 7H11V9H10V7Z" />
              <path d="M6 9H7V10H6V9Z" />
              <path d="M9 9H10V10H9V9Z" />
              <path d="M7 10H9V12H7V10Z" />
              <path d="M4 12H5V13H4V12Z" />
              <path d="M11 12H12V13H11V12Z" />
              <path d="M7 12H9V13H7V12Z" />
              <path d="M3 13H4V14H3V13Z" />
              <path d="M12 13H13V14H12V13Z" />
            </svg>
          </div>
        </div>

        {/* Message */}
        <div className="flex flex-col items-center gap-3 -mt-8">
          <h1 className="text-2xl sm:text-4xl font-bold text-foreground tracking-widest">
            LOST IN SPACE
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xs leading-relaxed">
            Your ship drifted into a black hole.
            <br />
            This sector doesn&apos;t exist.
          </p>
        </div>

        {/* Error code badge */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/30 bg-red-500/10 text-red-400 text-xs tracking-widest">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
          ERROR_CODE: SECTOR_NOT_FOUND
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mt-2">
          <Link
            href="/"
            className="px-8 py-4 bg-white text-black rounded-lg font-bold text-sm tracking-widest hover:bg-white/90 transition-all shadow-lg hover:shadow-white/20"
          >
            ← RETURN TO BASE
          </Link>
          <Link
            href="/game"
            className="px-8 py-4 bg-transparent text-white rounded-lg font-bold text-sm tracking-widest border-2 border-white/20 hover:border-accent/60 hover:text-accent transition-all"
          >
            ▶ FLY ANYWAY
          </Link>
        </div>
      </div>
    </div>
  );
}
