import { getPressedKeys, isDown, wasPressed, finishInputFrame } from "./input.js";
import { createPlayer, drawPlayer, updatePlayer } from "./player.js";
import { createGuard, drawGuard, updateGuard } from "./guard.js";
import { FIRST_LEVEL, drawLevel } from "./level.js";
import { measureDetection, toggleHiding } from "./stealth.js";
import { createUI } from "./ui.js";
import { drawCollisionDebug, overlaps } from "./collision.js";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
if (!context) throw new Error("This browser does not support the canvas drawing context.");

const ui = createUI();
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
let guard = createGuard(FIRST_LEVEL.guard);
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
  guard = createGuard(FIRST_LEVEL.guard);
  elapsed = 0;
  detection = 0;
  score = 0;
  message = "";
  setState(GAME_STATES.PLAYING);
}

function handlePrimaryAction() {
  if (state === GAME_STATES.MENU || state === GAME_STATES.WIN || state === GAME_STATES.LOSE) {
    setState(GAME_STATES.LEVEL_SELECT);
  } else if (state === GAME_STATES.LEVEL_SELECT) {
    startLevel();
  }
}

function pauseGame() {
  if (state === GAME_STATES.PLAYING) {
    setState(GAME_STATES.PAUSED);
  } else if (state === GAME_STATES.PAUSED) {
    setState(GAME_STATES.PLAYING);
  }
}

function finishLevel(nextState) {
  message = nextState === GAME_STATES.WIN ? "COMPARTMENT CLEARED!" : "SPOTTED BY THE GUARD";
  if (nextState === GAME_STATES.WIN) {
    score = 100 + Math.max(0, 300 - Math.floor(elapsed)) + (detection === 0 ? 100 : 0);
  }
  setState(nextState);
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
  if (wasPressed("KeyS")) {
    const changed = toggleHiding(player, FIRST_LEVEL.hideSpots);
    if (!changed) message = "Move into a marked HIDE area first.";
    else message = player.hidden ? "Hidden in cover." : "";
  }

  updatePlayer(player, {
    left: isDown("KeyA", "ArrowLeft"),
    right: isDown("KeyD", "ArrowRight"),
    up: isDown("KeyW", "ArrowUp"),
    down: isDown("ArrowDown"),
  }, deltaTime, FIRST_LEVEL);
  updateGuard(guard, deltaTime);
  detection = measureDetection(player, guard, FIRST_LEVEL.hideSpots);

  if (detection >= 100) {
    finishLevel(GAME_STATES.LOSE);
    return;
  }
  if (overlaps(player, FIRST_LEVEL.exit)) {
    finishLevel(GAME_STATES.WIN);
  }
}

function drawDetectionZone() {
  if (guard.direction > 0) {
    context.fillStyle = "rgba(227, 80, 63, 0.13)";
    context.beginPath();
    context.moveTo(guard.x + guard.width, guard.y + guard.height / 2);
    context.lineTo(guard.x + guard.width + 230, guard.y - 76);
    context.lineTo(guard.x + guard.width + 230, guard.y + guard.height + 76);
    context.closePath();
    context.fill();
  } else {
    context.fillStyle = "rgba(227, 80, 63, 0.13)";
    context.beginPath();
    context.moveTo(guard.x, guard.y + guard.height / 2);
    context.lineTo(guard.x - 230, guard.y - 76);
    context.lineTo(guard.x - 230, guard.y + guard.height + 76);
    context.closePath();
    context.fill();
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
  drawDetectionZone();
  drawGuard(context, guard);
  drawPlayer(context, player);

  if (state === GAME_STATES.MENU) {
    drawOverlay("TRAIN SNEAK", "Sneak across the carriage and reach the green exit.");
    context.fillStyle = "#c4d2d3";
    context.font = "14px monospace";
    context.textAlign = "center";
    context.fillText("Choose a level to begin", canvas.width / 2, 302);
    context.textAlign = "left";
  } else if (state === GAME_STATES.LEVEL_SELECT) {
    drawOverlay("LEVEL SELECT", "Choose Level 1 to enter the first compartment.");
    context.fillStyle = "#f3d982";
    context.font = "bold 15px monospace";
    context.textAlign = "center";
    context.fillText("1  ·  FIRST CLASS", canvas.width / 2, 302);
    context.textAlign = "left";
  } else if (state === GAME_STATES.PAUSED) {
    drawOverlay("PAUSED", "Press Esc or choose Resume to continue.");
  } else if (state === GAME_STATES.WIN || state === GAME_STATES.LOSE) {
    drawOverlay(message, state === GAME_STATES.WIN
      ? `Final score: ${score} · Restart or choose Level Select.`
      : "Choose Restart to try the compartment again.");
  } else if (message) {
    context.fillStyle = "#10191dcc";
    context.fillRect(292, 12, 376, 30);
    context.fillStyle = "#f3d982";
    context.font = "13px monospace";
    context.textAlign = "center";
    context.fillText(message, canvas.width / 2, 32);
    context.textAlign = "left";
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

  const status = state === GAME_STATES.PLAYING
    ? (player.hidden ? "Hidden" : "Sneaking")
    : state[0].toUpperCase() + state.slice(1);
  ui.update({ score, elapsed, detection, state, status, pressedKeys: getPressedKeys() });
  finishInputFrame();
  window.requestAnimationFrame(frame);
}

ui.elements.start.addEventListener("click", handlePrimaryAction);
ui.elements.restart.addEventListener("click", startLevel);
ui.elements.pause.addEventListener("click", pauseGame);
ui.setGameState(state);
window.requestAnimationFrame(frame);
