"use client";

import { useEffect, useState } from 'react';
import { storage } from '@/lib/game/storage';
import { Trophy, Target, TrendingUp } from 'lucide-react';

export default function Leaderboard() {
  const [stats, setStats] = useState({ highScore: 0, totalGames: 0, totalScore: 0 });

  useEffect(() => {
    setStats(storage.getData());
  }, []);

  const avgScore = stats.totalGames > 0 ? Math.round(stats.totalScore / stats.totalGames) : 0;

  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-16">
      <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12">Your Statistics</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 p-8 rounded-xl border border-yellow-500/20 text-center">
          <Trophy className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <div className="text-4xl font-bold mb-2">{stats.highScore}</div>
          <div className="text-sm text-muted-foreground">High Score</div>
        </div>
        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 p-8 rounded-xl border border-blue-500/20 text-center">
          <Target className="h-12 w-12 text-blue-500 mx-auto mb-4" />
          <div className="text-4xl font-bold mb-2">{stats.totalGames}</div>
          <div className="text-sm text-muted-foreground">Total Games</div>
        </div>
        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 p-8 rounded-xl border border-green-500/20 text-center">
          <TrendingUp className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <div className="text-4xl font-bold mb-2">{avgScore}</div>
          <div className="text-sm text-muted-foreground">Average Score</div>
        </div>
      </div>
    </section>
  );
}
