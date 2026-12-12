# DEAD NODE — Джек и Ада

STORY 6 / polish 1. First-person adventure in a black-and-green world.

Play: https://oprimeroman-art.github.io/matrix-rain-fps-demo/

Starts directly in the world. Click the world to capture the mouse.
WASD moves; mouse looks; arrows move/turn without mouse capture.
E interacts. Enter reveals/closes text; Esc closes it. Snake uses arrows;
Tetris uses arrows, Space and G. The terminal accepts 4.

## Implementation

Native WebGL and Web Audio. No runtime dependencies or build step. Serve the
repository as static files; keep relative paths. `package.json` is only for the
offline test runner (`npm test`, Node 18+); it is not required for the game.

13 authored locations, 12 changing passages. A single metric coordinate system:
1 unit = 1 metre, eye height 1.68m. Interaction rays check walls and the actual
height of furniture. Ada's approved mesh is unchanged; breathing and restrained
head tracking happen in the vertex shader. Her placement checks body clearance.
World changes are masked by a brief blackout; narrative overlays pause movement.

## Authored music and voice

`media.json` accepts `music` (relative file URL, looped), `musicVolume` (0..1),
and `voices` (dialogue ID → relative recording URL). Null/empty values are valid:
no placeholder song or synthetic voices are used. Existing technical ambience
is synthesised locally. For example, an `ada-first-dialogue` recording plays
with the first Ada text, and stops when the text closes. Audio begins after
user input, ducks room ambience during reading, and suspends in a hidden tab.

## Regression

`npm test` walks the real collision geometry through all 13 rooms, opens story
interactions in sequence, operates the minigames and checks both final doors.
It also compares all dialogue data with the STORY 6 fixture. DOM/WebGL stand-ins
make that test portable; real rendering/audio still require a browser check.
