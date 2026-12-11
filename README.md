# DEAD NODE — Джек и Ада

A short first-person Matrix-style adventure for 1-Bit Jam 16.

Jack is a 34-year-old programmer. He wakes in a black-and-green world of rooms, terminals and impossible rules. Ada — his closest friend since childhood — is waiting somewhere inside it.

## Play

Serve this folder over HTTP and open it in a WebGL-capable browser. No build step or external library is required.

    python -m http.server 8000

## Controls

- WASD — move
- Mouse — look around (click the game to capture the mouse)
- E — interact
- G — glitch a wall after Ada teaches you
- Arrow keys — play Snake / Tetris
- G in Tetris — break the field boundary
- 4 — enter the deceptive terminal command
- Enter — reveal / close a note or finish a mini-game
- Esc — close an overlay

## The short route

1. Read Jack's profile.
2. Play Snake. The system cheats and opens the way to Ada.
3. Meet Ada. She teaches Jack to stop obeying the rules.
4. Break Tetris with G, then create a door in a wall that had no door.
5. Find Ada's old letter in the archive.
6. Enter 4 at the server terminal. The route behind changes and a new passage appears.
7. Find the last medical record: Jack is in a coma, and this place is his limbo.
8. Return to Ada. The only real choice is to go back to life or stay with her.

## Technical notes

- Browser-based WebGL, no third-party runtime.
- Matrix rain is used for room surfaces, furniture, terminals and the character.
- Ada uses the reference-derived T-pose mesh in character-lab/tpose-mesh.js.
- Doors are actual map geometry changes; player collision and renderer geometry update together.
- Snake and Tetris are playable canvas mini-games. Both demonstrate the system breaking its own rules.
- The final choice has two endings: waking up, or staying with Ada.
- The standalone character workshop remains available at /character-lab/.
