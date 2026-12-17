# Train Sneak

Train Sneak is a small, beginner-friendly 2D stealth game made with HTML, CSS, JavaScript, and the HTML5 Canvas. Sneak through a train carriage, use marked cover to hide, avoid a patrolling guard, and reach the exit.

## Phase 1

This first phase contains one playable compartment and the foundations for future levels:

- Main menu and responsive Canvas layout
- Keyboard movement and collision with carriage furniture
- Three marked hiding locations
- One patrolling guard with a visible detection area
- Detection meter, score, and elapsed-time HUD
- Pause, restart, win, and lose states

The other five levels, cameras, moving obstacles, sound, and saved level progression are intentionally not part of Phase 1.

## Run locally

No packages or build step are needed. From the project folder, start a local web server:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000> in a modern browser. Serving the files locally is recommended because the game uses JavaScript modules.

## Controls

- **A / Left Arrow** — move left
- **D / Right Arrow** — move right
- **W / Up Arrow** — move up into another lane
- **S** — hide or leave cover when inside a marked `HIDE` area
- **Esc** — pause or resume

Move into a yellow marked hiding area and press **S** to become hidden. The guard cannot detect you while you are hidden. Stay out of the guard's red field of view and touch the green exit door to clear the compartment.

## Project files

- `index.html` — page structure, HUD, buttons, and Canvas
- `styles.css` — responsive layout and visual styling
- `src/main.js` — game loop and overall state (menu, playing, paused, win, lose)
- `src/input.js` — keyboard input
- `src/player.js` — player movement and drawing
- `src/guard.js` — guard patrol and drawing
- `src/collision.js` — rectangle collision and movement blocking
- `src/stealth.js` — hiding and guard detection calculations
- `src/level.js` — first compartment layout and drawing
- `src/ui.js` — HUD and button updates

## Technologies

HTML5, CSS3, JavaScript modules, and the Canvas 2D API. There are no external libraries or image assets.
