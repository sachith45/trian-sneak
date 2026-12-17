export function createUI(levels) {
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
    pause: document.querySelector("#pause-button"),
    restart: document.querySelector("#restart-button"),
    retry: document.querySelector("#retry-button"),
    next: document.querySelector("#next-button"),
    challengeOption: document.querySelector("#challenge-option"),
    challengeToggle: document.querySelector("#challenge-toggle"),
    levelOptions: document.querySelector("#level-buttons"),
    levelButtons: new Map(),
  };
  const hasTimeChallenge = levels.some((level) => Number.isFinite(level.rules.optionalTimeLimit));

  for (const level of levels) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `Level ${level.id}: ${level.name}`;
    button.dataset.levelId = String(level.id);
    elements.levelOptions.append(button);
    elements.levelButtons.set(level.id, button);
  }

  return {
    elements,
    setGameState(state, hasNextLevel = false) {
      if (state === "menu" || state === "win" || state === "lose" || state === "complete") {
        elements.start.textContent = "Level Select";
      } else if (state === "levelSelect") {
        elements.start.textContent = "Start Level 1";
      } else {
        elements.start.textContent = "Level Select";
      }
      elements.start.disabled = state === "playing" || state === "paused";
      elements.start.hidden = state === "levelSelect";
      elements.pause.disabled = state !== "playing" && state !== "paused";
      elements.pause.hidden = state !== "playing" && state !== "paused";
      elements.pause.textContent = state === "paused" ? "Resume" : "Pause";
      elements.restart.disabled = state === "menu" || state === "levelSelect";
      const isResult = state === "win" || state === "lose" || state === "complete";
      elements.restart.hidden = state !== "playing" && state !== "paused";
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
