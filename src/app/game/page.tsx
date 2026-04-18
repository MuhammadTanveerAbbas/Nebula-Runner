"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import GameCanvas from "@/components/GameCanvas";
import MobileControls from "@/components/MobileControls";
import Settings from "@/components/Settings";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { cn } from "@/lib/utils";
import { Pause, Play, HomeIcon } from "lucide-react";
import type { MoveDirection } from "@/lib/game/types";

export default function GamePage() {
  const router = useRouter();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const handleCollision = useCallback(() => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 300);
  }, []);

  const handleEndGame = useCallback(
    (finalScore: number, isNewHighScore: boolean) => {
      router.push(
        `/game-over?score=${finalScore}&newHighScore=${isNewHighScore}`,
      );
    },
    [router],
  );

  const handleHome = useCallback(() => {
    router.push("/");
  }, [router]);

  const handleMobileMove = useCallback((direction: MoveDirection) => {
    window.dispatchEvent(
      new CustomEvent("nebula-move", { detail: { direction } }),
    );
  }, []);

  return (
    <ErrorBoundary>
      <div className="flex flex-col min-h-screen bg-black">
        <Settings
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />
        <main
          className={cn(
            "flex flex-1 flex-col items-center justify-center text-foreground p-2 sm:p-4 pt-4",
            isShaking && "animate-shake",
          )}
        >
          <div className="w-full flex flex-col items-center justify-center gap-4 sm:gap-6 text-center">
            <GameCanvas
              onEndGame={handleEndGame}
              onCollision={handleCollision}
              paused={isPaused}
              onPauseToggle={() => setIsPaused((p) => !p)}
            />

            {/* Desktop controls */}
            <div className="hidden sm:flex items-center justify-center gap-4 mt-4">
              <button
                onClick={() => setIsPaused((p) => !p)}
                className="px-4 py-2 bg-black/70 hover:bg-black/90 text-white rounded-lg border border-border/60 shadow-lg transition-all font-medium flex items-center gap-2"
                aria-label={isPaused ? "Resume" : "Pause"}
              >
                {isPaused ? <Play size={16} /> : <Pause size={16} />}
                <span>{isPaused ? "Resume" : "Pause"}</span>
              </button>
              <button
                onClick={handleHome}
                className="px-4 py-2 bg-black/70 hover:bg-black/90 text-white rounded-lg border border-border/60 shadow-lg transition-all font-medium flex items-center gap-2"
                aria-label="Home"
              >
                <HomeIcon size={16} />
                <span>Home</span>
              </button>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="px-4 py-2 bg-black/70 hover:bg-black/90 text-white rounded-lg border border-border/60 shadow-lg transition-all font-medium flex items-center gap-2"
                aria-label="Settings"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span>Settings</span>
              </button>
            </div>

            {/* Mobile top controls */}
            <div className="sm:hidden fixed top-4 left-4 z-50 flex gap-2">
              <button
                onClick={() => setIsPaused((p) => !p)}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white border border-white/20"
                aria-label={isPaused ? "Resume" : "Pause"}
              >
                {isPaused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <button
                onClick={handleHome}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white border border-white/20"
                aria-label="Home"
              >
                <HomeIcon size={16} />
              </button>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white border border-white/20"
                aria-label="Settings"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </button>
            </div>
          </div>
        </main>

        <MobileControls onMove={handleMobileMove} isGameActive={!isPaused} />
      </div>
    </ErrorBoundary>
  );
}
