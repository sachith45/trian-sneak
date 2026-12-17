function angleDifference(first, second) {
  return Math.atan2(Math.sin(first - second), Math.cos(first - second));
}

export function createCameras(configurations = []) {
  return configurations.map((configuration) => {
    const {
      x,
      y,
      minAngle,
      maxAngle,
      rotationSpeed,
      visionRange,
      visionAngle,
      pauseDuration = 0,
    } = configuration;
    if (![x, y, minAngle, maxAngle, rotationSpeed, visionRange, visionAngle, pauseDuration]
      .every(Number.isFinite)
      || maxAngle <= minAngle
      || rotationSpeed <= 0
      || visionRange <= 0
      || visionAngle <= 0
      || visionAngle > 360
      || pauseDuration < 0) {
      throw new Error(`Invalid security camera configuration: ${configuration.id}`);
    }

    const startAngle = configuration.startAngle ?? minAngle;
    if (startAngle < minAngle || startAngle > maxAngle) {
      throw new Error(`Camera start angle must be inside its sweep: ${configuration.id}`);
    }
    const startsAtMinimum = startAngle === minAngle;
    return {
      ...configuration,
      pauseDuration,
      angle: startAngle,
      direction: 1,
      pauseTimer: startsAtMinimum ? pauseDuration : 0,
      safeWindow: startsAtMinimum && configuration.safeWindowAtMin === true,
    };
  });
}

export function updateCameras(cameras, deltaTime) {
  for (const camera of cameras) {
    if (camera.pauseTimer > 0) {
      camera.pauseTimer = Math.max(0, camera.pauseTimer - deltaTime);
      if (camera.pauseTimer === 0) camera.safeWindow = false;
      continue;
    }

    camera.safeWindow = false;
    camera.angle += camera.rotationSpeed * camera.direction * deltaTime;
    if (camera.angle >= camera.maxAngle) {
      camera.angle = camera.maxAngle;
      camera.direction = -1;
      camera.pauseTimer = camera.pauseDuration;
      camera.safeWindow = camera.safeWindowAtMax === true;
    } else if (camera.angle <= camera.minAngle) {
      camera.angle = camera.minAngle;
      camera.direction = 1;
      camera.pauseTimer = camera.pauseDuration;
      camera.safeWindow = camera.safeWindowAtMin === true;
    }
  }
}

export function playerInCameraVision(player, camera) {
  const playerX = player.x + player.width / 2;
  const playerY = player.y + player.height / 2;
  const dx = playerX - camera.x;
  const dy = playerY - camera.y;
  if (Math.hypot(dx, dy) > camera.visionRange) return false;

  const playerAngle = Math.atan2(dy, dx);
  const cameraAngle = (camera.angle * Math.PI) / 180;
  const halfAngle = (camera.visionAngle * Math.PI) / 360;
  return Math.abs(angleDifference(playerAngle, cameraAngle)) <= halfAngle;
}

export function drawCameras(context, cameras) {
  for (const camera of cameras) {
    const angle = (camera.angle * Math.PI) / 180;
    const halfAngle = (camera.visionAngle * Math.PI) / 360;

    context.save();
    context.beginPath();
    context.moveTo(camera.x, camera.y);
    context.arc(
      camera.x,
      camera.y,
      camera.visionRange,
      angle - halfAngle,
      angle + halfAngle,
    );
    context.closePath();
    context.fillStyle = "rgba(235, 190, 77, 0.12)";
    context.fill();
    context.strokeStyle = "rgba(244, 202, 92, 0.38)";
    context.lineWidth = 1;
    context.stroke();

    context.fillStyle = "#182027";
    context.fillRect(camera.x - 12, camera.y - 7, 24, 15);
    context.fillStyle = "#6f7a7f";
    context.fillRect(camera.x - 9, camera.y - 5, 18, 8);
    context.fillStyle = "#26333b";
    context.fillRect(camera.x - 5, camera.y + 3, 10, 5);
    context.fillStyle = camera.safeWindow ? "#74dc9a" : "#df665d";
    context.fillRect(camera.x + 7, camera.y - 4, 3, 3);

    context.beginPath();
    context.moveTo(camera.x, camera.y + 2);
    context.lineTo(camera.x + Math.cos(angle) * 13, camera.y + 2 + Math.sin(angle) * 13);
    context.strokeStyle = camera.safeWindow ? "#74dc9a" : "#f4cd76";
    context.lineWidth = 2;
    context.stroke();
    context.restore();
  }
}
