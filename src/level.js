function drawNightLandscape(context, x, y, width, height, sceneTime, windowIndex) {
  const tileWidth = 256;
  const offset = (sceneTime * 22 + windowIndex * 61) % tileWidth;
  const stars = [
    [13, 12], [34, 25], [57, 8], [83, 20], [102, 11], [22, 38], [73, 42], [96, 32],
  ];

  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  context.fillStyle = "#101827";
  context.fillRect(x, y, width, height);

  context.fillStyle = "#8996a9";
  for (const [starX, starY] of stars) {
    context.fillRect(x + ((starX + windowIndex * 17) % width), y + starY, 2, 2);
  }
  if (windowIndex === 1) {
    context.fillStyle = "#c1bdad";
    context.fillRect(x + 78, y + 9, 13, 13);
    context.fillStyle = "#101827";
    context.fillRect(x + 75, y + 6, 12, 12);
  }

  for (let tileX = x - offset - tileWidth; tileX < x + width + tileWidth; tileX += tileWidth) {
    context.fillStyle = "#1a2437";
    context.beginPath();
    context.moveTo(tileX, y + height);
    context.lineTo(tileX, y + height - 19);
    context.lineTo(tileX + 40, y + height - 37);
    context.lineTo(tileX + 75, y + height - 18);
    context.lineTo(tileX + 120, y + height - 43);
    context.lineTo(tileX + 167, y + height - 16);
    context.lineTo(tileX + 207, y + height - 31);
    context.lineTo(tileX + tileWidth, y + height - 14);
    context.lineTo(tileX + tileWidth, y + height);
    context.closePath();
    context.fill();

    context.fillStyle = "#202a3a";
    const buildingHeights = [20, 32, 16, 39, 25, 18, 35, 22];
    buildingHeights.forEach((buildingHeight, index) => {
      const buildingX = tileX + index * 34;
      context.fillRect(buildingX, y + height - buildingHeight, 23, buildingHeight);
      context.fillStyle = "#c79d62";
      if ((index + windowIndex) % 3 === 0) {
        context.fillRect(buildingX + 5, y + height - buildingHeight + 7, 3, 3);
        context.fillRect(buildingX + 14, y + height - buildingHeight + 16, 3, 3);
      }
      context.fillStyle = "#202a3a";
    });
  }

  context.fillStyle = "#344050";
  context.fillRect(x, y + height - 5, width, 5);
  context.restore();
}

function drawWindow(context, x, sceneTime, windowIndex) {
  const y = 48;
  const width = 126;
  const height = 88;
  context.fillStyle = "#111921";
  context.fillRect(x - 5, y - 5, width + 10, height + 10);
  context.fillStyle = "#77818a";
  context.fillRect(x - 2, y - 2, width + 4, height + 4);
  drawNightLandscape(context, x, y, width, height, sceneTime, windowIndex);
  context.fillStyle = "#37424a";
  context.fillRect(x + width / 2 - 2, y, 4, height);
  context.fillStyle = "#92938a";
  context.fillRect(x - 5, y + height + 3, width + 10, 5);
  context.fillStyle = "#1d2730";
  context.fillRect(x - 5, y - 5, width + 10, 4);
}

function drawCeiling(context) {
  context.fillStyle = "#131a24";
  context.fillRect(0, 0, 960, 48);
  context.fillStyle = "#37404a";
  context.fillRect(0, 44, 960, 7);
  context.fillStyle = "#1f2832";
  context.fillRect(0, 51, 960, 102);

  for (let x = 25; x < 960; x += 95) {
    context.fillStyle = "#29343e";
    context.fillRect(x, 14, 54, 4);
    context.fillStyle = "#d1a96c";
    context.fillRect(x + 9, 19, 36, 7);
    context.fillStyle = "#f0d7a4";
    context.fillRect(x + 13, 21, 28, 2);
    context.fillStyle = "rgba(222, 177, 108, 0.08)";
    context.fillRect(x - 12, 27, 78, 118);
  }

  context.fillStyle = "#0e151d";
  context.fillRect(0, 148, 960, 9);
  context.fillStyle = "#59616a";
  context.fillRect(0, 153, 960, 3);
}

function drawLuggageRack(context, x, width) {
  const y = 142;
  context.fillStyle = "#111921";
  context.fillRect(x, y + 18, width, 6);
  context.fillStyle = "#72777a";
  context.fillRect(x, y + 14, width, 4);
  context.fillStyle = "#39444a";
  context.fillRect(x + 5, y + 2, width - 10, 12);
  context.fillStyle = "#222d34";
  context.fillRect(x + 11, y + 4, 33, 10);
  context.fillRect(x + 54, y + 6, 42, 8);
  context.fillStyle = "#10171d";
  context.fillRect(x + 14, y + 2, 2, 14);
  context.fillRect(x + width - 16, y + 2, 2, 14);
  context.fillStyle = "#9c7951";
  context.fillRect(x + 22, y + 5, 4, 7);
  context.fillRect(x + 67, y + 8, 4, 4);
}

function drawDoor(context, x, y, width, height) {
  context.fillStyle = "#111920";
  context.fillRect(x - 4, y - 5, width + 8, height + 10);
  context.fillStyle = "#647078";
  context.fillRect(x, y, width, height);
  context.fillStyle = "#27323a";
  context.fillRect(x + 4, y + 4, width - 8, height - 8);
  context.fillStyle = "#40505a";
  context.fillRect(x + 8, y + 10, width - 16, height - 25);
  context.fillStyle = "#18232b";
  context.fillRect(x + 12, y + 14, width - 24, height - 33);
  context.fillStyle = "#bea36d";
  context.fillRect(x + width - 12, y + height / 2, 3, 5);
  context.fillStyle = "#909393";
  context.fillRect(x - 7, y + height - 4, width + 14, 6);
}

function drawPartition(context, obstacle) {
  context.fillStyle = "#141d25";
  context.fillRect(obstacle.x - 3, obstacle.y, obstacle.width + 6, obstacle.height);
  context.fillStyle = "#515e65";
  context.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  context.fillStyle = "#758187";
  context.fillRect(obstacle.x + 3, obstacle.y, 3, obstacle.height);
  context.fillStyle = "#252f37";
  context.fillRect(obstacle.x + obstacle.width - 4, obstacle.y, 4, obstacle.height);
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

export function drawLevel(context, level, sceneTime = 0) {
  context.fillStyle = "#101720";
  context.fillRect(0, 0, 960, 540);

  drawCeiling(context);
  context.fillStyle = "#252e37";
  context.fillRect(0, 157, 960, 329);
  context.fillStyle = "#36404a";
  context.fillRect(0, 163, 960, 4);
  for (let x = 0; x < 960; x += 160) {
    context.fillStyle = "#202932";
    context.fillRect(x + 18, 172, 2, 301);
    context.fillStyle = "#303942";
    context.fillRect(x + 20, 172, 1, 301);
    context.fillStyle = "#222b34";
    context.fillRect(x + 28, 444, 80, 4);
  }

  [42, 252, 462, 672].forEach((x, index) => drawWindow(context, x, sceneTime, index));
  drawLuggageRack(context, 72, 174);
  drawLuggageRack(context, 292, 174);
  drawLuggageRack(context, 512, 174);
  drawLuggageRack(context, 732, 174);
  drawDoor(context, 36, 177, 42, 122);

  context.fillStyle = "#34373a";
  context.fillRect(0, 486, 960, 54);
  context.fillStyle = "#171e24";
  context.fillRect(0, 486, 960, 9);
  context.fillStyle = "#252c32";
  context.fillRect(0, 495, 960, 45);
  for (let x = 14; x < 960; x += 66) {
    context.fillStyle = "#6e6252";
    context.fillRect(x, 509, 34, 4);
    context.fillStyle = "#11171d";
    context.fillRect(x + 9, 526, 36, 3);
  }
  context.fillStyle = "#202a32";
  context.fillRect(0, 482, 960, 5);

  context.fillStyle = "#3e4a50";
  context.fillRect(24, 157, 12, 329);
  context.fillRect(924, 157, 12, 329);
  context.fillStyle = "#77796f";
  context.fillRect(25, 159, 2, 325);
  context.fillRect(933, 159, 2, 325);

  for (const zone of level.restrictedZones ?? []) {
    context.fillStyle = "#c34f43";
    context.globalAlpha = 0.16;
    context.fillRect(zone.x, zone.y, zone.width, zone.height);
    context.globalAlpha = 1;
    context.strokeStyle = "#df6c5a";
    context.setLineDash([6, 4]);
    context.strokeRect(zone.x + 1, zone.y + 1, zone.width - 2, zone.height - 2);
    context.setLineDash([]);
    context.fillStyle = "#f08c76";
    context.font = "bold 10px monospace";
    context.fillText("RESTRICTED", zone.x + 6, zone.y + 14);
  }

  for (const spot of level.hidingSpots) {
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

  for (const obstacle of level.layout.obstacles) {
    if (obstacle.type === "seat") drawSeat(context, obstacle);
    else if (obstacle.type === "partition") drawPartition(context, obstacle);
    else drawLuggage(context, obstacle);
  }

  for (const door of level.layout.doors ?? []) {
    drawDoor(context, door.x, door.y, door.width, door.height);
  }

  const exitDoor = level.layout.interactables.find((target) => target.id === "exit");
  context.fillStyle = "#182129";
  context.fillRect(exitDoor.x, exitDoor.y, exitDoor.width, exitDoor.height);
  context.fillStyle = "#6b7779";
  context.fillRect(
    exitDoor.x + 5,
    exitDoor.y + 5,
    exitDoor.width - 11,
    exitDoor.height - 10,
  );
  context.fillStyle = "#193b32";
  context.fillRect(level.exit.x, level.exit.y, level.exit.width, level.exit.height);
  if (level.exit.open) {
    context.fillStyle = "#0c171c";
    context.fillRect(level.exit.x + 5, level.exit.y + 5, level.exit.width - 10, level.exit.height - 10);
    context.fillStyle = "#397956";
    context.fillRect(level.exit.x + 6, level.exit.y + 6, 9, level.exit.height - 12);
    context.fillStyle = "#a9d88a";
    context.fillRect(level.exit.x + 9, level.exit.y + 12, 3, 80);
  } else {
    context.fillStyle = "#5faf75";
    context.fillRect(level.exit.x + 5, level.exit.y + 5, level.exit.width - 10, level.exit.height - 10);
    context.fillStyle = "#d9edb1";
    context.fillRect(level.exit.x + 11, level.exit.y + 12, 4, 80);
    context.fillStyle = "#214933";
    context.fillRect(level.exit.x + 28, level.exit.y + 50, 5, 5);
  }
  context.fillStyle = "#b9e6aa";
  context.font = "bold 11px monospace";
  context.fillText("EXIT", level.exit.x + 9, level.exit.y - 7);
}
