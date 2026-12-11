import { MAP, NOTES, FURNITURE, INTERACTABLES, EYE_HEIGHT, isSolid } from "./world.js";
import { createPlayer, updatePlayer, distanceTo } from "./player.js";
import { MatrixRenderer } from "./renderer.js";
import { NoteReader } from "./interaction.js";

const canvas = document.getElementById("world");
const player = createPlayer();
let renderer;
try {
  renderer = new MatrixRenderer(canvas, MAP);
} catch (error) {
  document.body.textContent = "Не удалось запустить 3D: " + error.message;
  throw error;
}
const reader = new NoteReader();
const pressed = new Set();

let mouseDelta = 0;
let mouseDeltaY = 0;
let nearbyTarget = null;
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

  if (event.code === "KeyE" && nearbyTarget) {
    pressed.clear();
    reader.open(nearbyTarget);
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
    mouseDeltaY += event.movementY;
  }
});

function getInput() {
  const forward = Number(pressed.has("KeyW") || pressed.has("ArrowUp")) -
    Number(pressed.has("KeyS") || pressed.has("ArrowDown"));
  const strafe = Number(pressed.has("KeyD")) - Number(pressed.has("KeyA"));
  const turn = Number(pressed.has("ArrowRight")) - Number(pressed.has("ArrowLeft"));
  return { forward, strafe, turn, mouseDelta, mouseDeltaY };
}

function angleDifference(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

function hasWallLineOfSight(target) {
  const dx = target.x - player.x;
  const dy = target.y - player.y;
  const distance = Math.hypot(dx, dy);
  const steps = Math.ceil(distance / 0.12);
  for (let i = 1; i < steps; i++) {
    const x = player.x + dx * i / steps;
    const y = player.y + dy * i / steps;
    if (MAP[Math.floor(y)]?.[Math.floor(x)] !== ".") return false;
  }
  return true;
}

function findNearbyTarget() {
  let best = null;
  let bestScore = Infinity;

  for (const target of INTERACTABLES) {
    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 3.0 || distance < 0.25) continue;

    const targetAngle = Math.atan2(dy, dx);
    const horizontalError = Math.abs(angleDifference(targetAngle, player.angle));
    if (horizontalError > 0.43) continue;

    const targetPitch = Math.atan2((target.z ?? 1.25) - EYE_HEIGHT, distance);
    const verticalError = Math.abs(targetPitch - (player.pitch || 0));
    if (verticalError > 0.42) continue;
    if (!hasWallLineOfSight(target)) continue;

    const score = distance + horizontalError * 2.2 + verticalError * 1.6;
    if (score < bestScore) {
      best = target;
      bestScore = score;
    }
  }
  return best;
}

function frame(now) {
  const deltaTime = Math.min((now - previousTime) / 1000, 0.05);
  previousTime = now;

  if (!reader.isOpen) {
    updatePlayer(player, getInput(), deltaTime, isSolid);
    nearbyTarget = findNearbyTarget();
    reader.setHint(nearbyTarget);
  } else {
    nearbyTarget = null;
  }

  mouseDelta = 0;
  mouseDeltaY = 0;
  renderer.render(
    player,
    NOTES,
    FURNITURE,
    now / 1000,
    nearbyTarget?.type === "note" ? nearbyTarget : null
  );
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
