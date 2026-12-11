# DEAD NODE — Matrix Rain Exploration

A browser-based first-person exploration prototype for 1-Bit Jam 16.

The world is built from black space and moving green code. The current focus is exploration, environmental geometry and discovered fragments — not combat.

## Run

Open index.html in a modern browser. No build step, package installation, or external library is required.

For local testing:

    python -m http.server 8000

Then open http://localhost:8000.

## Controls

- W / S — move forward / backward
- A / D — strafe
- Mouse — look around (click the game once to capture the mouse)
- Arrow keys — turn
- E — read a nearby data fragment
- Enter — finish the text reveal; press again to close
- Esc — close the fragment

## Current build

- Raycasted first-person world with connected rooms and corridors
- Black-and-green Matrix rain on walls, floor and ceiling
- Higher-density rendering, scaled to the display up to 1920×1080
- Geometric desks, chairs, monitors, filing cabinets and a server rack
- Furniture blocks movement and is rendered in perspective
- One discoverable message fragment
- No HUD, health bar or ammo counter

## Direction

A detective-like exploration game about noticing the structure behind the world. The player does not necessarily escape the Matrix — they discover that seeing it differently does not mean leaving it.
