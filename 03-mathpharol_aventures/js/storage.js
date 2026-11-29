/**
 * js/storage.js
 * Sistema de guardado automático con LocalStorage para MATH PHARAOH.
 */
window.MathPharaoh = window.MathPharaoh || {};

(function (MP) {
  const STORAGE_KEY = 'math_pharaoh_save_v1';

  const DEFAULT_DATA = {
    unlockedWorld: 1,
    unlockedLevelByWorld: { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0 },
    levelStats: {}, // key: "w-l" -> { completed, stars, bestScore, bestCoins }
    totalScore: 0,
    highScore: 0,
    totalCoins: 0,
    lives: 3,
    exercisesCompleted: 0,
    exercisesCorrect: 0,
    bestStreak: 0,
    lastPlayed: { world: 1, level: 1 },
    settings: {
      sfx: true,
      music: true
    }
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  class StorageManager {
    constructor() {
      this.data = this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return cloneDefault();
        const parsed = JSON.parse(raw);
        const merged = Object.assign(cloneDefault(), parsed);
        merged.unlockedLevelByWorld = Object.assign(
          cloneDefault().unlockedLevelByWorld,
          parsed.unlockedLevelByWorld || {}
        );
        merged.settings = Object.assign(cloneDefault().settings, parsed.settings || {});
        merged.lastPlayed = Object.assign(cloneDefault().lastPlayed, parsed.lastPlayed || {});
        merged.levelStats = parsed.levelStats || {};
        return merged;
      } catch (err) {
        console.warn('No se pudo leer LocalStorage, usando valores por defecto.', err);
        return cloneDefault();
      }
    }

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (err) {
        console.warn('No se pudo guardar en LocalStorage.', err);
      }
    }

    reset() {
      this.data = cloneDefault();
      this.save();
      return this.data;
    }

    isWorldUnlocked(worldId) {
      return worldId <= this.data.unlockedWorld;
    }

    isLevelUnlocked(worldId, levelNum) {
      if (!this.isWorldUnlocked(worldId)) return false;
      const maxLvl = this.data.unlockedLevelByWorld[worldId] || 0;
      return levelNum <= maxLvl;
    }

    getLevelStat(worldId, levelNum) {
      const key = `${worldId}-${levelNum}`;
      return this.data.levelStats[key] || {
        completed: false,
        stars: 0,
        bestScore: 0,
        bestCoins: 0
      };
    }

    recordExercise(isCorrect, currentStreak) {
      this.data.exercisesCompleted += 1;
      if (isCorrect) {
        this.data.exercisesCorrect += 1;
        if (currentStreak > this.data.bestStreak) {
          this.data.bestStreak = currentStreak;
        }
      }
      this.save();
    }

    recordLevelComplete(worldId, levelNum, { score, coins, stars, livesRemaining }, totalLevelsInWorld = 3, totalWorlds = 5) {
      const key = `${worldId}-${levelNum}`;
      const prev = this.getLevelStat(worldId, levelNum);

      this.data.levelStats[key] = {
        completed: true,
        stars: Math.max(prev.stars, stars),
        bestScore: Math.max(prev.bestScore, score),
        bestCoins: Math.max(prev.bestCoins, coins)
      };

      this.data.totalScore += score;
      this.data.totalCoins += coins;
      this.data.lives = Math.max(1, livesRemaining);

      if (score > this.data.highScore) {
        this.data.highScore = score;
      }

      // Desbloquear siguiente nivel o siguiente mundo
      const currentMax = this.data.unlockedLevelByWorld[worldId] || 1;
      if (levelNum < totalLevelsInWorld) {
        this.data.unlockedLevelByWorld[worldId] = Math.max(currentMax, levelNum + 1);
        this.data.lastPlayed = { world: worldId, level: levelNum + 1 };
      } else if (worldId < totalWorlds) {
        const nextWorld = worldId + 1;
        this.data.unlockedWorld = Math.max(this.data.unlockedWorld, nextWorld);
        this.data.unlockedLevelByWorld[nextWorld] = Math.max(
          this.data.unlockedLevelByWorld[nextWorld] || 0,
          1
        );
        this.data.lastPlayed = { world: nextWorld, level: 1 };
      } else {
        this.data.lastPlayed = { world: worldId, level: levelNum };
      }

      this.save();
    }

    setLastPlayed(worldId, levelNum) {
      this.data.lastPlayed = { world: worldId, level: levelNum };
      this.save();
    }

    setSetting(key, value) {
      this.data.settings[key] = value;
      this.save();
    }

    getTotalStars() {
      return Object.values(this.data.levelStats).reduce((sum, st) => sum + (st.stars || 0), 0);
    }

    getWorldStars(worldId, levelsCount = 3) {
      let stars = 0;
      for (let i = 1; i <= levelsCount; i++) {
        stars += this.getLevelStat(worldId, i).stars || 0;
      }
      return stars;
    }

    getWorldCompletedCount(worldId, levelsCount = 3) {
      let count = 0;
      for (let i = 1; i <= levelsCount; i++) {
        if (this.getLevelStat(worldId, i).completed) count++;
      }
      return count;
    }

    getCompletedLevelsCount() {
      return Object.values(this.data.levelStats).filter((st) => st.completed).length;
    }

    getAccuracyPercent() {
      if (this.data.exercisesCompleted === 0) return 0;
      return Math.round((this.data.exercisesCorrect / this.data.exercisesCompleted) * 100);
    }
  }

  MP.StorageManager = StorageManager;
})(window.MathPharaoh);
