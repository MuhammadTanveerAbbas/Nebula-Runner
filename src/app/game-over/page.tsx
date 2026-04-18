"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { Trophy, RotateCw, Home, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { storage } from "@/lib/game/storage";

function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.7 + 0.3,
      speed: Math.random() * 0.3 + 0.05,
    }));

    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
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

function GameOverContent() {
  const params = useSearchParams();
  const router = useRouter();

  const score = parseInt(params.get("score") ?? "0", 10);
  const isNewHighScore = params.get("newHighScore") === "true";
  const highScore = storage.getHighScore();

  const getRank = (s: number) => {
    if (s >= 600)
      return {
        label: "INSANE",
        color: "text-pink-400",
        glow: "shadow-pink-500/50",
      };
    if (s >= 300)
      return {
        label: "HARD",
        color: "text-red-400",
        glow: "shadow-red-500/50",
      };
    if (s >= 100)
      return {
        label: "MEDIUM",
        color: "text-yellow-400",
        glow: "shadow-yellow-500/50",
      };
    return {
      label: "EASY",
      color: "text-green-400",
      glow: "shadow-green-500/50",
    };
  };

  const rank = getRank(score);

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center gap-6">
      {/* Explosion flash overlay */}
      <div className="fixed inset-0 bg-red-500/5 pointer-events-none z-0 animate-pulse" />

      {/* Title */}
      <div className="flex flex-col items-center gap-2 animate-fade-in">
        <p className="text-xs font-medium tracking-[0.3em] text-muted-foreground uppercase">
          Mission Failed
        </p>
        <h1 className="text-5xl sm:text-7xl font-bold text-accent tracking-widest drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]">
          GAME OVER
        </h1>
      </div>

      {/* New High Score banner */}
      {isNewHighScore && (
        <div className="flex items-center gap-3 text-yellow-400 animate-pulse bg-gradient-to-r from-yellow-500/20 via-yellow-400/20 to-yellow-500/20 px-8 py-3 rounded-lg border-2 border-yellow-400/50">
          <Trophy className="h-6 w-6 animate-bounce" />
          <span className="text-xl font-bold tracking-widest">
            NEW HIGH SCORE!
          </span>
          <Trophy className="h-6 w-6 animate-bounce" />
        </div>
      )}

      {/* Score card */}
      <div className="bg-white/5 border border-white/10 rounded-2xl px-10 py-8 flex flex-col items-center gap-5 backdrop-blur-sm w-full max-w-sm">
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs tracking-widest text-muted-foreground uppercase">
            Final Score
          </span>
          <span className="text-6xl font-bold text-foreground tabular-nums">
            {score.toLocaleString()}
          </span>
        </div>

        <div className="w-full h-px bg-white/10" />

        <div className="flex w-full justify-between text-sm">
          <div className="flex flex-col items-center gap-1">
            <span className="text-muted-foreground text-xs tracking-wider uppercase">
              Best
            </span>
            <span className="font-bold text-foreground tabular-nums">
              {highScore.toLocaleString()}
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-muted-foreground text-xs tracking-wider uppercase">
              Rank
            </span>
            <span className={`font-bold tracking-widest ${rank.color}`}>
              {rank.label}
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-muted-foreground text-xs tracking-wider uppercase">
              Stars
            </span>
            <div className="flex gap-0.5">
              {[1, 2, 3].map((i) => (
                <Star
                  key={i}
                  size={14}
                  className={
                    score >= i * 100
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-white/20"
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 animate-fade-in">
        <Button
          onClick={() => router.push("/")}
          size="lg"
          variant="outline"
          className="px-6 py-5 text-lg font-bold border-2 hover:bg-white/10 transition-all"
        >
          <Home className="mr-2 h-5 w-5" />
          Back to Home
        </Button>
        <Button
          onClick={() => router.push("/game")}
          size="lg"
          className="px-8 py-5 text-lg font-bold bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-lg hover:shadow-green-500/30 transition-all"
        >
          <RotateCw className="mr-2 h-5 w-5" />
          Play Again
        </Button>
      </div>

      {/* Tip */}
      <p className="text-xs text-muted-foreground/60 max-w-xs">
        {score < 100
          ? "Tip: Collect orbs to build your combo multiplier."
          : score < 300
            ? "Tip: Shield power-ups absorb one hit — grab them!"
            : "You're a seasoned pilot. The nebula awaits."}
      </p>
    </div>
  );
}

export default function GameOverPage() {
  return (
    <div className="relative min-h-screen bg-black overflow-hidden font-[family-name:var(--font-silkscreen)]">
      <StarField />
      <Suspense fallback={null}>
        <GameOverContent />
      </Suspense>
    </div>
  );
}
