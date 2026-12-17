import { getPressedKeys, isDown, wasPressed, finishInputFrame } from "./input.js";
import { createPlayer, drawPlayer, updatePlayer } from "./player.js";
import { createGuard, drawGuard, updateGuard } from "./guard.js";
import { drawLevel } from "./level.js";
import { LEVELS } from "./levels.js";
import { createCameras, drawCameras, updateCameras } from "./camera.js";
import {
  createMovingObstacles,
  drawMovingObstacles,
  updateMovingObstacles,
} from "./obstacles.js";
import {
  drawNightOverlay,
  drawVisionCone,
  toggleHiding,
  updateDetectionMeter,
} from "./stealth.js";
import { createUI } from "./ui.js";
import { createAudio } from "./audio.js";
import { drawCollisionDebug, overlaps } from "./collision.js";
import {
  applyLevelWin,
  createDefaultProgress,
  loadProgress,
  saveProgress,
} from "./storage.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
if (!context) throw new Error("This browser does not support the canvas drawing context.");

let progressWarning = "";
let progress;
try {
  progress = loadProgress(LEVELS.length);
} catch (error) {
  console.error("Unable to read Train Sneak progress from localStorage.", error);
  progress = createDefaultProgress();
  progressWarning = "Progress cannot be saved in this browser session.";
}
const ui = createUI(LEVELS, progress);
const audio = createAudio();
ui.setMuted(audio.isMuted());
let currentLevel = LEVELS[0];
const GAME_STATES = {
  MENU: "menu",
  LEVEL_SELECT: "levelSelect",
  CONTROLS: "controls",
  PLAYING: "playing",
  PAUSED: "paused",
  WIN: "win",
  LOSE: "lose",
  COMPLETE: "complete",
};

let state = GAME_STATES.MENU;
let player = createPlayer();
let guards = currentLevel.guards.map((config) => createGuard(config));
let movingObstacles = createMovingObstacles(currentLevel.movingObstacles);
let cameras = createCameras(currentLevel.cameras ?? []);
let elapsed = 0;
let activeTimeLimit = null;
let score = 0;
let detection = 0;
let lastFrame = 0;
let message = "";
let sceneTime = 0;
let debugCollision = false;
let introTimer = 0;
let shakeTimer = 0;
let transitionFade = 0;

function setState(nextState) {
  if (!Object.values(GAME_STATES).includes(nextState)) {
    throw new Error(`Unknown game state: ${nextState}`);
  }
  state = nextState;
  transitionFade = 0.78;
  ui.setGameState(state, currentLevel.id < progress.unlockedLevel);
}

function startLevel(level = currentLevel) {
  currentLevel = level;
  activeTimeLimit = Number.isFinite(currentLevel.rules.timeLimit)
    ? currentLevel.rules.timeLimit
    : ui.elements.challengeToggle.checked
      ? currentLevel.rules.optionalTimeLimit ?? null
      : null;
  player = createPlayer();
  guards = currentLevel.guards.map((config) => createGuard(config));
  movingObstacles = createMovingObstacles(currentLevel.movingObstacles);
  cameras = createCameras(currentLevel.cameras ?? []);
  elapsed = 0;
  detection = 0;
  score = 0;
  message = "";
  introTimer = 2.4;
  shakeTimer = 0;
  currentLevel.exit.open = false;
  setState(GAME_STATES.PLAYING);
}

function startLatestUnlockedLevel() {
  const level = LEVELS.find((item) => item.id === progress.unlockedLevel) ?? LEVELS[0];
  startLevel(level);
}

function showLevelSelect() {
  setState(GAME_STATES.LEVEL_SELECT);
}

function showControls() {
  setState(GAME_STATES.CONTROLS);
}

function returnToMenu() {
  setState(GAME_STATES.MENU);
}

function handleNext() {
  if (state !== GAME_STATES.WIN) return;
  const currentIndex = LEVELS.indexOf(currentLevel);
  const nextLevel = LEVELS[currentIndex + 1];
  if (nextLevel && nextLevel.id <= progress.unlockedLevel) {
    startLevel(nextLevel);
    return;
  }
  message = "All available compartments cleared. Choose a level to replay.";
  setState(GAME_STATES.LEVEL_SELECT);
}

function pauseGame() {
  if (state === GAME_STATES.PLAYING) {
    setState(GAME_STATES.PAUSED);
  } else if (state === GAME_STATES.PAUSED) {
    setState(GAME_STATES.PLAYING);
  }
}

function finishAtExit() {
  finishLevel(currentLevel.rules.finalEscape ? GAME_STATES.COMPLETE : GAME_STATES.WIN);
}

function finishLevel(nextState, reason) {
  const isComplete = nextState === GAME_STATES.COMPLETE;
  const isSuccess = nextState === GAME_STATES.WIN || isComplete;
  message = isComplete
    ? "TRAIN SNEAK COMPLETE!"
    : nextState === GAME_STATES.WIN
      ? "COMPARTMENT CLEARED!"
      : reason || "SPOTTED BY THE GUARD";
  if (isSuccess) {
    const timeBonus = Number.isFinite(activeTimeLimit)
      ? Math.floor(Math.max(0, activeTimeLimit - elapsed)) * 10
      : Math.max(0, 300 - Math.floor(elapsed));
    const stealthBonus = Math.round(100 - detection);
    score = 100 + timeBonus + stealthBonus;
    progress = applyLevelWin(progress, currentLevel.id, score, LEVELS.length);
    ui.updateProgress(progress);
    try {
      saveProgress(progress);
      progressWarning = "";
    } catch (error) {
      console.error("Unable to save Train Sneak progress to localStorage.", error);
      progressWarning = "Progress could not be saved to this browser.";
    }
    audio.play("win");
  } else if (nextState === GAME_STATES.LOSE) {
    audio.play("caught");
  }
  setState(nextState);
  if (isSuccess) {
    window.dispatchEvent(new CustomEvent("level-complete", {
      detail: { level: currentLevel.id, score, gameComplete: isComplete },
    }));
  }
}

function findNearbyInteractable() {
  const playerX = player.x + player.width / 2;
  const playerY = player.y + player.height / 2;
  let nearest = null;
  let nearestDistance = Infinity;

  for (const target of currentLevel.layout.interactables) {
    const closestX = Math.max(target.x, Math.min(playerX, target.x + target.width));
    const closestY = Math.max(target.y, Math.min(playerY, target.y + target.height));
    const distance = Math.hypot(playerX - closestX, playerY - closestY);
    if (distance <= target.range && distance < nearestDistance) {
      nearest = target;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function interactWith(target) {
  if (target.id === "exit") {
    currentLevel.exit.open = !currentLevel.exit.open;
    message = currentLevel.exit.open
      ? "Door unlatched. Press W at the exit to leave."
      : "Exit door closed.";
  } else if (target.id === "luggage") {
    message = "The luggage cart is locked tight.";
  }
}

function drawInteractionPrompt(target) {
  const isExit = target.id === "exit";
  const prompt = isExit
    ? `${currentLevel.exit.open ? "SPACE · CLOSE DOOR" : "SPACE · OPEN DOOR"}  /  ${
      overlaps(player, currentLevel.exit) ? "W · EXIT" : "MOVE CLOSER"
    }`
    : "SPACE · CHECK LUGGAGE";
  context.save();
  context.strokeStyle = "#f4d77e";
  context.lineWidth = 2;
  context.setLineDash([5, 4]);
  context.strokeRect(target.x - 3, target.y - 3, target.width + 6, target.height + 6);
  context.setLineDash([]);
  context.font = "bold 12px monospace";
  const promptWidth = context.measureText(prompt).width + 16;
  const promptX = Math.max(8, Math.min(
    target.x + target.width / 2 - promptWidth / 2,
    canvas.width - promptWidth - 8,
  ));
  const promptY = Math.max(18, target.y - 12);
  context.fillStyle = "rgba(8, 13, 17, 0.9)";
  context.fillRect(promptX, promptY - 17, promptWidth, 22);
  context.fillStyle = "#f4d77e";
  context.textAlign = "center";
  context.fillText(prompt, promptX + promptWidth / 2, promptY - 2);
  context.restore();
}

function update(deltaTime) {
  if (wasPressed("KeyB")) {
    debugCollision = !debugCollision;
  }
  if (wasPressed("Escape")) {
    pauseGame();
  }
  if (state !== GAME_STATES.PLAYING) return;

  introTimer = Math.max(0, introTimer - deltaTime);
  elapsed += deltaTime;
  if (Number.isFinite(activeTimeLimit) && elapsed >= activeTimeLimit) {
    finishLevel(GAME_STATES.LOSE, "TIME RAN OUT");
    return;
  }
  if (wasPressed("KeyW") && overlaps(player, currentLevel.exit)) {
    finishAtExit();
    return;
  }
  if (wasPressed("KeyS")) {
    const changed = toggleHiding(player, currentLevel.hidingSpots);
    if (!changed) message = "Move into a marked HIDE area first.";
    else {
      message = player.hidden ? "Hidden in cover." : "";
      audio.play("hide");
    }
  }
  if (wasPressed("Space")) {
    const target = findNearbyInteractable();
    if (target) interactWith(target);
  }

  updateMovingObstacles(movingObstacles, deltaTime, player);
  updateCameras(cameras, deltaTime);
  const previousX = player.x;
  const previousY = player.y;
  updatePlayer(player, {
    left: isDown("KeyA", "ArrowLeft"),
    right: isDown("KeyD", "ArrowRight"),
    up: isDown("KeyW", "ArrowUp") && !overlaps(player, currentLevel.exit),
    down: isDown("ArrowDown"),
  }, deltaTime, currentLevel, movingObstacles);
  audio.updateFootsteps(player.x !== previousX || player.y !== previousY, deltaTime);
  if (wasPressed("KeyW") && overlaps(player, currentLevel.exit)) {
    finishAtExit();
    return;
  }
  guards.forEach((guard) => updateGuard(guard, deltaTime));
  const previousDetection = detection;
  detection = updateDetectionMeter(
    detection,
    player,
    guards,
    currentLevel.hidingSpots,
    deltaTime,
    cameras,
    currentLevel.restrictedZones ?? [],
    currentLevel.rules.restrictedZoneFillRate,
  );

  if (previousDetection === 0 && detection > 0) {
    audio.play("alert");
    shakeTimer = 0.3;
  }
  if (detection >= currentLevel.rules.detectionLimit) {
    finishLevel(GAME_STATES.LOSE);
    return;
  }
}

function drawOverlay(title, subtitle) {
  context.fillStyle = "rgba(8, 13, 17, 0.76)";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.textAlign = "center";
  context.fillStyle = "#f3c96b";
  context.font = "bold 34px monospace";
  context.fillText(title, canvas.width / 2, 226);
  context.fillStyle = "#edf0e9";
  context.font = "16px monospace";
  context.fillText(subtitle, canvas.width / 2, 266);
  context.textAlign = "left";
}

function drawLevelIntro() {
  const fadeIn = Math.min(1, introTimer / 0.35);
  context.save();
  context.globalAlpha = fadeIn;
  context.fillStyle = "rgba(8, 13, 17, 0.88)";
  context.fillRect(150, 12, 660, 62);
  context.strokeStyle = "#b08a50";
  context.strokeRect(150, 12, 660, 62);
  context.textAlign = "center";
  context.fillStyle = "#f3c96b";
  context.font = "bold 15px monospace";
  context.fillText(`LEVEL ${currentLevel.id} · ${currentLevel.name.toUpperCase()}`, 480, 36);
  context.fillStyle = "#d5dfe0";
  context.font = "11px monospace";
  context.fillText(currentLevel.description, 480, 57, 630);
  context.restore();
}

function draw() {
  context.save();
  if (shakeTimer > 0) {
    const strength = (shakeTimer / 0.3) * 4;
    context.translate(
      Math.sin(sceneTime * 83) * strength,
      Math.cos(sceneTime * 97) * strength,
    );
  }

  drawLevel(context, currentLevel, sceneTime);
  drawMovingObstacles(context, movingObstacles);
  if (currentLevel.rules.nightMode) {
    guards.forEach((guard) => drawGuard(context, guard));
    drawPlayer(context, player);
    drawNightOverlay(context, guards);
    drawCameras(context, cameras);
  } else {
    drawCameras(context, cameras);
    guards.forEach((guard) => drawVisionCone(context, guard));
    guards.forEach((guard) => drawGuard(context, guard));
    drawPlayer(context, player);
  }

  if (state === GAME_STATES.MENU) {
    drawOverlay("TRAIN SNEAK", "Sneak across the carriage and reach the green exit.");
    context.fillStyle = "#c4d2d3";
    context.font = "14px monospace";
    context.textAlign = "center";
    context.fillText("Play, choose a level, or review the controls", canvas.width / 2, 302);
    context.textAlign = "left";
  } else if (state === GAME_STATES.LEVEL_SELECT) {
    drawOverlay("LEVEL SELECT", message || "Choose a compartment to begin.");
    context.fillStyle = "#f3d982";
    context.font = "bold 15px monospace";
    context.textAlign = "center";
    const levelNames = LEVELS.map((level) => `${level.id} · ${level.name.toUpperCase()}`).join("   ");
    context.fillText(levelNames, canvas.width / 2, 302);
    context.textAlign = "left";
  } else if (state === GAME_STATES.CONTROLS) {
    drawOverlay("CONTROLS", "A/D move · W exit · S hide · Space interact · Esc pause");
  } else if (state === GAME_STATES.PAUSED) {
    drawOverlay("PAUSED", "Press Esc or choose Resume to continue.");
  } else if (state === GAME_STATES.COMPLETE) {
    const totalSeconds = Math.floor(elapsed);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");
    const bestScore = progress.bestScores[currentLevel.id] ?? score;
    drawOverlay(
      "TRAIN SNEAK COMPLETE!",
      `Final score: ${score}  ·  Best: ${bestScore}  ·  Escape: ${minutes}:${seconds}`,
    );
    context.fillStyle = "#c4d2d3";
    context.font = "13px monospace";
    context.textAlign = "center";
    context.fillText("You made it off the train. Play Again or choose a level.", canvas.width / 2, 302);
    if (progressWarning) context.fillText(progressWarning, canvas.width / 2, 326);
    context.textAlign = "left";
  } else if (state === GAME_STATES.WIN || state === GAME_STATES.LOSE) {
    const timeLimit = activeTimeLimit;
    const resultTime = Number.isFinite(timeLimit) ? Math.max(0, timeLimit - elapsed) : elapsed;
    const totalSeconds = Math.floor(resultTime);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");
    const timeLabel = Number.isFinite(timeLimit) ? "Time left" : "Time";
    const bestScore = progress.bestScores[currentLevel.id] ?? 0;
    drawOverlay(message, `Score: ${score}  ·  Best: ${bestScore}  ·  ${timeLabel}: ${minutes}:${seconds}`);
    context.fillStyle = "#c4d2d3";
    context.font = "13px monospace";
    context.textAlign = "center";
    context.fillText(
      state === GAME_STATES.WIN ? "Retry to replay · Next to continue" : "Retry to try again",
      canvas.width / 2,
      302,
    );
    if (progressWarning) context.fillText(progressWarning, canvas.width / 2, 326);
    context.textAlign = "left";
  } else if (message) {
    context.fillStyle = "#10191dcc";
    context.fillRect(292, 12, 376, 30);
    context.fillStyle = "#f3d982";
    context.font = "13px monospace";
    context.textAlign = "center";
    context.fillText(message, canvas.width / 2, 32);
    context.textAlign = "left";
  }

  if (state === GAME_STATES.PLAYING) {
    const nearbyTarget = findNearbyInteractable();
    if (nearbyTarget) drawInteractionPrompt(nearbyTarget);
    if (introTimer > 0) drawLevelIntro();
  }

  if (debugCollision) {
    drawCollisionDebug(context, currentLevel, player, movingObstacles);
  }

  context.restore();
  if (transitionFade > 0) {
    context.save();
    context.fillStyle = `rgba(2, 5, 10, ${transitionFade})`;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.restore();
  }
}

function frame(timestamp) {
  const deltaTime = lastFrame === 0 ? 0 : Math.min((timestamp - lastFrame) / 1000, 0.05);
  lastFrame = timestamp;
  sceneTime += deltaTime;
  transitionFade = Math.max(0, transitionFade - deltaTime * 2.8);
  shakeTimer = Math.max(0, shakeTimer - deltaTime);
  update(deltaTime);
  draw();

  const status = player.hidden ? "Hidden" : detection > 0 ? "Detected" : "Visible";
  ui.update({
    levelNumber: currentLevel.id,
    levelName: currentLevel.displayName,
    score,
    elapsed,
    timeLimit: activeTimeLimit,
    detection,
    state,
    status,
    pressedKeys: getPressedKeys(),
  });
  finishInputFrame();
  window.requestAnimationFrame(frame);
}

ui.elements.play.addEventListener("click", startLatestUnlockedLevel);
ui.elements.menuLevelSelect.addEventListener("click", showLevelSelect);
ui.elements.controls.addEventListener("click", showControls);
ui.elements.back.addEventListener("click", returnToMenu);
ui.elements.mute.addEventListener("click", () => ui.setMuted(audio.toggleMute()));
ui.elements.start.addEventListener("click", showLevelSelect);
ui.elements.restart.addEventListener("click", () => startLevel());
ui.elements.retry.addEventListener("click", () => startLevel());
ui.elements.next.addEventListener("click", handleNext);
for (const level of LEVELS) {
  ui.elements.levelButtons.get(level.id).addEventListener("click", () => {
    if (level.id <= progress.unlockedLevel) startLevel(level);
  });
}
ui.elements.pause.addEventListener("click", pauseGame);
ui.setGameState(state, currentLevel.id < progress.unlockedLevel);
window.requestAnimationFrame(frame);
