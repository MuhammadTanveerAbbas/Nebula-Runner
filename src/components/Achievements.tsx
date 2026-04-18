"use client";

import { useState } from "react";
import { storage } from "@/lib/game/storage";
import { Award, Star, Flame, Crown } from "lucide-react";

export default function Achievements() {
  const [achievements] = useState<string[]>(() => storage.getAchievements());

  const allAchievements = [
    {
      id: "Survivor",
      name: "Survivor",
      desc: "Score 100+ points",
      icon: Star,
      unlocked: achievements.includes("Survivor"),
    },
    {
      id: "Legend",
      name: "Legend",
      desc: "Score 500+ points",
      icon: Crown,
      unlocked: achievements.includes("Legend"),
    },
    {
      id: "Combo Master",
      name: "Combo Master",
      desc: "Reach 20x combo",
      icon: Flame,
      unlocked: false,
    },
    {
      id: "First Blood",
      name: "First Blood",
      desc: "Complete first game",
      icon: Award,
      unlocked: achievements.length > 0,
    },
  ];

  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
        Achievements
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {allAchievements.map((achievement) => {
          const Icon = achievement.icon;
          return (
            <div
              key={achievement.id}
              className={`p-6 rounded-xl border transition-all ${
                achievement.unlocked
                  ? "bg-gradient-to-br from-yellow-500/20 to-yellow-600/10 border-yellow-500/40"
                  : "bg-muted/10 border-muted/20 opacity-50"
              }`}
            >
              <Icon
                className={`h-12 w-12 mx-auto mb-4 ${achievement.unlocked ? "text-yellow-500" : "text-muted-foreground"}`}
              />
              <h3 className="text-lg font-bold text-center mb-2">
                {achievement.name}
              </h3>
              <p className="text-xs text-muted-foreground text-center">
                {achievement.desc}
              </p>
              {achievement.unlocked && (
                <div className="mt-3 text-center">
                  <span className="inline-block px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium">
                    Unlocked
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
