export function createUI(levels, initialProgress) {
  const elements = {
    level: document.querySelector("#level-value"),
    score: document.querySelector("#score-value"),
    timeLabel: document.querySelector("#time-label"),
    time: document.querySelector("#time-value"),
    gameState: document.querySelector("#game-state"),
    pressedKeys: document.querySelector("#pressed-keys"),
    status: document.querySelector("#status-value"),
    detection: document.querySelector("#detection-meter"),
    start: document.querySelector("#start-button"),
    mute: document.querySelector("#mute-button"),
    menuButtons: document.querySelector("#menu-buttons"),
    play: document.querySelector("#play-button"),
    menuLevelSelect: document.querySelector("#menu-level-select-button"),
    controls: document.querySelector("#controls-button"),
    back: document.querySelector("#back-button"),
    controlsPanel: document.querySelector("#controls-panel"),
    pause: document.querySelector("#pause-button"),
    restart: document.querySelector("#restart-button"),
    retry: document.querySelector("#retry-button"),
    next: document.querySelector("#next-button"),
    challengeOption: document.querySelector("#challenge-option"),
    challengeToggle: document.querySelector("#challenge-toggle"),
    levelOptions: document.querySelector("#level-buttons"),
    levelButtons: new Map(),
  };
  let progress = initialProgress;
  const hasTimeChallenge = levels.some((level) => Number.isFinite(level.rules.optionalTimeLimit));

  for (const level of levels) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.levelId = String(level.id);
    elements.levelOptions.append(button);
    elements.levelButtons.set(level.id, button);
  }

  function renderLevelButtons() {
    for (const level of levels) {
      const button = elements.levelButtons.get(level.id);
      const unlocked = level.id <= progress.unlockedLevel;
      const bestScore = progress.bestScores[level.id];
      button.disabled = !unlocked;
      button.textContent = `Level ${level.id}: ${level.name} · ${
        unlocked ? "Unlocked" : "Locked"
      }${Number.isFinite(bestScore) ? ` · Best ${bestScore}` : ""}`;
    }
  }

  renderLevelButtons();

  return {
    elements,
    updateProgress(nextProgress) {
      progress = nextProgress;
      renderLevelButtons();
    },
    setMuted(muted) {
      elements.mute.textContent = muted ? "Sound: Off" : "Sound: On";
      elements.mute.setAttribute("aria-pressed", String(muted));
    },
    setGameState(state, hasNextLevel = false) {
      const isResult = state === "win" || state === "lose" || state === "complete";
      const isActive = state === "playing" || state === "paused";
      elements.start.textContent = "Level Select";
      elements.start.disabled = !isResult;
      elements.start.hidden = !isResult;
      elements.menuButtons.hidden = state !== "menu";
      elements.back.hidden = state !== "levelSelect" && state !== "controls";
      elements.controlsPanel.hidden = state !== "controls";
      elements.pause.disabled = !isActive;
      elements.pause.hidden = !isActive;
      elements.pause.textContent = state === "paused" ? "Resume" : "Pause";
      elements.restart.disabled = !isActive;
      elements.restart.hidden = !isActive;
      elements.retry.hidden = !isResult;
      elements.retry.textContent = state === "complete" ? "Play Again" : "Retry";
      elements.next.hidden = state !== "win" || !hasNextLevel;
      elements.challengeOption.hidden = state !== "levelSelect" || !hasTimeChallenge;
      elements.levelOptions.hidden = state !== "levelSelect";
      elements.gameState.textContent = state;
    },
    update({ levelNumber, levelName, score, elapsed, timeLimit, detection, state, status, pressedKeys }) {
      const hasTimeLimit = Number.isFinite(timeLimit);
      const displayTime = hasTimeLimit ? Math.max(0, timeLimit - elapsed) : elapsed;
      const totalSeconds = Math.max(0, Math.floor(displayTime));
      const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
      const seconds = (totalSeconds % 60).toString().padStart(2, "0");
      elements.level.textContent = `${levelNumber} · ${levelName}`;
      elements.score.textContent = String(score);
      elements.timeLabel.textContent = hasTimeLimit ? "TIME LEFT" : "TIME";
      elements.time.textContent = `${minutes}:${seconds}`;
      elements.gameState.textContent = state;
      elements.pressedKeys.textContent = pressedKeys.length > 0 ? pressedKeys.join(" + ") : "None";
      elements.status.textContent = status;
      elements.detection.value = detection;
      elements.detection.textContent = `${Math.round(detection)}%`;
      elements.detection.setAttribute("aria-label", `Detection ${Math.round(detection)}%`);
    },
  };
}
