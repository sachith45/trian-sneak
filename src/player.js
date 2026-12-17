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
    idleTime: 0,
  };
}

export function updatePlayer(player, input, deltaTime, level, movingObstacles = []) {
  if (player.hidden) {
    player.walkTime = 0;
    player.idleTime += deltaTime;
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
    const previousX = player.x;
    const previousY = player.y;
    moveWithCollisions(
      player,
      dx,
      dy,
      [...level.layout.obstacles, ...movingObstacles],
      level.layout.playBounds,
    );
    if (player.x !== previousX || player.y !== previousY) {
      player.walkTime += deltaTime * 10;
      player.idleTime = 0;
    } else {
      player.walkTime = 0;
      player.idleTime += deltaTime;
    }
  } else {
    player.walkTime = 0;
    player.idleTime += deltaTime;
  }
}

export function drawPlayer(context, player) {
  const { x, y, width, height } = player;
  const isWalking = !player.hidden && player.walkTime > 0;
  const walkFrame = Math.floor(player.walkTime / Math.PI) % 2;
  const stride = isWalking ? (walkFrame === 0 ? 2 : -2) : 0;
  const idleBob = Math.floor((Math.sin(player.idleTime * 4) + 1) / 2);
  const top = Math.round(y + (isWalking ? walkFrame : idleBob));

  if (player.hidden) {
    context.save();
    context.globalAlpha = 0.48;
    context.fillStyle = "#080d12";
    context.fillRect(x + 2, top + 29, 21, 4);
    context.globalAlpha = 0.25;
    context.fillRect(x + 5, top + 27, 15, 5);
    context.restore();

    context.fillStyle = "#c69f77";
    context.fillRect(x + 7, top + 12, 12, 11);
    context.fillStyle = "#302a2a";
    context.fillRect(x + 6, top + 10, 14, 5);
    context.fillStyle = "#405c66";
    context.fillRect(x + 5, top + 21, 17, 8);
    context.fillStyle = "#19252c";
    context.fillRect(x + 8, top + 28, 6, 3);
    context.fillRect(x + 17, top + 28, 6, 3);
    return;
  }

  context.fillStyle = "#182129";
  context.fillRect(x + 2, top + height - 2, width - 4, 3);

  context.fillStyle = "#29343b";
  context.fillRect(x + 6 + stride, top + 23, 5, 8);
  context.fillRect(x + 13 - stride, top + 23, 5, 8);
  context.fillStyle = "#141b20";
  context.fillRect(x + 5 + stride, top + 30, 7, 3);
  context.fillRect(x + 12 - stride, top + 30, 7, 3);

  context.fillStyle = "#c59e76";
  context.fillRect(x + 3, top + 15 - stride, 4, 9);
  context.fillRect(x + 17, top + 15 + stride, 4, 9);
  context.fillStyle = "#456f80";
  context.fillRect(x + 5, top + 13, 14, 13);
  context.fillStyle = "#344f5b";
  context.fillRect(x + 9, top + 14, 6, 3);
  context.fillStyle = "#b98e64";
  context.fillRect(x + 11, top + 17, 2, 6);

  context.fillStyle = "#cda981";
  context.fillRect(x + 6, top + 2, 13, 13);
  context.fillStyle = "#352d2c";
  context.fillRect(x + 5, top + 1, 15, 5);
  context.fillRect(x + (player.facing > 0 ? 4 : 17), top + 4, 4, 5);
  context.fillStyle = "#e0bc8d";
  context.fillRect(x + (player.facing > 0 ? 17 : 5), top + 7, 4, 4);
  context.fillStyle = "#202a32";
  context.fillRect(x + (player.facing > 0 ? 15 : 7), top + 7, 2, 2);

  context.fillStyle = "#d6b77f";
  context.fillRect(x + 7, top + 13, 10, 2);
}
