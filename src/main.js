import { getPressedKeys, isDown, wasPressed, finishInputFrame } from "./input.js";
import { createPlayer, drawPlayer, updatePlayer } from "./player.js";
import { createGuard, drawGuard, updateGuard } from "./guard.js";
import { drawLevel } from "./level.js";
import { LEVELS } from "./levels.js";
import { drawVisionCone, toggleHiding, updateDetectionMeter } from "./stealth.js";
import { createUI } from "./ui.js";
import { drawCollisionDebug, overlaps } from "./collision.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
if (!context) throw new Error("This browser does not support the canvas drawing context.");

const ui = createUI();
const FIRST_LEVEL = LEVELS[0];
const GAME_STATES = {
  MENU: "menu",
  LEVEL_SELECT: "levelSelect",
  PLAYING: "playing",
  PAUSED: "paused",
  WIN: "win",
  LOSE: "lose",
};

let state = GAME_STATES.MENU;
let player = createPlayer();
let guards = FIRST_LEVEL.guards.map((config) => createGuard(config));
let elapsed = 0;
let score = 0;
let detection = 0;
let lastFrame = 0;
let message = "";
let sceneTime = 0;
let debugCollision = false;

function setState(nextState) {
  if (!Object.values(GAME_STATES).includes(nextState)) {
    throw new Error(`Unknown game state: ${nextState}`);
  }
  state = nextState;
  ui.setGameState(state);
}

function startLevel() {
  player = createPlayer();
  guards = FIRST_LEVEL.guards.map((config) => createGuard(config));
  elapsed = 0;
  detection = 0;
  score = 0;
  message = "";
  FIRST_LEVEL.exit.open = false;
  setState(GAME_STATES.PLAYING);
}

function handlePrimaryAction() {
  if (state === GAME_STATES.MENU || state === GAME_STATES.WIN || state === GAME_STATES.LOSE) {
    setState(GAME_STATES.LEVEL_SELECT);
  } else if (state === GAME_STATES.LEVEL_SELECT) {
    startLevel();
  }
}

function handleNext() {
  if (state !== GAME_STATES.WIN) return;
  message = "The next compartment is not available yet. Choose Level 1 to replay.";
  setState(GAME_STATES.LEVEL_SELECT);
}

function pauseGame() {
  if (state === GAME_STATES.PLAYING) {
    setState(GAME_STATES.PAUSED);
  } else if (state === GAME_STATES.PAUSED) {
    setState(GAME_STATES.PLAYING);
  }
}

function finishLevel(nextState, reason) {
  message = nextState === GAME_STATES.WIN
    ? "COMPARTMENT CLEARED!"
    : reason || "SPOTTED BY THE GUARD";
  if (nextState === GAME_STATES.WIN) {
    const timeLimit = FIRST_LEVEL.rules.timeLimit;
    const timeBonus = Number.isFinite(timeLimit)
      ? Math.floor(Math.max(0, timeLimit - elapsed)) * 10
      : Math.max(0, 300 - Math.floor(elapsed));
    const stealthBonus = Math.round(100 - detection);
    score = 100 + timeBonus + stealthBonus;
  }
  setState(nextState);
  if (nextState === GAME_STATES.WIN) {
    window.dispatchEvent(new CustomEvent("level-complete", {
      detail: { level: FIRST_LEVEL.id, score },
    }));
  }
}

function findNearbyInteractable() {
  const playerX = player.x + player.width / 2;
  const playerY = player.y + player.height / 2;
  let nearest = null;
  let nearestDistance = Infinity;

  for (const target of FIRST_LEVEL.layout.interactables) {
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
    FIRST_LEVEL.exit.open = !FIRST_LEVEL.exit.open;
    message = FIRST_LEVEL.exit.open
      ? "Door unlatched. Press W at the exit to leave."
      : "Exit door closed.";
  } else if (target.id === "luggage") {
    message = "The luggage cart is locked tight.";
  }
}

function drawInteractionPrompt(target) {
  const isExit = target.id === "exit";
  const prompt = isExit
    ? `${FIRST_LEVEL.exit.open ? "SPACE · CLOSE DOOR" : "SPACE · OPEN DOOR"}  /  ${
      overlaps(player, FIRST_LEVEL.exit) ? "W · EXIT" : "MOVE CLOSER"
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

  elapsed += deltaTime;
  if (Number.isFinite(FIRST_LEVEL.rules.timeLimit) && elapsed >= FIRST_LEVEL.rules.timeLimit) {
    finishLevel(GAME_STATES.LOSE, "TIME RAN OUT");
    return;
  }
  if (wasPressed("KeyW") && overlaps(player, FIRST_LEVEL.exit)) {
    finishLevel(GAME_STATES.WIN);
    return;
  }
  if (wasPressed("KeyS")) {
    const changed = toggleHiding(player, FIRST_LEVEL.hidingSpots);
    if (!changed) message = "Move into a marked HIDE area first.";
    else message = player.hidden ? "Hidden in cover." : "";
  }
  if (wasPressed("Space")) {
    const target = findNearbyInteractable();
    if (target) interactWith(target);
  }

  updatePlayer(player, {
    left: isDown("KeyA", "ArrowLeft"),
    right: isDown("KeyD", "ArrowRight"),
    up: isDown("KeyW", "ArrowUp") && !overlaps(player, FIRST_LEVEL.exit),
    down: isDown("ArrowDown"),
  }, deltaTime, FIRST_LEVEL);
  if (wasPressed("KeyW") && overlaps(player, FIRST_LEVEL.exit)) {
    finishLevel(GAME_STATES.WIN);
    return;
  }
  guards.forEach((guard) => updateGuard(guard, deltaTime));
  detection = updateDetectionMeter(
    detection,
    player,
    guards,
    FIRST_LEVEL.hidingSpots,
    deltaTime,
  );

  if (detection >= FIRST_LEVEL.rules.detectionLimit) {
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

function draw() {
  drawLevel(context, FIRST_LEVEL, sceneTime);
  guards.forEach((guard) => drawVisionCone(context, guard));
  guards.forEach((guard) => drawGuard(context, guard));
  drawPlayer(context, player);

  if (state === GAME_STATES.MENU) {
    drawOverlay("TRAIN SNEAK", "Sneak across the carriage and reach the green exit.");
    context.fillStyle = "#c4d2d3";
    context.font = "14px monospace";
    context.textAlign = "center";
    context.fillText("Choose a level to begin", canvas.width / 2, 302);
    context.textAlign = "left";
  } else if (state === GAME_STATES.LEVEL_SELECT) {
    drawOverlay("LEVEL SELECT", message || "Choose Level 1 to enter the first compartment.");
    context.fillStyle = "#f3d982";
    context.font = "bold 15px monospace";
    context.textAlign = "center";
    context.fillText(`${FIRST_LEVEL.id}  ·  ${FIRST_LEVEL.name.toUpperCase()}`, canvas.width / 2, 302);
    context.textAlign = "left";
  } else if (state === GAME_STATES.PAUSED) {
    drawOverlay("PAUSED", "Press Esc or choose Resume to continue.");
  } else if (state === GAME_STATES.WIN || state === GAME_STATES.LOSE) {
    const timeLimit = FIRST_LEVEL.rules.timeLimit;
    const resultTime = Number.isFinite(timeLimit) ? Math.max(0, timeLimit - elapsed) : elapsed;
    const totalSeconds = Math.floor(resultTime);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");
    const timeLabel = Number.isFinite(timeLimit) ? "Time left" : "Time";
    drawOverlay(message, `Score: ${score}  ·  ${timeLabel}: ${minutes}:${seconds}`);
    context.fillStyle = "#c4d2d3";
    context.font = "13px monospace";
    context.textAlign = "center";
    context.fillText(
      state === GAME_STATES.WIN ? "Retry to replay · Next for level selection" : "Retry to try again",
      canvas.width / 2,
      302,
    );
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
  }

  if (debugCollision) {
    drawCollisionDebug(context, FIRST_LEVEL, player);
  }
}

function frame(timestamp) {
  const deltaTime = lastFrame === 0 ? 0 : Math.min((timestamp - lastFrame) / 1000, 0.05);
  lastFrame = timestamp;
  sceneTime += deltaTime;
  update(deltaTime);
  draw();

  const status = player.hidden ? "Hidden" : detection > 0 ? "Detected" : "Visible";
  ui.update({
    levelNumber: FIRST_LEVEL.id,
    levelName: FIRST_LEVEL.displayName,
    score,
    elapsed,
    timeLimit: FIRST_LEVEL.rules.timeLimit,
    detection,
    state,
    status,
    pressedKeys: getPressedKeys(),
  });
  finishInputFrame();
  window.requestAnimationFrame(frame);
}

ui.elements.start.addEventListener("click", handlePrimaryAction);
ui.elements.restart.addEventListener("click", startLevel);
ui.elements.retry.addEventListener("click", startLevel);
ui.elements.next.addEventListener("click", handleNext);
ui.elements.pause.addEventListener("click", pauseGame);
ui.setGameState(state);
window.requestAnimationFrame(frame);
