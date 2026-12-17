# Train Sneak

Train Sneak is a small, beginner-friendly 2D stealth game made with HTML, CSS, JavaScript, and the HTML5 Canvas. Sneak through train compartments, hide in marked cover, avoid guards and cameras, and reach the exit.

## Playable levels

All six compartments are playable and introduce increasingly difficult stealth challenges:

- Main menu, level selection, and responsive Canvas layout
- Keyboard movement and collision with carriage furniture
- Marked hiding locations
- Configurable guard patrols with visible vision cones
- Level 2 moving luggage carts, narrow passages, and timing-based crossings
- Level 3 with three guards using different patrol patterns, speeds, and vision zones
- Multiple hiding locations for breaking line of sight
- Level 4 with rotating cameras, fast-filling restricted zones, and timed safe windows
- Level 5 with a dark flashlight-lit train, faster guards, extra carts, and an optional 90-second challenge
- Level 6 combines patrols, cameras, carts, restricted routes, and a final escape screen
- Main menu with Play, Level Select, and Controls; locked levels unlock after a successful escape
- Local progress and per-level best scores saved in `localStorage`
- HUD with level, score, timer, detection meter, player status, pause, and restart controls
- Timer counts up by default and counts down when a level defines a time limit
- Win score rewards time and stealth: faster escapes and lower detection earn more points
- ESC or the Pause button to pause and resume, plus clickable restart and retry controls
- Win and lose screens with score and time; Next advances to the following available level
- Menu-to-level-select state flow and a visible game-state label
- `requestAnimationFrame` game loop with delta-time updates
- On-screen keyboard input readout for movement, Space, and Esc keys

Sound effects are planned for a later phase.

## Run locally

You can open `index.html` directly in a modern browser. If the browser blocks JavaScript modules when opening a local file, open the project folder in VS Code and use the **Live Server** extension: right-click `index.html` and choose **Open with Live Server**. No packages or build step are needed.

## Controls

- **A / Left Arrow** — move left
- **D / Right Arrow** — move right
- **W / Up Arrow** — move up; press **W** while overlapping the exit door to complete the level
- **S** — hide or leave cover when inside a marked `HIDE` area
- **Space** — interact with a nearby door or luggage cart
- **Esc** — pause or resume
- **B** — toggle collision-box debug mode

Move into a yellow marked hiding area and press **S** to become hidden. The guard cannot detect you while you are hidden in that area. Stay out of the guard's red field of view, then stand at the green exit and press **W** to clear the compartment. Nearby interactable objects show a prompt.

## Project files

- `index.html` — page structure, HUD, buttons, and Canvas
- `css/style.css` — responsive layout and visual styling
- `js/main.js` — browser entry point for the game
- `src/main.js` — game loop and overall state (menu, playing, paused, win, lose)
- `src/input.js` — keyboard input
- `src/player.js` — player movement and drawing
- `src/guard.js` — configurable waypoint patrol, vision settings, end pauses, animation, and drawing
- `src/collision.js` — rectangle collision and movement blocking
- `src/stealth.js` — hiding and guard vision-cone detection
- `src/camera.js` — rotating camera patrols, vision checks, and safe-window indicators
- `src/levels.js` — data-driven level definitions (layout, hiding spots, guards, cameras, restricted zones, exit, and rules)
- `src/level.js` — train-compartment rendering
- `src/obstacles.js` — moving luggage-cart updates, collision behavior, and drawing
- `src/storage.js` — unlocked-level progress and best-score persistence
- `src/ui.js` — HUD and button updates

## Technologies

HTML5, CSS3, JavaScript modules, and the Canvas 2D API. There are no external libraries or image assets.

## Guard patrols

Guard configs in `src/levels.js` use `waypoints`, `speed`, `pauseDuration`, `pattern`, `visionRange`, and `visionAngle`. The `pingPong` pattern turns around at the route ends and pauses there; `loop` follows the waypoint list and wraps to the beginning. Set `pauseAtWaypoints: true` to pause at intermediate points too.
