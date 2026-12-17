const STORAGE_KEY = "train-sneak-progress-v1";

export function createDefaultProgress() {
  return {
    unlockedLevel: 1,
    bestScores: {},
  };
}

export function loadProgress(levelCount) {
  const savedText = window.localStorage.getItem(STORAGE_KEY);
  if (savedText === null) return createDefaultProgress();

  let saved;
  try {
    saved = JSON.parse(savedText);
  } catch (error) {
    console.error("Saved Train Sneak progress is not valid JSON; starting fresh.", error);
    return createDefaultProgress();
  }

  if (!saved || !Number.isInteger(saved.unlockedLevel) || typeof saved.bestScores !== "object"
    || saved.bestScores === null || Array.isArray(saved.bestScores)) {
    console.error("Saved Train Sneak progress has an invalid shape; starting fresh.");
    return createDefaultProgress();
  }

  const bestScores = {};
  for (const [levelId, score] of Object.entries(saved.bestScores)) {
    if (Number.isInteger(Number(levelId)) && Number(levelId) > 0
      && Number.isFinite(score) && score >= 0) {
      bestScores[levelId] = score;
    }
  }

  return {
    unlockedLevel: Math.max(1, Math.min(levelCount, saved.unlockedLevel)),
    bestScores,
  };
}

export function applyLevelWin(progress, levelId, score, levelCount) {
  return {
    unlockedLevel: Math.max(progress.unlockedLevel, Math.min(levelCount, levelId + 1)),
    bestScores: {
      ...progress.bestScores,
      [levelId]: Math.max(progress.bestScores[levelId] ?? 0, score),
    },
  };
}

export function saveProgress(progress) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}
