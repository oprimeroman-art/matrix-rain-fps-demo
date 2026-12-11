const GRID_W = 32;
const GRID_H = 20;
const grid = Array.from({ length: GRID_H }, (_, y) =>
  Array.from({ length: GRID_W }, (_, x) =>
    x === 0 || y === 0 || x === GRID_W - 1 || y === GRID_H - 1 ? "#" : "."
  )
);

function wallRect(x, y, width, height) {
  for (let px = x; px < x + width; px++) {
    grid[y][px] = "#";
    grid[y + height - 1][px] = "#";
  }
  for (let py = y; py < y + height; py++) {
    grid[py][x] = "#";
    grid[py][x + width - 1] = "#";
  }
}

wallRect(4, 5, 4, 4);
grid[8][6] = ".";
wallRect(20, 5, 6, 5);
grid[9][23] = ".";
wallRect(5, 14, 7, 4);
grid[14][8] = ".";
wallRect(14, 12, 5, 6);
grid[12][16] = ".";

export const MAP = grid.map((row) => row.join(""));
export const PLAYER_START = { x: 3.5, y: 3.5, angle: 0 };

const furniture = [];
const collisionAreas = [];

function addBox(id, x, y, width, depth, z0, z1, kind = "surface") {
  const box = {
    id, x, y, width, depth, z0, z1, kind,
    minX: x - width / 2,
    maxX: x + width / 2,
    minY: y - depth / 2,
    maxY: y + depth / 2
  };
  furniture.push(box);
  return box;
}

function addCollision(x, y, width, depth) {
  collisionAreas.push({
    minX: x - width / 2,
    maxX: x + width / 2,
    minY: y - depth / 2,
    maxY: y + depth / 2
  });
}

function addChairFacingEast(id, x, y, scale = 1) {
  const w = 0.68 * scale;
  const d = 0.66 * scale;
  addBox(id + "-seat", x, y, w, d, 0.42, 0.52, "surface");
  addBox(id + "-back", x - 0.27 * scale, y, 0.11 * scale, d, 0.48, 1.12 * scale, "surface");

  for (const dx of [-0.24, 0.24]) {
    for (const dy of [-0.23, 0.23]) {
      addBox(
        id + "-leg-" + (dx < 0 ? "l" : "r") + (dy < 0 ? "f" : "b"),
        x + dx * scale,
        y + dy * scale,
        0.075 * scale,
        0.075 * scale,
        0,
        0.44,
        "surface"
      );
    }
  }
  addCollision(x, y, w, d);
}

function addDesk(id, x, y, width = 1.85, depth = 1.0) {
  const topZ = 0.72;
  addBox(id + "-top", x, y, width, depth, 0.63, topZ, "surface");

  for (const dx of [-width / 2 + 0.12, width / 2 - 0.12]) {
    for (const dy of [-depth / 2 + 0.12, depth / 2 - 0.12]) {
      addBox(id + "-leg", x + dx, y + dy, 0.085, 0.085, 0, 0.64, "surface");
    }
  }

  addBox(id + "-monitor", x + width * 0.22, y - depth * 0.22, 0.54, 0.16, 0.72, 1.24, "screen");
  addBox(id + "-monitor-foot", x + width * 0.22, y - depth * 0.22, 0.16, 0.2, 0.72, 0.77, "surface");
  addCollision(x, y, width, depth);
}

function addCabinet(id, x, y, width = 0.82, depth = 0.72, height = 1.42) {
  addBox(id + "-body", x, y, width, depth, 0, height, "surface");
  for (let i = 0; i < 3; i++) {
    const z = 0.34 + i * 0.34;
    addBox(id + "-drawer-" + i, x - width / 2 - 0.025, y, 0.055, depth * 0.82, z, z + 0.24, "screen");
  }
  addCollision(x, y, width + 0.08, depth + 0.08);
}

function addServerRack(id, x, y) {
  addBox(id + "-body", x, y, 0.82, 0.78, 0, 1.72, "surface");
  for (let i = 0; i < 5; i++) {
    const z = 0.18 + i * 0.29;
    addBox(id + "-front-" + i, x - 0.43, y, 0.045, 0.66, z, z + 0.2, "screen");
  }
  addCollision(x, y, 0.9, 0.86);
}

function addConferenceTable(id, x, y) {
  addBox(id + "-top", x, y, 2.45, 1.15, 0.66, 0.76, "surface");
  for (const dx of [-1.0, 1.0]) {
    for (const dy of [-0.4, 0.4]) {
      addBox(id + "-leg", x + dx, y + dy, 0.1, 0.1, 0, 0.67, "surface");
    }
  }
  addCollision(x, y, 2.5, 1.2);
}

addDesk("workstation-a", 12.6, 5.1, 1.9, 1.0);
addChairFacingEast("chair-a", 10.85, 5.1);
addDesk("workstation-b", 17.3, 7.3, 1.75, 0.95);
addChairFacingEast("chair-b", 15.65, 7.3);
addCabinet("archive-cabinet", 23.7, 7.3, 0.82, 0.72, 1.42);
addDesk("office-desk", 8.1, 15.8, 1.55, 0.85);
addChairFacingEast("office-chair", 6.65, 15.8, 0.92);
addServerRack("server-rack", 16.4, 15.1);
addConferenceTable("meeting-table", 24.2, 13.2);
addChairFacingEast("meeting-chair-a", 22.25, 13.2, 0.92);
addChairFacingEast("meeting-chair-b", 26.1, 13.2, 0.92);

export const FURNITURE = furniture;
export const PLAYER_COLLISIONS = collisionAreas;

export const NOTES = [
  {
    id: "node-log-01",
    x: 5.45,
    y: 3.5,
    title: "ЛОКАЛЬНЫЙ ФРАГМЕНТ // 04:17:09",
    body:
      "Если ты читаешь это, внешний канал ещё открыт.\n\n" +
      "Я оставил свет включённым не для тебя.\n" +
      "Он нужен, чтобы система думала, будто узел занят.\n\n" +
      "Не отвечай, если услышишь собственный голос\n" +
      "из соседнего сектора.\n\n" +
      "Я уже ответил однажды.\n\n" +
      "После этого сеть начала строить комнаты,\n" +
      "которых никогда не существовало."
  }
];

export function isSolid(x, y) {
  const cellX = Math.floor(x);
  const cellY = Math.floor(y);
  if (cellY < 0 || cellY >= MAP.length) return true;
  if (cellX < 0 || cellX >= MAP[0].length) return true;
  if (MAP[cellY][cellX] !== ".") return true;

  return PLAYER_COLLISIONS.some((area) =>
    x >= area.minX && x <= area.maxX &&
    y >= area.minY && y <= area.maxY
  );
}
