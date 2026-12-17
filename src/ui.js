export function createUI() {
  const elements = {
    level: document.querySelector("#level-value"),
    score: document.querySelector("#score-value"),
    time: document.querySelector("#time-value"),
    status: document.querySelector("#status-value"),
    detection: document.querySelector("#detection-meter"),
    start: document.querySelector("#start-button"),
    pause: document.querySelector("#pause-button"),
    restart: document.querySelector("#restart-button"),
  };

  return {
    elements,
    setGameState(state) {
      elements.start.textContent = state === "won" ? "Play Again" : "Start Level";
      elements.start.disabled = state === "playing" || state === "paused";
      elements.pause.disabled = state !== "playing" && state !== "paused";
      elements.pause.textContent = state === "paused" ? "Resume" : "Pause";
      elements.restart.disabled = state === "menu";
    },
    update({ score, elapsed, detection, status }) {
      const minutes = Math.floor(elapsed / 60).toString().padStart(2, "0");
      const seconds = Math.floor(elapsed % 60).toString().padStart(2, "0");
      elements.level.textContent = `1 · ${"First Class"}`;
      elements.score.textContent = String(score);
      elements.time.textContent = `${minutes}:${seconds}`;
      elements.status.textContent = status;
      elements.detection.value = detection;
      elements.detection.textContent = `${detection}%`;
      elements.detection.setAttribute("aria-label", `Detection ${detection}%`);
    },
  };
}
