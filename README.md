# DEAD NODE — Джек и Ада

STORY 6 + OLD INTERNET branch. First-person mystery in a black-and-green world.

Play: https://oprimeroman-art.github.io/matrix-rain-fps-demo/

Starts directly in the world. Click the world to capture the mouse.
WASD moves; mouse looks; arrows move/turn without mouse capture.
E interacts. Enter reveals/closes text; Esc closes it. Snake uses arrows;
Tetris uses arrows, Space and G. The existing Snake and Tetris stations are explicitly presented as a Java Applet and Flash Player 6 browser games; their mechanics are unchanged. The terminal accepts 4.


## Main menu and audio

The game opens on a title screen. Start enters the world; Esc opens the pause menu.
The options screen has independent MUSIC, ENVIRONMENT and ADA VOICE sliders.
Levels are saved in localStorage and restored on the next visit. The background
track loops; Ada's eleven main dialogue recordings are selected by stable
dialogue ID in media.json. Her two occasional repeat lines remain text-only.
The environment channel controls the existing spatial ambience, footsteps and
interaction sounds. Music is ducked while Ada speaks.

## The world

13 rooms form the original Jack/Ada story route: the apartment, the archive,
the childhood yard, the Sunday phone, Ada's kitchen, the server room, the
rain corridor, the doorless chamber, the hospital and the final choice.

After the Tetris/Ada scene, an optional Old Internet branch appears at the
edge of the void yard. It adds four rooms:

1. DIAL-UP / 56K — a CRT workstation, telephone line and Hayes AT commands.
2. LOCAL NETWORK — a hub, patch panel and a rotatable cable-routing puzzle.
3. ROUTING TABLE / BBS — TCP/IP subnet setup and a silent IRC archive.
4. PERSONAL HOMEPAGE — an old table-based site, visitor counter, dead links
   and a guestbook.

The branch is not required to finish the main story. Its final BACK link
returns to the yard. Five additional Jack memories are silent. The historical
IRC and guestbook records are text only. Ada remains the only voiced character.

## Visual rules

Only black and green. No red/blue/amber accents and no colour-coded props.
All computer workstations use a deep CRT/ЭЛТ silhouette with a bowed
phosphor face, thick bezel and rear shell. The hospital's medical display
keeps its separate flat-screen form. Old towers have floppy/CD drive bays,
external modems, hubs, routers and patch panels are built from the same
two-colour geometry. CRT phosphor/scanline rendering and web signage are
generated in WebGL from geometry and a green-on-black label atlas.

## Implementation

Native WebGL and Web Audio. No runtime dependencies or build step. Serve the
repository as static files; keep relative paths. package.json is only for the
offline test runner (npm test, Node 18+); it is not required for the game.

17 authored locations, 13 main-story rooms and four optional Internet rooms,
plus their connecting passages and the separate March-room door. One metric
coordinate system: 1 unit = 1 metre, eye height 1.68m. Interaction rays check
walls and the actual height of furniture. Ada's approved mesh is unchanged;
breathing and restrained head tracking happen in the vertex shader. Her
placement checks body clearance. World changes are masked by a brief blackout;
narrative overlays pause movement.

## Authored music and voice

media.json accepts music (relative file URL, looped), musicVolume (0..1),
and voices (dialogue ID → relative recording URL). Null/empty values are valid:
no placeholder song or synthetic voices are used. Only Ada's dialogue receives
voice recordings; Jack's thoughts and the optional Old Internet memories stay
silent. Technical effects and ambience are local CC0 audio samples; see
assets/audio/SOURCES.json and AUDIO_CREDITS.md. Audio begins after user
input, ducks room ambience during reading, and suspends in a hidden tab.

## Regression

node tests/run.mjs checks the menu and mixer, walks the real collision geometry through all 17 rooms, opens the
optional Internet branch, operates the modem/LAN/IP/BBS/homepage interactions,
returns to the yard, then completes the original story and checks both final
doors. It also verifies every implemented narrative block against the supplied corrected Russian text and checks the eleven Ada voice IDs.
DOM/WebGL stand-ins make that test portable; real rendering/audio still require
a browser check.

Workstations are assembled explicitly: the desk primitive adds no equipment.
The nine workstation definitions each own one keyboard and one or two supported
CRT monitors. The ten CRT displays are checked for support, separation and
desk clearance by tests/workstations.mjs.

## Authored level plan

src/layout.js owns every assembly, its position and front direction. Geometry
and collision footprints are transformed together. docs/level-plan.html shows
all 17 rooms; docs/floor-plan.svg contains the complete printable plan.
Rebuild with node tools/draw-plan.mjs && python tools/draw-plan.py.

The apartment still has one telephone and a physically separate, undecorated
March room. The March passage opens after the Sunday memory; the February
memory returns to the same telephone. Ada's approved main dialogue and the
two original endings are unchanged.

## Staging and natural sound pass

docs/STAGING.md records the scene sequencing aligned with Alice's working
log. docs/OLD-INTERNET.md records the optional side chapter. Final door names
are rendered on the physical lintels and repeated in the E hint. The sound mix
uses recorded phone, receiver, keyboard, cup, computer and fridge sounds,
quiet door/cloth foley and surface footsteps. Reading and Ada have no generic
UI cue. A short digital glitch is reserved for the arcade.
