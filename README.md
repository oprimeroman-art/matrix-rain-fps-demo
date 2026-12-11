# DEAD NODE — Matrix Rain FPS

A tiny browser-based first-person exploration prototype for 1-Bit Jam 16.

The world is built from black space and moving green code. There is no HUD, health bar, ammo counter, or conventional interface. The first milestone is about walking through a real space and discovering a fragment of a message.

## Run

Open index.html in a modern browser. No build step, package installation, or external library is required.

For local testing, run:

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
- Collision against walls
- Animated Matrix-code wall texture
- Perspective floor and ceiling with code texture and grid traces
- One discoverable message fragment
- Minimal presentation: no HUD

## Next

- Refine room geometry and surface readability
- Add more fragments and a small environmental story
- Add a simple enemy silhouette only after the space feels right
- Consider shooting after movement and interaction are solid
