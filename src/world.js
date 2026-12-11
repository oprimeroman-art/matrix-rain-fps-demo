// All dimensions are in metres.
export const ROOM_HEIGHT = 2.8;
export const EYE_HEIGHT = 1.68;
const grid = Array.from({length:16}, () => Array(21).fill("#"));
function room(x,y,w,h) {
  for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) grid[j][i]=".";
}
room(1,1,6,5);    // reception / workroom
room(8,1,6,5);    // office
room(15,1,5,5);   // archive
room(1,7,19,3);   // main corridor
room(4,11,7,4);   // meeting room
room(14,11,6,4);  // server room
room(3,6,2,1); room(10,6,2,1); room(17,6,2,1);
room(6,10,2,1); room(16,10,2,1);
export const MAP = grid.map(row=>row.join(""));
export const PLAYER_START = {x:2.5,y:3.5,angle:0};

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
  addBox(id + "-seat", x, y, w, d, 0.43, 0.48, "surface");
  addBox(id + "-back", x - 0.27 * scale, y, 0.11 * scale, d, 0.45, 0.98 * scale, "surface");

  for (const dx of [-0.24, 0.24]) {
    for (const dy of [-0.23, 0.23]) {
      addBox(
        id + "-leg-" + (dx < 0 ? "l" : "r") + (dy < 0 ? "f" : "b"),
        x + dx * scale,
        y + dy * scale,
        0.045 * scale,
        0.045 * scale,
        0,
        0.44,
        "surface"
      );
    }
  }
  addCollision(x, y, w, d);
}

function addDesk(id, x, y, width = 1.85, depth = 1.0) {
  const topZ = 0.75;
  addBox(id + "-top", x, y, width, depth, 0.70, topZ, "surface");

  for (const dx of [-width / 2 + 0.12, width / 2 - 0.12]) {
    for (const dy of [-depth / 2 + 0.12, depth / 2 - 0.12]) {
      addBox(id + "-leg", x + dx, y + dy, 0.05, 0.05, 0, 0.70, "surface");
    }
  }

  addBox(id + "-monitor", x + width * 0.22, y, 0.28, 0.48, 0.79, 1.19, "screen");
  addBox(id + "-monitor-foot", x + width * 0.22, y, 0.16, 0.2, 0.75, 0.80, "surface");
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
  addBox(id + "-body", x, y, 0.82, 0.78, 0, 1.95, "surface");
  for (let i = 0; i < 5; i++) {
    const z = 0.18 + i * 0.29;
    addBox(id + "-front-" + i, x - 0.43, y, 0.045, 0.66, z, z + 0.2, "screen");
  }
  addCollision(x, y, 0.9, 0.86);
}

function addConferenceTable(id, x, y) {
  addBox(id + "-top", x, y, 2.45, 1.15, 0.71, 0.76, "surface");
  for (const dx of [-1.0, 1.0]) {
    for (const dy of [-0.4, 0.4]) {
      addBox(id + "-leg", x + dx, y + dy, 0.07, 0.07, 0, 0.71, "surface");
    }
  }
  addCollision(x, y, 2.5, 1.2);
}

addDesk("reception",5.65,3.55,1.35,0.75);
addChairFacingEast("reception-chair",4.45,3.55,0.8);
addCabinet("reception-cabinet",5.95,1.65,0.8,0.60,1.85);
addDesk("office",12.3,2.25,1.45,0.75);
addChairFacingEast("office-chair",11.05,2.25,0.8);
addDesk("office-b",12.3,4.65,1.45,0.75);
addChairFacingEast("office-chair-b",11.05,4.65,0.8);
addCabinet("archive-a",18.9,1.7,0.8,0.65,1.9);
addCabinet("archive-b",18.9,2.7,0.8,0.65,1.9);
addCabinet("archive-c",18.9,3.7,0.8,0.65,1.9);
addConferenceTable("meeting",7.5,12.95);
addChairFacingEast("meeting-chair-a",5.55,12.95,0.8);
addChairFacingEast("meeting-chair-b",9.45,12.95,0.8);
addServerRack("rack-a",18.7,11.8);
addServerRack("rack-b",18.7,12.85);
addServerRack("rack-c",18.7,13.9);

export const FURNITURE = furniture;
export const PLAYER_COLLISIONS = collisionAreas;

export const NOTES = [
  {
    id: "node-log-01",
    visual: "echo",
    x: 4.0,
    y: 2.0,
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

export const INTERACTABLES = [
  {
    ...NOTES[0],
    type: "echo",
    z: 1.05,
    prompt: "E — КОСНУТЬСЯ ОТПЕЧАТКА"
  },
  {
    id: "reception-terminal",
    type: "terminal",
    x: 5.78,
    y: 3.55,
    z: 0.99,
    prompt: "E — ОТКРЫТЬ ТЕРМИНАЛ",
    title: "РАБОЧАЯ СТАНЦИЯ // RECEPTION-01",
    body:
      "ПОЛЬЗОВАТЕЛЬ: НЕ ОПРЕДЕЛЁН\n" +
      "СЕАНС: АКТИВЕН\n" +
      "СЕТЬ: ПОДКЛЮЧЕНА\n" +
      "ВНЕШНИЙ КАНАЛ: НЕДОСТУПЕН\n\n" +
      "Последняя команда:\n" +
      "> выйти из системы\n\n" +
      "ОТВЕТ:\n" +
      "Сеанс не может быть завершён,\n" +
      "пока пользователь находится внутри."
  },
  {
    id: "archive-cabinet",
    type: "archive",
    x: 18.43,
    y: 1.7,
    z: 1.08,
    prompt: "E — ПРОСМОТРЕТЬ АРХИВ",
    title: "АРХИВ // СЕКТОР 03",
    body:
      "КАТАЛОГ ЗАПИСЕЙ\n" +
      "------------------------------\n" +
      "01 / ПЕРЕМЕЩЕНИЯ\n" +
      "02 / ПОВТОРЯЮЩИЕСЯ СОБЫТИЯ\n" +
      "03 / НЕСУЩЕСТВУЮЩИЕ ПОМЕЩЕНИЯ\n\n" +
      "Запись 03 создана сегодня.\n" +
      "Время создания: завтра, 04:17.\n\n" +
      "ПРИМЕЧАНИЕ:\n" +
      "Не исправлять временные метки."
  },
  {
    id: "server-node",
    type: "server",
    x: 18.22,
    y: 11.8,
    z: 1.12,
    prompt: "E — ПРОВЕРИТЬ УЗЕЛ",
    title: "УЗЕЛ 04 // ДИАГНОСТИКА",
    body:
      "ПИТАНИЕ: НОРМА\n" +
      "СИНХРОНИЗАЦИЯ: НОРМА\n" +
      "ПАМЯТЬ: НОРМА\n" +
      "ПОДКЛЮЧЁННЫЕ СЕГМЕНТЫ: 06\n\n" +
      "ОБНАРУЖЕНО ОТКЛОНЕНИЕ:\n" +
      "Сегмент 07 отвечает на запросы,\n" +
      "которые ещё не были отправлены.\n\n" +
      "Статус: не требует вмешательства."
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
