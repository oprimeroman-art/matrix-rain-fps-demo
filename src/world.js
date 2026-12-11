// All dimensions are metres. The room plan is deliberately compact for a short jam game.
export const ROOM_HEIGHT = 2.8;
export const EYE_HEIGHT = 1.68;
const WIDTH=21, HEIGHT=19;
const grid=Array.from({length:HEIGHT},()=>Array(WIDTH).fill("#"));
function room(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j][i]=".";}
room(1,1,6,5);       // reception
room(8,1,6,5);       // office
room(15,1,5,5);      // archive
room(1,7,19,3);      // long corridor
room(3,11,9,4);      // Ada's room
room(14,11,6,4);     // server room
room(3,16,9,3);      // final threshold
room(3,6,2,1); room(10,6,2,1); room(17,6,2,1);
room(6,10,2,1); room(16,10,2,1);
// The doors are intentionally absent until the world allows them.
for(const [x,y] of [[6,10],[7,10],[10,6],[11,6],[17,6],[18,6],[16,10],[17,10],[14,3],[12,12],[13,12],[7,15]]) grid[y][x]="#";
export const MAP=grid.map(row=>row.join(""));
export function setTile(x,y,open){
  if(!grid[y]||x<0||x>=WIDTH)return;
  grid[y][x]=open?".":"#";
  MAP[y]=grid[y].join("");
}
export const PLAYER_START={x:4.0,y:4.15,angle:0.9};

const furniture=[];
const collisionAreas=[];
function addBox(id,x,y,width,depth,z0,z1,kind="surface"){
  const box={id,x,y,width,depth,z0,z1,kind,minX:x-width/2,maxX:x+width/2,minY:y-depth/2,maxY:y+depth/2};
  furniture.push(box);return box;
}
function addCollision(x,y,width,depth){
  collisionAreas.push({minX:x-width/2,maxX:x+width/2,minY:y-depth/2,maxY:y+depth/2});
}
function addChair(id,x,y,scale=1){
  const w=.68*scale,d=.66*scale;
  addBox(id+"-seat",x,y,w,d,.43,.49);
  addBox(id+"-back",x-.27*scale,y,.11*scale,d,.45,.98*scale);
  for(const dx of [-.24,.24])for(const dy of [-.23,.23])addBox(id+"-leg",x+dx*scale,y+dy*scale,.045*scale,.045*scale,0,.44);
  addCollision(x,y,w,d);
}
function addDesk(id,x,y,width=1.5,depth=.75){
  addBox(id+"-top",x,y,width,depth,.70,.76);
  for(const dx of [-width/2+.12,width/2-.12])for(const dy of [-depth/2+.12,depth/2-.12])addBox(id+"-leg",x+dx,y+dy,.05,.05,0,.70);
  addBox(id+"-monitor",x+width*.22,y,.28,.48,.79,1.19,"screen");
  addBox(id+"-monitor-foot",x+width*.22,y,.16,.2,.75,.80);
  addCollision(x,y,width,depth);
}
function addCabinet(id,x,y,width=.82,depth=.65,height=1.8){
  addBox(id+"-body",x,y,width,depth,0,height);
  for(let i=0;i<3;i++)addBox(id+"-drawer-"+i,x-width/2-.025,y,.055,depth*.82,.34+i*.34,.58+i*.34,"screen");
  addCollision(x,y,width+.08,depth+.08);
}
function addRack(id,x,y){
  addBox(id+"-body",x,y,.82,.78,0,1.95);
  for(let i=0;i<5;i++)addBox(id+"-front-"+i,x-.43,y,.045,.66,.18+i*.29,.38+i*.29,"screen");
  addCollision(x,y,.9,.86);
}
function addWallScreen(id,x,y,width=1.5,depth=.10,z0=.95,z1=1.95){
  addBox(id,x,y,width,depth,z0,z1,"screen");
}
function addSideScreen(id,x,y,width=.10,depth=1.5,z0=.95,z1=1.95){
  addBox(id,x,y,width,depth,z0,z1,"screen");
}
function addVase(id,x,y){
  addBox(id+"-base",x,y,.16,.16,.78,.91);
  addBox(id+"-neck",x,y,.09,.09,.91,1.03);
  addBox(id+"-stem",x,y,.018,.018,1.03,1.28,"screen");
  addBox(id+"-leaf-a",x-.09,y,.16,.025,1.16,1.20,"screen");
  addBox(id+"-leaf-b",x+.09,y,.16,.025,1.21,1.25,"screen");
}
function addBench(id,x,y){
  addBox(id+"-seat",x,y,1.5,.42,.42,.49);
  addBox(id+"-back",x,y-.18,1.5,.08,.48,.95);
  for(const dx of [-.62,.62])addBox(id+"-leg",x+dx,y,.07,.07,0,.42);
  addCollision(x,y,1.55,.48);
}

// Reception: a desk, chair, filing cabinet and the first game on the wall.
addDesk("reception-desk",5.35,3.45,1.35,.72);
addChair("reception-chair",4.2,3.45,.82);
addCabinet("reception-files",5.65,1.65,.78,.58,1.78);
addWallScreen("snake-wall",5.0,5.88,1.55,.10,1.02,1.98);

// Office: workstations and a wall-mounted Tetris screen.
addDesk("office-desk-a",12.15,2.15,1.42,.72);
addChair("office-chair-a",10.95,2.15,.8);
addDesk("office-desk-b",12.15,4.45,1.42,.72);
addChair("office-chair-b",10.95,4.45,.8);
addWallScreen("tetris-wall",9.5,1.12,1.6,.10,1.02,1.98);
addSideScreen("glitch-wall-seam",13.94,3.5,.08,1.18,1.02,1.92);
addBox("office-bin",9.0,4.8,.32,.32,0,.48);
addBox("office-shelf",8.45,2.2,.18,1.2,.2,1.9);

// Archive: shelves, drawers and a small reading table.
addCabinet("archive-shelf-a",18.9,1.65,.82,.58,1.92);
addCabinet("archive-shelf-b",18.9,2.72,.82,.58,1.92);
addCabinet("archive-shelf-c",18.9,3.79,.82,.58,1.92);
addDesk("archive-table",16.25,3.4,1.35,.68);
addChair("archive-chair",16.25,4.55,.75);
addWallScreen("archive-record",17.25,5.88,1.55,.10,1.02,1.98);

// Ada's room: no laboratory furniture. It should feel like a familiar room reconstructed from memory.
addBench("ada-sofa",4.55,13.1);
addBox("ada-coffee-table",5.95,12.15,1.05,.62,.68,.75);
addVase("ada-vase",5.95,12.15);
addChair("ada-armchair",9.85,12.75,.92);
addBox("ada-side-table",9.75,13.85,.55,.48,.66,.73);
addVase("ada-small-vase",9.75,13.85);
addBox("ada-bookcase",4.1,11.55,.45,.7,0,1.75);
addBox("ada-book-a",4.1,11.55,.48,.72,.55,.61,"screen");
addBox("ada-book-b",4.1,11.55,.48,.72,1.02,1.08,"screen");
addBox("ada-window-frame",7.5,14.65,2.4,.08,1.0,2.15,"screen");

// Server room.
addRack("server-rack-a",18.65,11.7);
addRack("server-rack-b",18.65,12.75);
addRack("server-rack-c",18.65,13.8);
addWallScreen("four-terminal",16.5,14.88,1.65,.10,1.02,1.98);
addBox("server-floor-unit",15.0,12.0,.55,.55,0,.75);

// Final threshold: an empty space with one bright-looking code panel, still rendered in Matrix green.
addWallScreen("final-record-screen",4.15,18.88,1.45,.10,1.02,1.98);
addBox("life-gate-light",11.88,17.5,.10,1.55,.18,2.4,"portal");
addBox("life-gate-threshold",10.95,17.5,.78,.06,.015,.045,"portal");
addBench("last-bench",7.3,17.9);

// The collision shell around Ada keeps the player close enough to talk, but not inside the mesh.
addCollision(7.5,13.0,1.18,.62);

export const FURNITURE=furniture;
export const PLAYER_COLLISIONS=collisionAreas;
export const NOTES=[
  {id:"ada-echo",visual:"echo",x:7.5,y:13.0,facing:[0,-1],title:"АДА",body:""}
];
export const INTERACTABLES=[
  {...NOTES[0],type:"ada",z:1.48,prompt:"E — ПОГОВОРИТЬ С АДОЙ"},
  {id:"snake-game",type:"snake",x:5.0,y:5.52,z:1.48,prompt:"E — ИГРАТЬ В ЗМЕЙКУ"},
  {id:"tetris-game",type:"tetris",x:9.5,y:1.45,z:1.48,prompt:"E — ИГРАТЬ В ТЕТРИС"},
  {id:"glitch-wall",type:"glitchwall",x:13.72,y:3.5,z:1.48,prompt:"G — НАРИСОВАТЬ ДВЕРЬ"},
  {id:"ada-letter",type:"archive",x:17.25,y:5.25,z:1.55,prompt:"E — ПРОЧИТАТЬ ПИСЬМО"},
  {id:"four-terminal",type:"terminal4",x:16.5,y:14.48,z:1.48,prompt:"E — ОТКРЫТЬ ТЕРМИНАЛ"},
  {id:"final-record",type:"finalrecord",x:4.15,y:18.45,z:1.55,prompt:"E — ПРОЧИТАТЬ ПОСЛЕДНЮЮ ЗАПИСЬ"},
  {id:"life-exit",type:"lifeexit",x:11.35,y:17.5,z:1.55,prompt:"E — ВЕРНУТЬСЯ К ЖИЗНИ"}
];
export function isSolid(x,y){
  const cellX=Math.floor(x),cellY=Math.floor(y);
  if(cellY<0||cellY>=MAP.length||cellX<0||cellX>=MAP[0].length)return true;
  if(MAP[cellY][cellX]!=="." )return true;
  return PLAYER_COLLISIONS.some(a=>x>=a.minX&&x<=a.maxX&&y>=a.minY&&y<=a.maxY);
}
