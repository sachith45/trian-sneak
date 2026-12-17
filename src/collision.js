export function overlaps(first, second) {
  return first.x < second.x + second.width
    && first.x + first.width > second.x
    && first.y < second.y + second.height
    && first.y + first.height > second.y;
}

export function moveWithCollisions(entity, dx, dy, obstacles, bounds) {
  const nextX = { ...entity, x: entity.x + dx };
  if (nextX.x >= bounds.x && nextX.x + nextX.width <= bounds.x + bounds.width
    && !obstacles.some((obstacle) => overlaps(nextX, obstacle))) {
    entity.x = nextX.x;
  }

  const nextY = { ...entity, y: entity.y + dy };
  if (nextY.y >= bounds.y && nextY.y + nextY.height <= bounds.y + bounds.height
    && !obstacles.some((obstacle) => overlaps(nextY, obstacle))) {
    entity.y = nextY.y;
  }
}
