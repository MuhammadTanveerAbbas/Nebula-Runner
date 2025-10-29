"use client";

import { useCallback, useRef, useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface MobileControlsProps {
  onMove: (direction: "left" | "right" | "up" | "down") => void;
  isGameActive: boolean;
}

export default function MobileControls({
  onMove,
  isGameActive,
}: MobileControlsProps) {
  const isMobile = useIsMobile();
  const activeButtonsRef = useRef<Set<string>>(new Set());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleTouchStart = useCallback(
    (direction: "left" | "right" | "up" | "down") => {
      if (!isGameActive) return;

      activeButtonsRef.current.add(direction);
      onMove(direction);

      // Start continuous movement
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }

      intervalRef.current = setInterval(() => {
        if (activeButtonsRef.current.has(direction) && isGameActive) {
          onMove(direction);
        }
      }, 33); // ~30 FPS for smoother movement
    },
    [onMove, isGameActive]
  );

  const handleTouchEnd = useCallback(
    (direction: "left" | "right" | "up" | "down") => {
      activeButtonsRef.current.delete(direction);

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    },
    []
  );

  const handleTouchCancel = useCallback(() => {
    activeButtonsRef.current.clear();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  if (!isMobile || !isGameActive) return null;

  return (
    <div className="flex justify-center items-center gap-4 p-4">
      <div className="pointer-events-auto mobile-optimized">
        {/* D-Pad Style Controls */}
        <div className="relative">
          {/* Center circle with glow effect - smaller for mobile */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-gray-900/90 to-black/90 border-2 border-white/40 rounded-full flex items-center justify-center shadow-lg shadow-white/20">
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-white/30 to-white/10 rounded-full shadow-inner"></div>
          </div>

          {/* Up Button */}
          <button
            onTouchStart={() => handleTouchStart("up")}
            onTouchEnd={() => handleTouchEnd("up")}
            onTouchCancel={handleTouchCancel}
            className={cn(
              "absolute top-0 left-1/2 transform -translate-x-1/2 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-gray-900/90 to-black/90 border-2 border-white/40 rounded-lg flex items-center justify-center transition-all duration-150",
              "hover:bg-gradient-to-br hover:from-white/20 hover:to-white/10 active:bg-gradient-to-br active:from-white/30 active:to-white/20 active:scale-95",
              "touch-manipulation select-none shadow-lg shadow-white/10 hover:shadow-white/20"
            )}
            style={{ marginTop: "-5px" }}
            aria-label="Move up"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-sm"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2l8 8h-6v10h-4V10H4l8-8z" />
            </svg>
          </button>

          {/* Down Button */}
          <button
            onTouchStart={() => handleTouchStart("down")}
            onTouchEnd={() => handleTouchEnd("down")}
            onTouchCancel={handleTouchCancel}
            className={cn(
              "absolute bottom-0 left-1/2 transform -translate-x-1/2 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-gray-900/90 to-black/90 border-2 border-white/40 rounded-lg flex items-center justify-center transition-all duration-150",
              "hover:bg-gradient-to-br hover:from-white/20 hover:to-white/10 active:bg-gradient-to-br active:from-white/30 active:to-white/20 active:scale-95",
              "touch-manipulation select-none shadow-lg shadow-white/10 hover:shadow-white/20"
            )}
            style={{ marginBottom: "-5px" }}
            aria-label="Move down"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-sm"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 22l-8-8h6V4h4v10h6l-8 8z" />
            </svg>
          </button>

          {/* Left Button */}
          <button
            onTouchStart={() => handleTouchStart("left")}
            onTouchEnd={() => handleTouchEnd("left")}
            onTouchCancel={handleTouchCancel}
            className={cn(
              "absolute left-0 top-1/2 transform -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-gray-900/90 to-black/90 border-2 border-white/40 rounded-lg flex items-center justify-center transition-all duration-150",
              "hover:bg-gradient-to-br hover:from-white/20 hover:to-white/10 active:bg-gradient-to-br active:from-white/30 active:to-white/20 active:scale-95",
              "touch-manipulation select-none shadow-lg shadow-white/10 hover:shadow-white/20"
            )}
            style={{ marginLeft: "-5px" }}
            aria-label="Move left"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-sm"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M22 12l-8-8v6H4v4h10v6l8-8z" />
            </svg>
          </button>

          {/* Right Button */}
          <button
            onTouchStart={() => handleTouchStart("right")}
            onTouchEnd={() => handleTouchEnd("right")}
            onTouchCancel={handleTouchCancel}
            className={cn(
              "absolute right-0 top-1/2 transform -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-gray-900/90 to-black/90 border-2 border-white/40 rounded-lg flex items-center justify-center transition-all duration-150",
              "hover:bg-gradient-to-br hover:from-white/20 hover:to-white/10 active:bg-gradient-to-br active:from-white/30 active:to-white/20 active:scale-95",
              "touch-manipulation select-none shadow-lg shadow-white/10 hover:shadow-white/20"
            )}
            style={{ marginRight: "-5px" }}
            aria-label="Move right"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow-sm"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M2 12l8-8v6h10v4H10v6l-8-8z" />
            </svg>
          </button>
        </div>

        {/* Additional Action Buttons */}
        <div className="flex gap-1.5 sm:gap-2 mt-2 sm:mt-3 justify-center">
          {/* Boost Button */}
          <button
            className={cn(
              "w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-yellow-500/90 to-orange-500/90 border-2 border-yellow-400/60 rounded-lg flex items-center justify-center transition-all duration-150",
              "hover:from-yellow-400/95 hover:to-orange-400/95 active:scale-95",
              "touch-manipulation select-none shadow-lg shadow-yellow-500/20"
            )}
            aria-label="Boost"
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 text-white drop-shadow-sm"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </button>

          {/* Shield Button */}
          <button
            className={cn(
              "w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500/90 to-cyan-500/90 border-2 border-blue-400/60 rounded-lg flex items-center justify-center transition-all duration-150",
              "hover:from-blue-400/95 hover:to-cyan-400/95 active:scale-95",
              "touch-manipulation select-none shadow-lg shadow-blue-500/20"
            )}
            aria-label="Shield"
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 text-white drop-shadow-sm"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
            </svg>
          </button>
        </div>

        {/* Instructions */}
        <div className="text-center mt-1.5 sm:mt-2 text-xs text-white/80 bg-gradient-to-r from-black/60 to-gray-900/60 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-white/20 backdrop-blur-sm">
          🎮 D-pad to move • Hold for continuous movement
        </div>
      </div>
    </div>
  );
}
