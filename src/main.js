import { MAP, NOTES, FURNITURE, isSolid } from "./world.js";
import { createPlayer, updatePlayer, distanceTo } from "./player.js";
import { MatrixRenderer } from "./renderer.js";
import { NoteReader } from "./interaction.js";

const canvas = document.getElementById("world");
const player = createPlayer();
let renderer;
try { renderer = new MatrixRenderer(canvas, MAP); } catch (error) {
  document.body.textContent = "Не удалось запустить 3D: " + error.message;
  throw error;
}
const reader = new NoteReader();
const pressed = new Set();

let mouseDelta = 0;
let nearbyNote = null;
let previousTime = performance.now();

const movementKeys = new Set([
  "KeyW", "KeyA", "KeyS", "KeyD",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"
]);

window.addEventListener("resize", () => renderer.resize());

window.addEventListener("keydown", (event) => {
  if (movementKeys.has(event.code)) event.preventDefault();

  if (reader.isOpen) {
    if (event.code === "Escape") {
      reader.close();
      return;
    }
    if (event.code === "Enter" || event.code === "Space") {
      if (!reader.complete) reader.revealAll();
      else reader.close();
      return;
    }
    return;
  }

  if (event.code === "KeyE" && nearbyNote) {
    pressed.clear();
    reader.open(nearbyNote);
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    return;
  }

  pressed.add(event.code);
});

window.addEventListener("keyup", (event) => pressed.delete(event.code));
window.addEventListener("blur", () => pressed.clear());

canvas.addEventListener("click", () => {
  if (!reader.isOpen && document.pointerLockElement !== canvas) {
    canvas.requestPointerLock?.();
  }
});

document.addEventListener("mousemove", (event) => {
  if (document.pointerLockElement === canvas && !reader.isOpen) {
    mouseDelta += event.movementX;
  }
});

function getInput() {
  const forward = Number(pressed.has("KeyW") || pressed.has("ArrowUp")) -
    Number(pressed.has("KeyS") || pressed.has("ArrowDown"));
  const strafe = Number(pressed.has("KeyD")) - Number(pressed.has("KeyA"));
  const turn = Number(pressed.has("ArrowRight")) - Number(pressed.has("ArrowLeft"));
  return { forward, strafe, turn, mouseDelta };
}

function findNearbyNote() {
  let nearest = null;
  let nearestDistance = 1.05;
  for (const note of NOTES) {
    const distance = distanceTo(player, note);
    if (distance < nearestDistance) {
      nearest = note;
      nearestDistance = distance;
    }
  }
  return nearest;
}

function frame(now) {
  const deltaTime = Math.min((now - previousTime) / 1000, 0.05);
  previousTime = now;

  if (!reader.isOpen) {
    updatePlayer(player, getInput(), deltaTime, isSolid);
    nearbyNote = findNearbyNote();
    reader.setHint(nearbyNote);
  } else {
    nearbyNote = null;
  }

  mouseDelta = 0;
  renderer.render(player, NOTES, FURNITURE, now / 1000, nearbyNote);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
