import { overlaps } from "./collision.js";

export function createMovingObstacles(configurations = []) {
  return configurations.map((configuration) => {
    const { x, y, width, height, minX, maxX, speed } = configuration;
    if (![x, y, width, height, minX, maxX, speed].every(Number.isFinite)
      || maxX < minX
      || speed <= 0
      || x < minX
      || x > maxX) {
      throw new Error(`Invalid moving obstacle configuration: ${configuration.id}`);
    }

    return {
      ...configuration,
      direction: configuration.direction < 0 ? -1 : 1,
    };
  });
}

export function updateMovingObstacles(obstacles, deltaTime, player) {
  for (const obstacle of obstacles) {
    const previousX = obstacle.x;
    obstacle.x += obstacle.speed * obstacle.direction * Math.max(0, deltaTime);
    if (obstacle.x < obstacle.minX) {
      obstacle.x = obstacle.minX;
      obstacle.direction = 1;
    } else if (obstacle.x > obstacle.maxX) {
      obstacle.x = obstacle.maxX;
      obstacle.direction = -1;
    }

    if (player && overlaps(obstacle, player)) {
      obstacle.x = previousX;
      obstacle.direction *= -1;
    }
  }
}

export function drawMovingObstacles(context, obstacles) {
  obstacles.forEach((obstacle, index) => {
    const { x, y, width, height } = obstacle;
    const accent = index % 2 === 0 ? "#b47b42" : "#6e7780";
    context.fillStyle = "#182027";
    context.fillRect(x + 2, y + height - 7, width - 4, 7);
    context.fillStyle = "#11171b";
    context.fillRect(x + 7, y + height - 4, 10, 5);
    context.fillRect(x + width - 17, y + height - 4, 10, 5);
    context.fillStyle = "#59432f";
    context.fillRect(x + 5, y + 8, width - 10, height - 16);
    context.fillStyle = accent;
    context.fillRect(x + 8, y + 11, width - 16, height - 17);
    context.fillStyle = "#d1aa68";
    context.fillRect(x + 12, y + 14, 4, height - 23);
    context.fillStyle = "#303941";
    context.fillRect(x + 8, y + 4, width - 16, 5);
    context.fillRect(x + width - 8, y + 2, 3, 10);
    context.fillStyle = "#8c969b";
    context.fillRect(x + 10, y + height - 9, 6, 3);
    context.fillRect(x + width - 16, y + height - 9, 6, 3);
  });
}
