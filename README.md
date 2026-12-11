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
- A dedicated observation chamber with the full-size 3D woman at its centre; she is a world character, not a floating note
- The approved reference-derived mesh is used directly by the game renderer, with a fixed front-facing orientation toward the chamber entrance
- Three records in the reception, archive and server room form the first exploration loop; bring them back to her to unlock the final conversation
- The character's Matrix code becomes clearer as the three records are recovered
- No HUD, health bar or ammo counter

## Direction

A quiet first-person mystery about a woman who remembers previous visits to the same digital node. Explore the connected rooms, recover three records, return to the observation chamber and discover who left the route for you. No combat or conventional HUD.


## Human echo mesh

The static woman mesh is fitted to the supplied front, profile and rear reference views. Its torso is a smooth loft measured in reference pixels; the arms, hands, legs, feet, neck and head are joined into one connected surface. The black-white extraction is saved as character-lab/reference-mask.png. To regenerate the mesh after editing tools/generate_echo.py, install numpy, scipy, scikit-image and Pillow, then run: 

python tools/generate_echo.py

## Character lab

A standalone anatomy viewer lives in the character-lab folder. It shows the reference beside front, profile and rear orthographic views of the current mesh. Drag within each view to rotate it; use the wheel to zoom. The lab is separate from the playable game interface.

Public browser route: https://oprimeroman-art.github.io/matrix-rain-fps-demo/character-lab/
