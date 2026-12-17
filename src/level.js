export const FIRST_LEVEL = {
  name: "First Class",
  playBounds: { x: 28, y: 118, width: 904, height: 384 },
  exit: { x: 890, y: 277, width: 42, height: 104 },
  guard: { startX: 405, minX: 350, maxX: 660, y: 300, speed: 74 },
  obstacles: [
    { x: 188, y: 179, width: 148, height: 66, type: "seat" },
    { x: 374, y: 388, width: 92, height: 67, type: "luggage" },
    { x: 698, y: 175, width: 116, height: 69, type: "seat" },
  ],
  hideSpots: [
    { x: 178, y: 247, width: 168, height: 90, type: "seat" },
    { x: 368, y: 290, width: 104, height: 92, type: "luggage" },
    { x: 688, y: 246, width: 136, height: 90, type: "seat" },
  ],
};

function drawWindow(context, x) {
  context.fillStyle = "#283f4b";
  context.fillRect(x, 58, 118, 75);
  context.fillStyle = "#557985";
  context.fillRect(x + 5, 63, 108, 65);
  context.fillStyle = "#91a897";
  context.fillRect(x + 8, 103, 105, 25);
  context.fillStyle = "#d6c07b";
  context.fillRect(x + 80, 72, 17, 17);
  context.fillStyle = "#354954";
  context.fillRect(x + 56, 63, 5, 65);
}

function drawSeat(context, obstacle) {
  context.fillStyle = "#302c2c";
  context.fillRect(obstacle.x - 6, obstacle.y + obstacle.height - 3, obstacle.width + 12, 9);
  context.fillStyle = "#556d68";
  context.fillRect(obstacle.x, obstacle.y + 17, obstacle.width, obstacle.height - 17);
  context.fillStyle = "#71877b";
  context.fillRect(obstacle.x + 7, obstacle.y, obstacle.width - 14, 25);
  context.fillStyle = "#89968a";
  context.fillRect(obstacle.x + 10, obstacle.y + 3, obstacle.width - 20, 4);
  context.fillStyle = "#394a48";
  context.fillRect(obstacle.x + 7, obstacle.y + 23, obstacle.width - 14, 4);
}

function drawLuggage(context, obstacle) {
  context.fillStyle = "#302822";
  context.fillRect(obstacle.x + 8, obstacle.y + 8, obstacle.width - 16, obstacle.height - 8);
  context.fillStyle = "#9c6a37";
  context.fillRect(obstacle.x + 13, obstacle.y + 14, obstacle.width - 26, obstacle.height - 21);
  context.fillStyle = "#d0a45f";
  context.fillRect(obstacle.x + 17, obstacle.y + 20, 5, obstacle.height - 33);
  context.fillStyle = "#523c2b";
  context.fillRect(obstacle.x + 22, obstacle.y + 3, obstacle.width - 44, 8);
  context.fillStyle = "#12171a";
  context.fillRect(obstacle.x + 13, obstacle.y + obstacle.height - 4, 11, 5);
  context.fillRect(obstacle.x + obstacle.width - 24, obstacle.y + obstacle.height - 4, 11, 5);
}

export function drawLevel(context, level) {
  context.fillStyle = "#17232a";
  context.fillRect(0, 0, 960, 540);

  context.fillStyle = "#29343a";
  context.fillRect(0, 0, 960, 150);
  context.fillStyle = "#614b39";
  context.fillRect(0, 143, 960, 10);
  context.fillStyle = "#3b474a";
  context.fillRect(0, 153, 960, 12);

  drawWindow(context, 56);
  drawWindow(context, 270);
  drawWindow(context, 484);
  drawWindow(context, 698);

  context.fillStyle = "#314047";
  context.fillRect(0, 165, 960, 375);
  context.fillStyle = "#55534a";
  context.fillRect(0, 486, 960, 54);
  context.fillStyle = "#282d2c";
  context.fillRect(0, 486, 960, 8);
  for (let x = 14; x < 960; x += 66) {
    context.fillStyle = "#89744f";
    context.fillRect(x, 510, 34, 4);
  }
  context.fillStyle = "#29363b";
  context.fillRect(0, 482, 960, 5);

  context.fillStyle = "#38474a";
  context.fillRect(24, 165, 14, 322);
  context.fillRect(922, 165, 14, 322);
  context.fillStyle = "#b0a078";
  context.fillRect(25, 167, 3, 318);
  context.fillRect(932, 167, 3, 318);

  for (const spot of level.hideSpots) {
    context.fillStyle = "#d7c66a";
    context.globalAlpha = 0.11;
    context.fillRect(spot.x, spot.y, spot.width, spot.height);
    context.globalAlpha = 1;
    context.strokeStyle = "#dfc96e";
    context.setLineDash([5, 5]);
    context.strokeRect(spot.x + 1, spot.y + 1, spot.width - 2, spot.height - 2);
    context.setLineDash([]);
    context.fillStyle = "#f4d77e";
    context.font = "bold 11px monospace";
    context.fillText("HIDE", spot.x + 7, spot.y + 16);
  }

  for (const obstacle of level.obstacles) {
    if (obstacle.type === "seat") drawSeat(context, obstacle);
    else drawLuggage(context, obstacle);
  }

  context.fillStyle = "#193b32";
  context.fillRect(level.exit.x, level.exit.y, level.exit.width, level.exit.height);
  context.fillStyle = "#5faf75";
  context.fillRect(level.exit.x + 5, level.exit.y + 5, level.exit.width - 10, level.exit.height - 10);
  context.fillStyle = "#d9edb1";
  context.fillRect(level.exit.x + 11, level.exit.y + 12, 4, 80);
  context.fillStyle = "#214933";
  context.fillRect(level.exit.x + 28, level.exit.y + 50, 5, 5);
  context.fillStyle = "#b9e6aa";
  context.font = "bold 11px monospace";
  context.fillText("EXIT", level.exit.x + 9, level.exit.y - 7);
}
