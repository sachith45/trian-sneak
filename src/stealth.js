import { overlaps } from "./collision.js";
import { playerInCameraVision } from "./camera.js";

const DETECTION_FILL_RATE = 70;
const DETECTION_DRAIN_RATE = 42;
const RESTRICTED_ZONE_FILL_RATE = 160;
let nightOverlayCanvas;
let nightOverlayContext;

function getPlayerCenter(player) {
  return {
    x: player.x + player.width / 2,
    y: player.y + player.height / 2,
    width: 1,
    height: 1,
  };
}

function isInsideHidingSpot(player, hideSpots) {
  const playerCenter = getPlayerCenter(player);
  return hideSpots.some((area) => overlaps(playerCenter, area));
}

function playerIsInVisionCone(player, guard) {
  const playerCenter = getPlayerCenter(player);
  const originX = guard.x + guard.width / 2;
  const originY = guard.y + guard.height * 0.36;
  const forwardDistance = (playerCenter.x - originX) * guard.direction;
  if (forwardDistance <= 0) return false;

  const verticalDistance = playerCenter.y - originY;
  const distance = Math.hypot(forwardDistance, verticalDistance);
  const halfAngle = (guard.visionAngle * Math.PI) / 360;
  return distance <= guard.visionRange
    && Math.atan2(Math.abs(verticalDistance), forwardDistance) <= halfAngle;
}

export function toggleHiding(player, hideSpots) {
  if (player.hidden) {
    player.hidden = false;
    return true;
  }

  const playerCenter = getPlayerCenter(player);
  const spot = hideSpots.find((area) => overlaps(playerCenter, area));
  if (!spot) return false;

  player.x = spot.x + (spot.width - player.width) / 2;
  player.y = spot.y + spot.height - player.height - 4;
  player.hidden = true;
  return true;
}

export function isPlayerInVision(player, guards, hideSpots = [], cameras = []) {
  if (player.hidden && isInsideHidingSpot(player, hideSpots)) return false;
  const guardList = Array.isArray(guards) ? guards : [guards];
  return guardList.some((guard) => playerIsInVisionCone(player, guard))
    || cameras.some((camera) => playerInCameraVision(player, camera));
}

export function updateDetectionMeter(
  current,
  player,
  guards,
  hideSpots,
  deltaTime,
  cameras = [],
  restrictedZones = [],
  restrictedZoneFillRate = RESTRICTED_ZONE_FILL_RATE,
) {
  const safelyHidden = player.hidden && isInsideHidingSpot(player, hideSpots);
  const playerCenter = getPlayerCenter(player);
  const inRestrictedZone = !safelyHidden
    && restrictedZones.some((zone) => overlaps(playerCenter, zone));
  const rate = inRestrictedZone
    ? restrictedZoneFillRate
    : isPlayerInVision(player, guards, hideSpots, cameras)
      ? DETECTION_FILL_RATE
      : -DETECTION_DRAIN_RATE;
  return Math.max(0, Math.min(100, current + rate * Math.max(0, deltaTime)));
}

export function drawVisionCone(context, guard) {
  const originX = guard.x + guard.width / 2;
  const originY = guard.y + guard.height * 0.36;
  const heading = guard.direction > 0 ? 0 : Math.PI;
  const halfAngle = (guard.visionAngle * Math.PI) / 360;

  context.save();
  context.beginPath();
  context.moveTo(originX, originY);
  context.arc(
    originX,
    originY,
    guard.visionRange,
    heading - halfAngle,
    heading + halfAngle,
  );
  context.closePath();
  context.fillStyle = "rgba(227, 80, 63, 0.14)";
  context.fill();
  context.strokeStyle = "rgba(240, 104, 82, 0.42)";
  context.lineWidth = 1;
  context.stroke();
  context.restore();
}

function drawFlashlightShape(context, guard) {
  const originX = guard.x + guard.width / 2;
  const originY = guard.y + guard.height * 0.36;
  const heading = guard.direction > 0 ? 0 : Math.PI;
  const halfAngle = (guard.visionAngle * Math.PI) / 360;
  context.beginPath();
  context.moveTo(originX, originY);
  context.arc(
    originX,
    originY,
    guard.visionRange,
    heading - halfAngle,
    heading + halfAngle,
  );
  context.closePath();
}

export function drawNightOverlay(context, guards) {
  const { width, height } = context.canvas;
  if (!nightOverlayCanvas || nightOverlayCanvas.width !== width || nightOverlayCanvas.height !== height) {
    nightOverlayCanvas = context.canvas.ownerDocument.createElement("canvas");
    nightOverlayCanvas.width = width;
    nightOverlayCanvas.height = height;
    nightOverlayContext = nightOverlayCanvas.getContext("2d");
    if (!nightOverlayContext) {
      throw new Error("Unable to create the night-vision overlay canvas.");
    }
  }

  nightOverlayContext.clearRect(0, 0, width, height);
  nightOverlayContext.fillStyle = "rgba(4, 8, 18, 0.72)";
  nightOverlayContext.fillRect(0, 0, width, height);
  nightOverlayContext.globalCompositeOperation = "destination-out";
  for (const guard of guards) {
    const originX = guard.x + guard.width / 2;
    const originY = guard.y + guard.height * 0.36;
    const gradient = nightOverlayContext.createRadialGradient(
      originX,
      originY,
      0,
      originX,
      originY,
      guard.visionRange,
    );
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    gradient.addColorStop(0.78, "rgba(255, 255, 255, 0.82)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    nightOverlayContext.fillStyle = gradient;
    drawFlashlightShape(nightOverlayContext, guard);
    nightOverlayContext.fill();
  }
  nightOverlayContext.globalCompositeOperation = "source-over";
  context.drawImage(nightOverlayCanvas, 0, 0);

  for (const guard of guards) {
    const originX = guard.x + guard.width / 2;
    const originY = guard.y + guard.height * 0.36;
    const gradient = context.createRadialGradient(
      originX,
      originY,
      0,
      originX,
      originY,
      guard.visionRange,
    );
    gradient.addColorStop(0, "rgba(255, 225, 160, 0.12)");
    gradient.addColorStop(1, "rgba(255, 225, 160, 0)");
    context.fillStyle = gradient;
    drawFlashlightShape(context, guard);
    context.fill();
    context.strokeStyle = "rgba(255, 224, 153, 0.38)";
    context.lineWidth = 1;
    context.stroke();
  }
}
