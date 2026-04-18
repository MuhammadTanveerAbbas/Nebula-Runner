"use client";

import { Settings as SettingsIcon } from "lucide-react";

interface NavbarProps {
  onHome?: () => void;
  onOpenSettings?: () => void;
}

export default function Navbar({ onHome, onOpenSettings }: NavbarProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-black/80 backdrop-blur-md border-b border-border">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={onHome}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer flex-shrink-0"
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 16 16"
              className="text-white flex-shrink-0"
              fill="currentColor"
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
            <span className="text-sm sm:text-base md:text-xl font-bold font-headline">
              Nebula Runner
            </span>
          </button>

          {/* Center Nav Links */}
          <div className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
            <button
              onClick={() => scrollTo("features")}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Features
            </button>
            <button
              onClick={() => scrollTo("how-to-play")}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              How to Play
            </button>
            <button
              onClick={() => scrollTo("tech-stack")}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Tech Stack
            </button>
          </div>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            className="flex items-center justify-center w-9 h-9 rounded-lg border border-border bg-background/60 hover:bg-background/90 hover:border-accent/50 transition-all text-muted-foreground hover:text-foreground"
            aria-label="Settings"
          >
            <SettingsIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </nav>
  );
}
