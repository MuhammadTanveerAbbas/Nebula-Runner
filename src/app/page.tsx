"use client";

import { useState, useCallback } from "react";
import Hero from "@/components/Hero";
import GameCanvas from "@/components/GameCanvas";
import CTA from "@/components/CTA";
import Settings from "@/components/Settings";
import Navbar from "@/components/Navbar";
import Features from "@/components/Features";
import HowToPlay from "@/components/HowToPlay";
import Obstacles from "@/components/Obstacles";
import Leaderboard from "@/components/Leaderboard";
import Achievements from "@/components/Achievements";
import TechStack from "@/components/TechStack";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { cn } from "@/lib/utils";
import { Trophy } from "lucide-react";
import { storage } from "@/lib/game/storage";

import { MoveDirection } from "@/lib/game/types";
import { HomeIcon, Pause, Play } from "lucide-react";

export type GameStatus = "idle" | "playing" | "ended";

export default function Home() {
  const [gameStatus, setGameStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [highScore, setHighScore] = useState(storage.getHighScore());
  const [isPaused, setIsPaused] = useState(false);

  const handleCollision = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 300);
  };

  const startGame = useCallback(() => {
    setScore(0);
    setIsNewHighScore(false);
    setIsPaused(false);
    setGameStatus("playing");
  }, []);

  const endGame = useCallback((finalScore: number, newHighScore: boolean) => {
    setScore(finalScore);
    setIsNewHighScore(newHighScore);
    if (newHighScore) {
      setHighScore(finalScore);
    }
    setGameStatus("ended");
  }, []);

  const resetGame = useCallback(() => {
    setScore(0);
    setIsNewHighScore(false);
    setIsPaused(false);
    setGameStatus("idle");
  }, []);

  const handleMobileMove = useCallback((direction: MoveDirection) => {
    // The actual implementation is in GameCanvas.tsx
  }, []);

  return (
    <ErrorBoundary>
      <Navbar onHome={resetGame} />
      <main
        className={cn(
          "flex min-h-screen flex-col items-center justify-center bg-black text-foreground p-2 sm:p-4 pt-20",
          isShaking && "animate-shake"
        )}
      >
        <div className="w-full flex flex-col items-center">
          {gameStatus !== "playing" && (
            <>
              <div className="w-full max-w-4xl flex flex-col items-center justify-center gap-4 sm:gap-6 text-center py-16 sm:py-24 lg:py-40">
                <Hero gameStatus={gameStatus} score={score} />
                {isNewHighScore && gameStatus === "ended" && (
                  <div className="flex items-center gap-2 text-yellow-400 animate-pulse bg-gradient-to-r from-yellow-500/20 via-yellow-400/20 to-yellow-500/20 px-6 py-3 rounded-lg border-2 border-yellow-400/50">
                    <Trophy className="h-6 w-6 animate-bounce" />
                    <span className="text-xl font-bold">NEW HIGH SCORE!</span>
                    <Trophy className="h-6 w-6 animate-bounce" />
                  </div>
                )}
                <CTA
                  gameStatus={gameStatus}
                  onStart={startGame}
                  onRestart={startGame}
                  onHome={resetGame}
                />
              </div>

              {gameStatus === "idle" && (
                <>
                  <Features />
                  <HowToPlay />
                  <Obstacles />
                  <Achievements />
                  <Leaderboard />
                  <TechStack />
                </>
              )}
            </>
          )}

          {gameStatus === "playing" && (
            <div className="w-full max-w-4xl flex flex-col items-center justify-center gap-4 sm:gap-6 text-center py-8 lg:py-40">
              <GameCanvas
                onEndGame={endGame}
                onCollision={handleCollision}
                paused={isPaused}
                onPauseToggle={() => setIsPaused((p) => !p)}
                onMobileMove={handleMobileMove}
                isGameActive={gameStatus === "playing" && !isPaused}
              />
              <div className="flex items-center justify-center gap-4 mt-4">
                <button
                  onClick={() => setIsPaused((p) => !p)}
                  className="px-4 py-2 bg-black/70 hover:bg-black/90 active:bg-black text-white rounded-lg border border-border/60 shadow-lg transition-all font-medium flex items-center gap-2"
                  aria-label={isPaused ? "Resume" : "Pause"}
                >
                  {isPaused ? <Play size={16} /> : <Pause size={16} />}
                  <span className="hidden sm:inline">{isPaused ? "Resume" : "Pause"}</span>
                </button>
                <button
                  onClick={resetGame}
                  className="px-4 py-2 bg-black/70 hover:bg-black/90 active:bg-black text-white rounded-lg border border-border/60 shadow-lg transition-all font-medium flex items-center gap-2"
                  aria-label="Home"
                >
                  <HomeIcon size={16} />
                  <span className="hidden sm:inline">Home</span>
                </button>
              </div>

            </div>
          )}
        </div>
      </main>
      <footer className="w-full text-center py-6 border-t border-border bg-black/50">
        <p className="text-xs text-muted-foreground">
          Made with ❤️ by{" "}
          <a
            href="https://github.com/muhammadtanveerabbas"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground hover:text-accent transition-colors font-medium"
          >
            Muhammad Tanveer Abbas
          </a>
        </p>
      </footer>
    </ErrorBoundary>
  );
}
