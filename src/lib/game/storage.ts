const STORAGE_KEY = 'nebula_runner_data';

interface GameData {
  highScore: number;
  totalGames: number;
  totalScore: number;
  achievements: string[];
  lastPlayed: string;
  settings: {
    musicVolume: number;
    sfxVolume: number;
    particles: boolean;
    screenShake: boolean;
  };
}

const defaultData: GameData = {
  highScore: 0,
  totalGames: 0,
  totalScore: 0,
  achievements: [],
  lastPlayed: new Date().toISOString(),
  settings: {
    musicVolume: 0.3,
    sfxVolume: 0.5,
    particles: true,
    screenShake: true,
  },
};

export const storage = {
  getData(): GameData {
    if (typeof window === 'undefined') return defaultData;
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? { ...defaultData, ...JSON.parse(data) } : defaultData;
    } catch {
      return defaultData;
    }
  },

  saveData(data: Partial<GameData>) {
    if (typeof window === 'undefined') return;
    try {
      const current = this.getData();
      const updated = { ...current, ...data };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save game data:', e);
    }
  },

  updateHighScore(score: number) {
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

  addAchievement(achievement: string) {
    const data = this.getData();
    if (!data.achievements.includes(achievement)) {
      this.saveData({
        achievements: [...data.achievements, achievement],
      });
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
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  },
};
