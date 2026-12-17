# Train Sneak

Train Sneak is a browser-based, 2D pixel-art stealth game built with HTML5 Canvas, CSS, and plain JavaScript. Sneak through six train compartments, avoid patrols and security systems, hide in marked cover, and reach the final escape.

## Features

- Six playable levels with progressively more complex patrols and layouts
- Responsive 960 × 540 Canvas game view
- Keyboard movement, furniture collisions, and designated hiding spots
- Guards with configurable waypoint patrols, vision cones, and detection meter
- Moving luggage carts, rotating security cameras, and restricted zones
- Dark night-train level with flashlight vision and an optional countdown challenge
- HUD for level, score, timer, detection, and player status
- Main menu, controls screen, level select, pause/resume, restart, retry, and results
- Final escape screen after completing Level 6
- Time and stealth scoring; unlocked levels and best scores saved in `localStorage`
- Generated Web Audio effects for footsteps, hiding, alerts, getting caught, and wins
- Sound toggle, level-intro banners, detection screen shake, and screen fades
- Collision-box debug view for development

## Screenshots

> Screenshot placeholder: add captures of the main menu, a stealth encounter, and the final level here.

## Technologies

- HTML5 and the Canvas 2D API
- CSS3
- Modern JavaScript modules (ES modules)
- Web Audio API
- Browser `localStorage`

No frameworks, third-party packages, image assets, or build step are required.

## Run locally

### VS Code Live Server

1. Open this folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html` and select **Open with Live Server**.

### Python local server

From the project folder, run:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/> in a modern browser. Press `Ctrl+C` in the terminal to stop the server.

You can also try opening `index.html` directly. Some browsers restrict JavaScript modules from `file://` URLs, so use a local server if the game does not load.

## Controls

| Key / button | Action |
| --- | --- |
| **A** / **Left Arrow** | Move left |
| **D** / **Right Arrow** | Move right |
| **W** / **Up Arrow** | Move up; press **W** while overlapping the exit to leave |
| **S** | Hide or leave cover while inside a marked hiding spot |
| **Space** | Interact with a nearby door or object |
| **Esc** | Pause or resume |
| **B** | Toggle collision-box debug view |
| **Sound: On/Off** button | Mute or unmute generated sound effects |

Stay outside guard and camera vision, and avoid restricted zones. Hiding only protects you while you are inside a marked hiding spot. Nearby interactable objects display a prompt.

## Project structure

```text
train-sneak/
├── index.html          # Page structure, HUD, controls, and Canvas
├── css/
│   └── style.css       # Responsive layout and page styling
├── js/
│   └── main.js         # Browser entry point; loads the game module
├── src/
│   ├── audio.js        # Generated sound effects and mute state
│   ├── camera.js       # Rotating cameras and safe-window visuals
│   ├── collision.js    # Collision helpers and debug rendering
│   ├── guard.js        # Guard movement, patrols, vision, and drawing
│   ├── input.js        # Keyboard input state
│   ├── level.js        # Compartment, furniture, hiding spots, and exit rendering
│   ├── levels.js       # Data-driven configurations for all six levels
│   ├── main.js         # Game loop, states, level flow, and rendering
│   ├── obstacles.js    # Moving luggage carts and their collisions
│   ├── player.js       # Player movement and drawing
│   ├── stealth.js      # Hiding, detection, and night lighting
│   ├── storage.js      # Unlocked levels and best-score persistence
│   └── ui.js           # HUD and menu/button state
└── .gitignore          # Ignores local editor, OS, and generated files
```

## Progress and saved data

Completing a level unlocks the next one and records the best score for that level in browser `localStorage`. Progress is stored per browser and is not uploaded. Clearing site data or using a different browser resets progress.

## Development notes

- The game uses `requestAnimationFrame` and delta-time updates.
- Level-specific layouts, guards, cameras, hiding spots, obstacles, and rules are configured in `src/levels.js`.
- Press **B** during a level to inspect collision boxes.
- The Level 5 countdown is optional and can be enabled from Level Select.
- Sound is generated locally with the Web Audio API; no audio files are downloaded.
