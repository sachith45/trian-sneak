export const LEVELS = [
  {
    id: 1,
    name: "Basic Train Sneak",
    displayName: "First Class",
    description: "Avoid one patrolling guard, use marked hiding spots, and reach the exit.",
    layout: {
      playBounds: { x: 28, y: 118, width: 904, height: 384, solid: true },
      interactables: [
        { id: "luggage", x: 374, y: 388, width: 92, height: 67, range: 88, solid: false },
        { id: "exit", x: 876, y: 260, width: 66, height: 136, range: 96, solid: false },
      ],
      obstacles: [
        { x: 188, y: 179, width: 148, height: 66, type: "seat", solid: true },
        { x: 374, y: 388, width: 92, height: 67, type: "luggage", solid: true },
        { x: 698, y: 175, width: 116, height: 69, type: "seat", solid: true },
      ],
    },
    hidingSpots: [
      { x: 178, y: 247, width: 168, height: 90, type: "seat", solid: false },
      { x: 368, y: 290, width: 104, height: 92, type: "luggage", solid: false },
      { x: 688, y: 246, width: 136, height: 90, type: "seat", solid: false },
    ],
    guards: [
      {
        startX: 405,
        startY: 300,
        speed: 74,
        pauseDuration: 0.8,
        pattern: "pingPong",
        visionRange: 245,
        visionAngle: 75,
        waypoints: [{ x: 350, y: 300 }, { x: 635, y: 300 }],
      },
    ],
    exit: { x: 890, y: 277, width: 42, height: 104, solid: false, open: false },
    rules: {
      timeLimit: null,
      detectionLimit: 100,
    },
  },
];
