"use client";

import { useCallback, useRef, useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import type { MoveDirection } from "@/lib/game/types";

interface MobileControlsProps {
  onMove: (direction: MoveDirection) => void;
  isGameActive: boolean;
}

const btnBase =
  "w-[52px] h-[52px] rounded-xl flex items-center justify-center select-none touch-manipulation transition-all duration-75 border";
const btnIdle = "bg-white/[0.08] border-white/15";
const btnActive =
  "bg-[rgba(74,158,255,0.25)] border-[rgba(74,158,255,0.6)] shadow-[0_0_12px_rgba(74,158,255,0.4)]";

interface DirButtonProps {
  dir: MoveDirection;
  pressed: Set<string>;
  onStart: (dir: MoveDirection) => void;
  onStop: (dir: MoveDirection) => void;
  children: React.ReactNode;
}

function DirButton({
  dir,
  pressed,
  onStart,
  onStop,
  children,
}: DirButtonProps) {
  return (
    <button
      className={cn(btnBase, pressed.has(dir) ? btnActive : btnIdle)}
      onTouchStart={(e) => {
        e.preventDefault();
        onStart(dir);
      }}
      onTouchEnd={(e) => {
        e.preventDefault();
        onStop(dir);
      }}
      onTouchCancel={(e) => {
        e.preventDefault();
        onStop(dir);
      }}
      aria-label={`Move ${dir}`}
    >
      {children}
    </button>
  );
}

export default function MobileControls({
  onMove,
  isGameActive,
}: MobileControlsProps) {
  const isMobile = useIsMobile();
  const intervalsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(
    new Map(),
  );
  const [pressed, setPressed] = useState<Set<string>>(new Set());

  const stopAll = useCallback(() => {
    intervalsRef.current.forEach((id) => clearInterval(id));
    intervalsRef.current.clear();
    setPressed(new Set());
  }, []);

  const startMove = useCallback(
    (dir: MoveDirection) => {
      if (!isGameActive || intervalsRef.current.has(dir)) return;
      setPressed((p) => new Set(p).add(dir));
      onMove(dir);
      const id = setInterval(() => {
        if (isGameActive) onMove(dir);
      }, 16);
      intervalsRef.current.set(dir, id);
    },
    [isGameActive, onMove],
  );

  const stopMove = useCallback((dir: MoveDirection) => {
    const id = intervalsRef.current.get(dir);
    if (id !== undefined) {
      clearInterval(id);
      intervalsRef.current.delete(dir);
    }
    setPressed((p) => {
      const n = new Set(p);
      n.delete(dir);
      return n;
    });
  }, []);

  // Stop all intervals when game becomes inactive
  useEffect(() => {
    if (!isGameActive) {
      intervalsRef.current.forEach((id) => clearInterval(id));
      intervalsRef.current.clear();
    }
  }, [isGameActive]);

  useEffect(() => () => stopAll(), [stopAll]);

  if (!isMobile || !isGameActive) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 pointer-events-auto flex flex-col items-end gap-4">
      {/* D-pad */}
      <div
        className="grid grid-cols-3 grid-rows-3 gap-1"
        style={{ width: 164, height: 164 }}
      >
        <div />
        <DirButton
          dir="up"
          pressed={pressed}
          onStart={startMove}
          onStop={stopMove}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="white">
            <path d="M10 3l7 7H13v7H7v-7H3l7-7z" />
          </svg>
        </DirButton>
        <div />
        <DirButton
          dir="left"
          pressed={pressed}
          onStart={startMove}
          onStop={stopMove}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="white">
            <path d="M3 10l7-7v4h7v6h-7v4L3 10z" />
          </svg>
        </DirButton>
        <div className="w-[52px] h-[52px] rounded-xl bg-white/[0.04] border border-white/10" />
        <DirButton
          dir="right"
          pressed={pressed}
          onStart={startMove}
          onStop={stopMove}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="white">
            <path d="M17 10l-7 7v-4H3V9h7V5l7 5z" />
          </svg>
        </DirButton>
        <div />
        <DirButton
          dir="down"
          pressed={pressed}
          onStart={startMove}
          onStop={stopMove}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="white">
            <path d="M10 17l-7-7h4V3h6v7h4l-7 7z" />
          </svg>
        </DirButton>
        <div />
      </div>
    </div>
  );
}
