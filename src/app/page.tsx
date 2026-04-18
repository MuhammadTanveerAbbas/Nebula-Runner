"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Hero from "@/components/Hero";
import CTA from "@/components/CTA";
import Settings from "@/components/Settings";
import Navbar from "@/components/Navbar";
import Features from "@/components/Features";
import HowToPlay from "@/components/HowToPlay";
import Obstacles from "@/components/Obstacles";
import Leaderboard from "@/components/Leaderboard";
import Achievements from "@/components/Achievements";
import TechStack from "@/components/TechStack";
import Footer from "@/components/Footer";
import { ErrorBoundary } from "@/components/ErrorBoundary";

export default function Home() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const router = useRouter();

  return (
    <ErrorBoundary>
      <div className="flex flex-col min-h-screen bg-black">
        <Navbar onOpenSettings={() => setIsSettingsOpen(true)} />
        <Settings
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />
        <main className="flex flex-1 flex-col items-center justify-center text-foreground p-2 sm:p-4 pt-20">
          <div className="w-full flex flex-col items-center">
            <div className="w-full max-w-4xl flex flex-col items-center justify-center gap-3 sm:gap-4 text-center py-10 sm:py-14 lg:py-20 mt-8">
              <Hero gameStatus="idle" />
              <CTA
                gameStatus="idle"
                onStart={() => router.push("/game")}
                onRestart={() => router.push("/game")}
                onHome={() => {}}
              />
            </div>
            <Features />
            <HowToPlay />
            <Obstacles />
            <Achievements />
            <Leaderboard />
            <TechStack />
          </div>
        </main>
        <Footer />
      </div>
    </ErrorBoundary>
  );
}
