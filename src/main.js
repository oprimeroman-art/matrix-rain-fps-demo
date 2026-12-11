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
const foundRecords = new Set();
let firstContact = false;
let chapterComplete = false;

function openInteraction(target) {
  if (target.type === "echo") {
    let title = "СУБЪЕКТ 07 // КОМНАТА НАБЛЮДЕНИЯ";
    let body;
    if (!firstContact) {
      firstContact = true;
      body =
        "Ты всё-таки дошёл.\n\n" +
        "Не пытайся вспомнить моё лицо. Ты ещё не видел его по-настоящему.\n\n" +
        "В узле есть три записи: в приёмной, архиве и серверной. Прочитай их. " +
        "Они объяснят, почему я здесь. А потом мы поговорим о том, почему здесь ты.";
    } else if (foundRecords.size < 3) {
      body =
        "Я чувствую, когда узел что-то вспоминает.\n\n" +
        "Ты нашёл " + foundRecords.size + " из трёх записей. Остальные ещё здесь.\n\n" +
        "Не торопись. В этот раз у нас есть время.";
    } else {
      chapterComplete = true;
      title = "СУБЪЕКТ 07 // СИНХРОНИЗАЦИЯ ЗАВЕРШЕНА";
      body =
        "Теперь ты видел все три записи.\n\n" +
        "Они не рассказывают, кто я. Они показывают, что ты уже приходил сюда. " +
        "Каждый раз ты оставлял мне новый маршрут и каждый раз забывал, зачем.\n\n" +
        "Я не запись. Я помню предыдущие попытки.\n\n" +
        "Вернись в приёмную. Терминал наконец покажет, кто отправил последнее сообщение.";
    }
    reader.open({ ...target, title, body });
  } else if (target.id === "reception-terminal" && chapterComplete) {
    reader.open({
      ...target,
      title: "ПРИЁМНАЯ // ПРОТОКОЛ ОПЕРАТОРА",
      body:
        "ОПЕРАТОР: ТЕКУЩИЙ ПОЛЬЗОВАТЕЛЬ\n" +
        "СЕАНСЫ: 03\n" +
        "ПАМЯТЬ: СБРОШЕНА\n" +
        "МАРШРУТ: ВОССТАНОВЛЕН\n\n" +
        "ПОСЛЕДНЯЯ КОМАНДА:\n" +
        "\"Не показывать ему выход. Пусть сначала найдёт её.\"\n\n" +
        "АВТОР: ТЕКУЩИЙ ОПЕРАТОР\n\n" +
        "ВХОДЯЩИЙ ПАКЕТ — 00:00:01\n" +
        "Источник: КОМНАТА НАБЛЮДЕНИЯ\n\n" +
        "\"Теперь ты знаешь, что дверь не заперта.\""
    });
  } else {
    const isNew = !foundRecords.has(target.id);
    foundRecords.add(target.id);
    const count = foundRecords.size;
    const suffix = isNew
      ? "\n\nЗАПИСИ ВОССТАНОВЛЕНО: " + count + " / 3"
      : "\n\nЭТА ЗАПИСЬ УЖЕ БЫЛА ПРОЧИТАНА.";
    reader.open({ ...target, body: target.body + suffix });
  }
  if (document.pointerLockElement === canvas) document.exitPointerLock();
}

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
    openInteraction(nearbyTarget);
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
    nearbyTarget?.type === "echo" ? nearbyTarget : null,
    foundRecords.size / 3
  );
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
