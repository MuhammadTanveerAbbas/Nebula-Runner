"use client";

import { Button } from "@/components/ui/button";
import { Play, RotateCw, Home } from "lucide-react";
import type { GameStatus } from "@/lib/game/gameStatus";

type CTAProps = {
  gameStatus: GameStatus;
  onStart: () => void;
  onRestart: () => void;
  onHome: () => void;
};

export default function CTA({
  gameStatus,
  onStart,
  onRestart,
  onHome,
}: CTAProps) {
  if (gameStatus === "playing") {
    return null;
  }

  if (gameStatus === "ended") {
    return (
      <div className="flex flex-col sm:flex-row gap-4 animate-fade-in">
        <Button
          onClick={onHome}
          size="lg"
          variant="outline"
          className="px-6 py-5 text-lg md:text-xl font-bold border-2 hover:bg-accent transition-all"
        >
          <Home className="mr-2 h-5 w-5 md:h-6 md:w-6" />
          Back to Home
        </Button>
        <Button
          onClick={onRestart}
          size="lg"
          className="px-6 py-5 text-lg md:text-xl font-bold bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 shadow-lg hover:shadow-xl transition-all"
        >
          <RotateCw className="mr-2 h-5 w-5 md:h-6 md:w-6" />
          Play Again
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={onStart}
      size="lg"
      className="px-8 py-6 text-lg md:px-12 md:py-7 md:text-2xl font-bold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all"
    >
      <Play className="mr-3 h-6 w-6 md:h-7 md:w-7" />
      FLY NOW
    </Button>
  );
}
