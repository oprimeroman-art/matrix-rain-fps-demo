# DEAD NODE — Matrix Rain Exploration

A browser-based first-person exploration prototype for 1-Bit Jam 16.

The world is built from black space and moving green code. The current focus is exploration, environmental geometry and discovered fragments — not combat.

## Run

Serve the folder over HTTP and open it in a WebGL-capable browser. No build step, package installation, or external library is required.

For local testing:

    python -m http.server 8000

Then open http://localhost:8000.

## Controls

- W / S — move forward / backward
- A / D — strafe
- Mouse — look left/right and up/down (click the game once to capture the mouse)
- Arrow keys — turn
- E — interact with a nearby terminal, archive, server node or data fragment
- Enter — finish the text reveal; press again to close
- Esc — close the fragment

## Current build

- Depth-tested first-person WebGL world with metric room and furniture geometry
- Black-and-green Matrix rain on walls, floor and ceiling
- Higher-density rendering, scaled to the display up to 1920×1080
- Human-scale desks, chairs, monitors, archive cabinets and server racks
- Furniture blocks movement and is rendered in perspective
- Interactive reception terminal, archive cabinet, server node and a discoverable message fragment
- First contact is one continuous, static 3D feminine human mesh with an hourglass silhouette, a narrower waist, distinct chest/front and pelvis/back contours, a readable face profile, slender limbs and joined hands/feet; animated Matrix glyphs flow across the dark translucent surface, with a brighter green rim and subtle front-face/rear-spine code accents
- No HUD, health bar or ammo counter

## Direction

A detective-like exploration game about noticing the structure behind the world. The player does not necessarily escape the Matrix — they discover that seeing it differently does not mean leaving it.
