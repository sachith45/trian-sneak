import { overlaps } from "./collision.js";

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

export function measureDetection(player, guard, hideSpots = []) {
  if (player.hidden && isInsideHidingSpot(player, hideSpots)) return 0;

  const playerX = player.x + player.width / 2;
  const playerY = player.y + player.height / 2;
  const guardX = guard.x + guard.width / 2;
  const guardY = guard.y + guard.height / 2;
  const horizontalDistance = (playerX - guardX) * guard.direction;
  const verticalDistance = Math.abs(playerY - guardY);

  if (horizontalDistance < 0 || horizontalDistance > 230 || verticalDistance > 82) return 0;

  const proximity = 1 - horizontalDistance / 260;
  const laneFactor = 1 - verticalDistance / 105;
  return Math.min(100, Math.round(proximity * laneFactor * 100));
}
