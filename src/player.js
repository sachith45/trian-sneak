import { moveWithCollisions } from "./collision.js";

const PLAYER_SPEED = 190;

export function createPlayer() {
  return {
    x: 70,
    y: 306,
    width: 24,
    height: 34,
    hidden: false,
    facing: 1,
    walkTime: 0,
  };
}

export function updatePlayer(player, input, deltaTime, level) {
  if (player.hidden) {
    player.walkTime = 0;
    return;
  }

  let dx = 0;
  let dy = 0;
  if (input.left) dx -= 1;
  if (input.right) dx += 1;
  if (input.up) dy -= 1;
  if (input.down) dy += 1;

  if (dx !== 0 || dy !== 0) {
    const length = Math.hypot(dx, dy);
    dx = (dx / length) * PLAYER_SPEED * deltaTime;
    dy = (dy / length) * PLAYER_SPEED * deltaTime;
    if (dx !== 0) player.facing = Math.sign(dx);
    player.walkTime += deltaTime * 10;
    moveWithCollisions(player, dx, dy, level.obstacles, level.playBounds);
  } else {
    player.walkTime = 0;
  }
}

export function drawPlayer(context, player) {
  const { x, y, width, height } = player;
  const bob = player.hidden ? 0 : Math.round(Math.sin(player.walkTime) * 2);
  const top = y + bob;

  if (player.hidden) {
    context.fillStyle = "#d8c87a";
    context.fillRect(x + 5, top + 8, 14, 14);
    context.fillStyle = "#526260";
    context.fillRect(x + 4, top + 19, 16, 8);
    return;
  }

  context.fillStyle = "#182129";
  context.fillRect(x + 3, top + height - 3, 7, 5);
  context.fillRect(x + 14, top + height - 3, 7, 5);
  context.fillStyle = "#456f80";
  context.fillRect(x + 3, top + 13, width - 6, 16);
  context.fillStyle = "#d4b582";
  context.fillRect(x + 6, top + 2, 13, 13);
  context.fillStyle = "#352d2c";
  context.fillRect(x + (player.facing > 0 ? 6 : 3), top, 15, 5);
  context.fillStyle = "#26333b";
  context.fillRect(x + (player.facing > 0 ? 15 : 5), top + 7, 2, 2);
}
