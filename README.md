# Train Sneak

Train Sneak is a small, beginner-friendly 2D stealth game made with HTML, CSS, JavaScript, and the HTML5 Canvas. Sneak through a train carriage, use marked cover to hide, avoid a patrolling guard, and reach the exit.

## Phase 1

This first phase contains one playable compartment and the foundations for future levels:

- Main menu and responsive Canvas layout
- Keyboard movement and collision with carriage furniture
- Three marked hiding locations
- One patrolling guard with a visible, configurable vision cone
- HUD with level, score, timer, detection meter, player status, pause, and restart controls
- Timer counts up by default and counts down when a level defines a time limit
- Win score rewards time and stealth: faster escapes and lower detection earn more points
- ESC or the Pause button to pause and resume, plus clickable restart and retry controls
- Win and lose screens with score and time; Next opens level selection (only Level 1 is playable in this phase)
- Menu-to-level-select state flow and a visible game-state label
- `requestAnimationFrame` game loop with delta-time updates
- On-screen keyboard input readout for movement, Space, and Esc keys

The other five levels, cameras, moving obstacles, sound, and saved level progression are intentionally not part of Phase 1.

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
- `src/levels.js` — data-driven level definitions (layout, hiding spots, guards, exit, and rules)
- `src/level.js` — train-compartment rendering
- `src/ui.js` — HUD and button updates

## Technologies

HTML5, CSS3, JavaScript modules, and the Canvas 2D API. There are no external libraries or image assets.

## Guard patrols

The guard in `src/levels.js` uses `waypoints`, `speed`, `pauseDuration`, and a `pattern`. The `pingPong` pattern turns around at the route ends and pauses there; `loop` follows the waypoint list and wraps to the beginning. Set `pauseAtWaypoints: true` to pause at intermediate points too.
