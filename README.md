# DEAD NODE — Джек и Ада

STORY 6 / polish 2. First-person adventure in a black-and-green world.

Play: https://oprimeroman-art.github.io/matrix-rain-fps-demo/

Starts directly in the world. Click the world to capture the mouse.
WASD moves; mouse looks; arrows move/turn without mouse capture.
E interacts. Enter reveals/closes text; Esc closes it. Snake uses arrows;
Tetris uses arrows, Space and G. The terminal accepts 4.

## Implementation

Native WebGL and Web Audio. No runtime dependencies or build step. Serve the
repository as static files; keep relative paths. `package.json` is only for the
offline test runner (`npm test`, Node 18+); it is not required for the game.

13 authored locations, 12 inter-location passages and a separate March-room door. A single metric coordinate system:
1 unit = 1 metre, eye height 1.68m. Interaction rays check walls and the actual
height of furniture. Ada's approved mesh is unchanged; breathing and restrained
head tracking happen in the vertex shader. Her placement checks body clearance.
World changes are masked by a brief blackout; narrative overlays pause movement.

## Authored music and voice

`media.json` accepts `music` (relative file URL, looped), `musicVolume` (0..1),
and `voices` (dialogue ID → relative recording URL). Null/empty values are valid:
no placeholder song or synthetic voices are used. Technical effects and ambience are local CC0 audio samples; see
`assets/audio/SOURCES.json` and `AUDIO_CREDITS.md`. For example, an `ada-first-dialogue` recording plays
with the first Ada text, and stops when the text closes. Audio begins after
user input, ducks room ambience during reading, and suspends in a hidden tab.

## Regression

`npm test` walks the real collision geometry through all 13 rooms, opens story
interactions in sequence, operates the minigames and checks both final doors.
It also compares all dialogue data with the STORY 6 fixture. DOM/WebGL stand-ins
make that test portable; real rendering/audio still require a browser check.

Workstations are assembled explicitly: the desk primitive adds no equipment.
The five workstation definitions each own one keyboard and one/two supported
monitors. `tests/workstations.mjs` guards their counts, clearances and supports.

## Authored level plan

`src/layout.js` owns every assembly, its position and front direction. Geometry
and collision footprints are transformed together. `docs/level-plan.html` shows
all 13 rooms; `docs/floor-plan.svg` contains the complete printable plan. Rebuild
with `node tools/draw-plan.mjs && python tools/draw-plan.py`.

The apartment now has one telephone and a physically separate, undecorated March
room. Its passage opens after the Sunday memory; the February memory returns
to the same telephone. One sentence in Jack's March thought was corrected to
match the empty wall. Ada's dialogue and the story outcomes are unchanged.

## Staging and natural sound pass

`docs/STAGING.md` records the scene sequencing aligned with Alice's working log.
Final door names are rendered on the physical lintels and repeated in the E hint.
The sound mix now uses recorded phone, receiver, keyboard, cup, computer and
fridge sounds, quiet door/cloth foley and surface footsteps. Reading and Ada
have no generic UI cue. A short digital glitch is reserved for the arcade.
