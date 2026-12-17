export function overlaps(first, second) {
  return first.x < second.x + second.width
    && first.x + first.width > second.x
    && first.y < second.y + second.height
    && first.y + first.height > second.y;
}

export function moveWithCollisions(entity, dx, dy, obstacles, bounds) {
  const nextX = { ...entity, x: entity.x + dx };
  if (nextX.x >= bounds.x && nextX.x + nextX.width <= bounds.x + bounds.width
    && !obstacles.some((obstacle) => obstacle.solid !== false && overlaps(nextX, obstacle))) {
    entity.x = nextX.x;
  }

  const nextY = { ...entity, y: entity.y + dy };
  if (nextY.y >= bounds.y && nextY.y + nextY.height <= bounds.y + bounds.height
    && !obstacles.some((obstacle) => obstacle.solid !== false && overlaps(nextY, obstacle))) {
    entity.y = nextY.y;
  }
}

function drawDebugBox(context, box, label, color, dashed = false) {
  const labelY = Math.max(12, box.y - 4);
  context.save();
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.setLineDash(dashed ? [6, 4] : []);
  context.strokeRect(box.x, box.y, box.width, box.height);
  context.font = "bold 10px monospace";
  const labelWidth = context.measureText(label).width + 8;
  const labelX = box.x + labelWidth > context.canvas.width
    ? box.x + box.width - labelWidth
    : box.x;
  context.fillStyle = "rgba(8, 13, 17, 0.86)";
  context.fillRect(labelX, labelY - 10, labelWidth, 13);
  context.fillStyle = color;
  context.fillText(label, labelX + 4, labelY);
  context.restore();
}

export function drawCollisionDebug(context, level, player, movingObstacles = []) {
  drawDebugBox(context, level.layout.playBounds, "WALL BOUNDARY · SOLID", "#5de2e8", true);

  for (const obstacle of [...level.layout.obstacles, ...movingObstacles]) {
    const label = `${obstacle.type.toUpperCase()} · ${obstacle.solid ? "SOLID" : "NON-SOLID"}`;
    drawDebugBox(context, obstacle, label, obstacle.solid ? "#ff8175" : "#7ce6a5");
  }

  for (const hideSpot of level.hidingSpots) {
    drawDebugBox(context, hideSpot, "HIDE · NON-SOLID", "#7ce6a5", true);
  }

  for (const zone of level.restrictedZones ?? []) {
    drawDebugBox(context, zone, "RESTRICTED", "#ff8b70", true);
  }

  drawDebugBox(context, level.exit, "EXIT · NON-SOLID", "#a9f27d", true);
  drawDebugBox(context, player, "PLAYER AABB", "#ffe27a");
}
