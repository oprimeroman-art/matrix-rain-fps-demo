// Compact room plan for DEAD NODE. Dimensions are metres.
export const ROOM_HEIGHT = 2.8;
export const EYE_HEIGHT = 1.68;
const WIDTH=21, HEIGHT=19;
const grid=Array.from({length:HEIGHT},()=>Array(WIDTH).fill("#"));
function room(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j][i]=".";}

// The rooms follow the story in order: first room, terminal, living zone,
// the main corridor, the remembered apartment, the quiet corridor and the ending.
room(1,1,6,5);       // first room with Ada
room(8,1,6,5);       // terminal room
room(15,1,5,5);      // living zone
room(1,7,19,3);      // main corridor
room(3,11,9,4);      // apartment memory
room(14,11,6,4);     // empty side corridor
room(3,16,15,3);     // final room

// Door cells. Only the first room is connected when the game begins.
room(3,6,2,1);       // first room -> main corridor
room(10,6,2,1);      // corridor -> terminal room
room(17,6,2,1);     // living zone -> main corridor
room(6,10,2,1);      // main corridor -> apartment
room(16,10,2,1);    // main corridor -> empty side corridor
room(7,15,2,1);     // apartment -> final room
for(const [x,y] of [[10,6],[11,6],[17,6],[18,6],[6,10],[7,10],[16,10],[17,10],[7,15],[8,15],[14,3]])grid[y][x]="#";

export const MAP=grid.map(row=>row.join(""));
export function setTile(x,y,open){
  if(!grid[y]||x<0||x>=WIDTH)return;
  grid[y][x]=open?".":"#";
  MAP[y]=grid[y].join("");
}
export const PLAYER_START={x:2.55,y:3.55,angle:0};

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
function addVase(id,x,y){
  // The vase is red in memory only; its geometry uses the same green code as the world.
  addBox(id+"-foot",x,y,.25,.25,.76,.83,"surface");
  addBox(id+"-body",x,y,.34,.34,.83,1.12,"surface");
  addBox(id+"-shoulder",x,y,.27,.27,1.12,1.22,"surface");
  addBox(id+"-neck",x,y,.14,.14,1.22,1.36,"surface");
  addBox(id+"-rim",x,y,.20,.20,1.34,1.39,"surface");
}
function addTable(id,x,y,width=1.35,depth=.75){
  addBox(id+"-top",x,y,width,depth,.70,.77);
  for(const dx of [-width/2+.10,width/2-.10])for(const dy of [-depth/2+.10,depth/2-.10])addBox(id+"-leg",x+dx,y+dy,.055,.055,0,.70);
}
function addSofa(id,x,y){
  addBox(id+"-seat",x,y,1.7,.66,.42,.55);
  addBox(id+"-back",x,y-.27,1.7,.14,.5,1.0);
  addBox(id+"-arm-a",x-.79,y,.13,.66,.45,.82);
  addBox(id+"-arm-b",x+.79,y,.13,.66,.45,.82);
  addCollision(x,y,1.72,.72);
}
function addWallScreen(id,x,y,width=1.5,depth=.10,z0=.95,z1=1.95){
  addBox(id,x,y,width,depth,z0,z1,"screen");
}
function addPortal(id,x,y,kind){
  addBox(id+"-field",x,y,1.05,.075,.08,2.38,kind);
  addBox(id+"-left",x-.58,y,.09,.13,0,2.48,kind);
  addBox(id+"-right",x+.58,y,.09,.13,0,2.48,kind);
  addBox(id+"-top",x,y,1.25,.13,2.38,2.49,kind);
}

// 1. First room. Ada is already here when the player gains control.
addDesk("first-desk",2.65,1.65,1.25,.62);
addChair("first-chair",4.35,1.72,.78);
addCabinet("first-cabinet",5.85,4.55,.62,.48,1.62);
addWallScreen("snake-wall",5.86,5.95,1.55,.08,1.02,1.98);

// Ada's first position; she moves to the quiet corridor after the apartment note.
const ada={id:"ada-echo",visual:"echo",x:5.25,y:3.48,facing:[-1,0],title:"АДА",body:""};
let adaCollision={x:ada.x,y:ada.y};
export function moveAda(x,y){
  adaCollision={x,y};
  ada.x=x;ada.y=y;ada.visible=true;
}

export function hideAda(){ada.visible=false;adaCollision=null;}

// 2. Terminal room.
addDesk("terminal-desk",11.65,3.55,1.25,.66);
addWallScreen("four-terminal",10.8,1.05,1.65,.08,1.02,1.98);
addCabinet("terminal-cabinet",8.8,4.45,.62,.48,1.6);

// 3. Living zone: ordinary table, chairs and the red vase.
addTable("living-table",17.1,3.25,1.45,.82);
addChair("living-chair-a",16.0,3.25,.82);
addChair("living-chair-b",18.2,3.25,.82);
addVase("mother-red-vase",17.1,3.25);
addCabinet("living-sideboard",18.95,1.7,.62,.52,1.35);

// 6. Apartment memory: sofa, coffee table, books and a quiet domestic room.
addSofa("memory-sofa",7.15,12.15);
addTable("memory-coffee-table",7.15,13.15,1.0,.55);
addCabinet("memory-bookcase",4.15,12.0,.52,.62,1.82);
addBox("memory-picture",9.9,11.05,.9,.08,.95,1.85,"surface");
addChair("memory-chair",10.1,13.65,.82);

// The side corridor is intentionally almost empty: Ada appears here later.
addWallScreen("quiet-corridor-panel",19.95,12.4,.08,1.2,.95,1.85);

// 9. Two distinct doors at the end of the last corridor.
addPortal("door-return",6.45,18.86,"portal-white");
addPortal("door-stay",14.45,18.86,"portal-green");

export const FURNITURE=furniture;
export const PLAYER_COLLISIONS=collisionAreas;
export const NOTES=[
  ada,
  {id:"jack-note-1",visual:"note",wall:"north",x:2.25,y:1.08,z:1.48,title:"ЗАПИСКА 01"},
  {id:"jack-note-2",visual:"note",wall:"east",visible:false,x:13.92,y:4.45,z:1.48,title:"ЗАПИСКА 02"},
  {id:"jack-note-4",visual:"note",wall:"south",x:5.15,y:14.92,z:1.48,title:"ЗАПИСКА 04"},
  {id:"jack-note-5",visual:"note",wall:"south",visible:false,x:8.7,y:14.92,z:1.48,title:"ЗАПИСКА 05"}
];
export const INTERACTABLES=[
  {...ada,type:"ada-first",z:1.30,prompt:"E — ПОГОВОРИТЬ С АДОЙ"},
  {id:"jack-note-1",type:"note1",x:2.25,y:1.08,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
  {id:"snake-game",type:"snake",x:5.86,y:5.68,z:1.48,prompt:"E — ИГРАТЬ В ЗМЕЙКУ"},
  {id:"four-terminal",type:"terminal4",x:10.8,y:1.48,z:1.48,prompt:"E — НАЖАТЬ 4"},
  {id:"jack-note-2",type:"note2",x:13.92,y:4.45,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
  {id:"red-vase",type:"vase",x:17.1,y:3.25,z:1.35,prompt:"E — ОСМОТРЕТЬ ВАЗУ"},
  {id:"jack-note-4",type:"note4",x:5.15,y:14.92,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
  {id:"ada-echo",type:"ada-corridor",x:16.5,y:12.4,z:1.30,prompt:"E — ПОГОВОРИТЬ С АДОЙ"},
  {id:"jack-note-5",type:"note5",x:8.7,y:14.92,z:1.48,prompt:"E — ПРОЧИТАТЬ ПОСЛЕДНЮЮ ЗАПИСКУ"},
  {id:"door-return",type:"endingdoor",choice:"life",x:6.45,y:18.08,z:1.38,prompt:"E — ПОСЛУШАТЬ АДУ"},
  {id:"door-stay",type:"endingdoor",choice:"stay",x:14.45,y:18.08,z:1.38,prompt:"E — ПОСЛУШАТЬ АДУ"}
];
export function isSolid(x,y){
  const cellX=Math.floor(x),cellY=Math.floor(y);
  if(cellY<0||cellY>=MAP.length||cellX<0||cellX>=MAP[0].length)return true;
  if(MAP[cellY][cellX]!=="." )return true;
  if(adaCollision&&Math.abs(x-adaCollision.x)<.31&&Math.abs(y-adaCollision.y)<.31)return true;
  return PLAYER_COLLISIONS.some(a=>x>=a.minX&&x<=a.maxX&&y>=a.minY&&y<=a.maxY);
}
