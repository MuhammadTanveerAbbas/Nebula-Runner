"use client";

import { Github } from "lucide-react";

interface NavbarProps {
  onHome?: () => void;
}

export default function Navbar({ onHome }: NavbarProps) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-black/80 backdrop-blur-md border-b border-border">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={onHome}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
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

          <a
            href="https://github.com/MuhammadTanveerAbbas/nebula-runner"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-accent transition-colors"
          >
            <Github className="h-5 w-5 flex-shrink-0" />
            <span className="hidden sm:inline text-sm font-medium whitespace-nowrap">
              GitHub
            </span>
          </a>
        </div>
      </div>
    </nav>
  );
}
