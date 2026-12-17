export function createGuard(config) {
  return {
    x: config.startX,
    y: config.y,
    width: 25,
    height: 38,
    minX: config.minX,
    maxX: config.maxX,
    speed: config.speed,
    direction: 1,
    walkTime: 0,
  };
}

export function updateGuard(guard, deltaTime) {
  guard.x += guard.speed * guard.direction * deltaTime;
  guard.walkTime += deltaTime * 9;
  if (guard.x <= guard.minX) {
    guard.x = guard.minX;
    guard.direction = 1;
  } else if (guard.x + guard.width >= guard.maxX) {
    guard.x = guard.maxX - guard.width;
    guard.direction = -1;
  }
}

export function drawGuard(context, guard) {
  const bob = Math.round(Math.sin(guard.walkTime) * 2);
  const x = Math.round(guard.x);
  const y = Math.round(guard.y + bob);

  context.fillStyle = "#151d24";
  context.fillRect(x + 2, y + 34, 8, 5);
  context.fillRect(x + 15, y + 34, 8, 5);
  context.fillStyle = "#8b3e3a";
  context.fillRect(x + 2, y + 13, 22, 21);
  context.fillStyle = "#d0ad82";
  context.fillRect(x + 6, y + 2, 14, 13);
  context.fillStyle = "#343239";
  context.fillRect(x + 4, y, 18, 6);
  context.fillStyle = "#202a32";
  context.fillRect(x + (guard.direction > 0 ? 16 : 7), y + 7, 2, 2);
}
