const DEFAULT_WIDTH = 25;

function getWaypoints(config, width) {
  if (config.waypoints) {
    if (config.waypoints.length < 2) {
      throw new Error("A guard patrol needs at least two waypoints.");
    }

    return config.waypoints.map((waypoint) => {
      if (!Number.isFinite(waypoint.x) || !Number.isFinite(waypoint.y)) {
        throw new Error("Guard waypoints must have finite x and y coordinates.");
      }
      return { x: waypoint.x, y: waypoint.y };
    });
  }

  if (!Number.isFinite(config.minX) || !Number.isFinite(config.maxX)
    || !Number.isFinite(config.y) || config.maxX - width <= config.minX) {
    throw new Error("Configure a guard with waypoints or valid minX, maxX, and y values.");
  }

  return [
    { x: config.minX, y: config.y },
    { x: config.maxX - width, y: config.y },
  ];
}

export function createGuard(config) {
  const width = config.width ?? DEFAULT_WIDTH;
  const waypoints = getWaypoints(config, width);
  const speed = config.speed ?? 60;
  const pauseDuration = config.pauseDuration ?? 0.6;
  const pattern = config.pattern ?? "pingPong";
  const pauseAtWaypoints = config.pauseAtWaypoints ?? false;
  const visionRange = config.visionRange ?? 230;
  const visionAngle = config.visionAngle ?? 80;

  if (!Number.isFinite(speed) || speed <= 0) {
    throw new Error("Guard patrol speed must be a positive number.");
  }
  if (!Number.isFinite(pauseDuration) || pauseDuration < 0) {
    throw new Error("Guard pause duration must be zero or a positive number.");
  }
  if (pattern !== "pingPong" && pattern !== "loop") {
    throw new Error(`Unknown guard patrol pattern: ${pattern}`);
  }
  if (!Number.isFinite(visionRange) || visionRange <= 0
    || !Number.isFinite(visionAngle) || visionAngle <= 0 || visionAngle > 360) {
    throw new Error("Guard vision range and angle must be positive values (angle at most 360).");
  }

  const startX = config.startX ?? waypoints[0].x;
  const startY = config.startY ?? config.y ?? waypoints[0].y;
  const targetIndex = config.startWaypointIndex ?? 1;
  if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= waypoints.length) {
    throw new Error("Guard startWaypointIndex must refer to an existing waypoint.");
  }

  const target = waypoints[targetIndex];
  return {
    x: startX,
    y: startY,
    width,
    height: config.height ?? 38,
    waypoints,
    targetIndex,
    routeDirection: 1,
    pattern,
    speed,
    pauseDuration,
    pauseAtWaypoints,
    visionRange,
    visionAngle,
    pauseTimer: 0,
    direction: Math.sign(target.x - startX) || 1,
    walking: false,
    walkTime: 0,
    idleTime: 0,
  };
}

function advanceWaypoint(guard) {
  if (guard.pattern === "loop") {
    guard.targetIndex = (guard.targetIndex + 1) % guard.waypoints.length;
  } else {
    const nextIndex = guard.targetIndex + guard.routeDirection;
    if (nextIndex < 0 || nextIndex >= guard.waypoints.length) {
      guard.routeDirection *= -1;
    }
    guard.targetIndex += guard.routeDirection;
  }

  const nextTarget = guard.waypoints[guard.targetIndex];
  const horizontalDirection = Math.sign(nextTarget.x - guard.x);
  if (horizontalDirection !== 0) guard.direction = horizontalDirection;
}

export function updateGuard(guard, deltaTime) {
  if (deltaTime <= 0) return;

  if (guard.pauseTimer > 0) {
    guard.pauseTimer = Math.max(0, guard.pauseTimer - deltaTime);
    guard.walking = false;
    guard.walkTime = 0;
    guard.idleTime += deltaTime;
    return;
  }

  const target = guard.waypoints[guard.targetIndex];
  const dx = target.x - guard.x;
  const dy = target.y - guard.y;
  const distance = Math.hypot(dx, dy);
  const step = guard.speed * deltaTime;

  if (distance <= step) {
    guard.x = target.x;
    guard.y = target.y;
    guard.walking = false;
    guard.walkTime = 0;
    guard.idleTime = 0;
    const reachedEndpoint = guard.targetIndex === 0
      || guard.targetIndex === guard.waypoints.length - 1;
    advanceWaypoint(guard);
    guard.pauseTimer = guard.pauseAtWaypoints || (guard.pattern === "pingPong" && reachedEndpoint)
      ? guard.pauseDuration
      : 0;
    return;
  }

  guard.x += (dx / distance) * step;
  guard.y += (dy / distance) * step;
  if (dx !== 0) guard.direction = Math.sign(dx);
  guard.walking = true;
  guard.walkTime += deltaTime * 10;
  guard.idleTime = 0;
}

export function drawGuard(context, guard) {
  const frame = Math.floor(guard.walkTime / Math.PI) % 2;
  const stride = guard.walking ? (frame === 0 ? 2 : -2) : 0;
  const idleBob = Math.floor((Math.sin(guard.idleTime * 3) + 1) / 2);
  const x = Math.round(guard.x);
  const y = Math.round(guard.y + (guard.walking ? frame : idleBob));

  context.fillStyle = "#111820";
  context.fillRect(x + 2, y + 35, 22, 3);
  context.fillStyle = "#25252b";
  context.fillRect(x + 6 + stride, y + 28, 6, 7);
  context.fillRect(x + 14 - stride, y + 28, 6, 7);
  context.fillStyle = "#11161c";
  context.fillRect(x + 5 + stride, y + 33, 8, 4);
  context.fillRect(x + 13 - stride, y + 33, 8, 4);

  context.fillStyle = "#c29b78";
  context.fillRect(x + 2, y + 16 - stride, 5, 11);
  context.fillRect(x + 18, y + 16 + stride, 5, 11);
  context.fillStyle = "#743b3b";
  context.fillRect(x + 3, y + 13, 20, 17);
  context.fillStyle = "#343239";
  context.fillRect(x + 5, y + 11, 16, 5);
  context.fillStyle = "#a8895d";
  context.fillRect(x + 6, y + 23, 14, 3);
  context.fillStyle = "#202a32";
  context.fillRect(x + 8, y + 26, 3, 3);
  context.fillRect(x + 16, y + 26, 3, 3);

  context.fillStyle = "#d0ad82";
  context.fillRect(x + 6, y + 2, 14, 13);
  context.fillStyle = "#343239";
  context.fillRect(x + 4, y, 18, 6);
  context.fillRect(x + (guard.direction > 0 ? 4 : 17), y + 4, 4, 5);
  context.fillStyle = "#202a32";
  context.fillRect(x + (guard.direction > 0 ? 16 : 7), y + 7, 2, 2);
}
