import { PLAYER_START } from "./world.js?v=continuouswalls1";

export const MOVE_SPEED=2.16;
export const PLAYER_RADIUS=0.19;
export const GATE_CLEARANCE=0.16;

export function hasClearedGate(player,cells,clearance=GATE_CLEARANCE){
  const radius=PLAYER_RADIUS+clearance;
  return cells.every(([x,y])=>
    player.x+radius<=x||player.x-radius>=x+1||
    player.y+radius<=y||player.y-radius>=y+1
  );
}

export function createPlayer() {
  return { ...PLAYER_START, pitch: 0 };
}

export function updatePlayer(player, input, deltaTime, wallAt) {
  const dt = Math.min(deltaTime, 0.04);
  player.angle += input.turn * 2.25 * dt;
  player.angle += input.mouseDelta * 0.0024;
  player.pitch = Math.max(-0.82, Math.min(0.82, player.pitch - input.mouseDeltaY * 0.0024));

  const normalization = Math.max(1, Math.hypot(input.forward,input.strafe));
  const forward = input.forward * MOVE_SPEED * dt / normalization;
  const strafe = input.strafe * MOVE_SPEED * dt / normalization;
  const dx = Math.cos(player.angle) * forward - Math.sin(player.angle) * strafe;
  const dy = Math.sin(player.angle) * forward + Math.cos(player.angle) * strafe;
  const radius = PLAYER_RADIUS;

  const blocked = (x, y) =>
    wallAt(x - radius, y - radius) ||
    wallAt(x + radius, y - radius) ||
    wallAt(x - radius, y + radius) ||
    wallAt(x + radius, y + radius);

  if (!blocked(player.x + dx, player.y)) player.x += dx;
  if (!blocked(player.x, player.y + dy)) player.y += dy;
}

export function distanceTo(player, object) {
  return Math.hypot(object.x - player.x, object.y - player.y);
}
