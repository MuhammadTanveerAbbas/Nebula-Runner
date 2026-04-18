/**
 * localStorage persistence layer for scores, achievements, and settings.
 * All reads are wrapped in try/catch  corrupt data resets to defaults instead of crashing.
 */

import type { GameData, GameSettings } from "./types";

const STORAGE_KEY = "nebula_runner_data";

const defaultSettings: GameSettings = {
  musicVolume: 0.3,
  sfxVolume: 0.5,
  particles: true,
  screenShake: true,
};

const defaultData: GameData = {
  highScore: 0,
  totalGames: 0,
  totalScore: 0,
  achievements: [],
  lastPlayed: new Date().toISOString(),
  settings: defaultSettings,
};

export const storage = {
  getData(): GameData {
    if (typeof window === "undefined") return { ...defaultData };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultData };
      const parsed = JSON.parse(raw) as Partial<GameData>;
      return {
        ...defaultData,
        ...parsed,
        settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
      };
    } catch {
      return { ...defaultData };
    }
  },

  saveData(data: Partial<GameData>) {
    if (typeof window === "undefined") return;
    try {
      const current = this.getData();
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...current, ...data }),
      );
    } catch {
      // Storage quota exceeded or private browsing  silently ignore
    }
  },

  updateHighScore(score: number): boolean {
    const data = this.getData();
    if (score > data.highScore) {
      this.saveData({ highScore: score });
      return true;
    }
    return false;
  },

  recordGame(score: number) {
    const data = this.getData();
    this.saveData({
      totalGames: data.totalGames + 1,
      totalScore: data.totalScore + score,
      lastPlayed: new Date().toISOString(),
    });
  },

  addAchievement(achievement: string): boolean {
    const data = this.getData();
    if (!data.achievements.includes(achievement)) {
      this.saveData({ achievements: [...data.achievements, achievement] });
      return true;
    }
    return false;
  },

  getAchievements(): string[] {
    return this.getData().achievements;
  },

  getHighScore(): number {
    return this.getData().highScore;
  },

  clearData() {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Silently ignore
    }
  },
};
