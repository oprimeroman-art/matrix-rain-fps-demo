// DEAD NODE — expanded limbo layout. All dimensions are metres.
export const ROOM_HEIGHT=2.8;
export const EYE_HEIGHT=1.68;
const WIDTH=40,HEIGHT=38;
const grid=Array.from({length:HEIGHT},()=>Array(WIDTH).fill("#"));
function room(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j][i]=".";}
room(1,1,6,5);       // first room
room(8,1,6,5);       // terminal 04
room(15,1,5,5);      // memory of the vase
room(1,7,19,3);      // main corridor
room(3,11,9,4);      // apartment / backup memories
room(14,11,6,4);     // quiet corridor
room(22,11,7,5);     // archive and Tetris
room(31,11,8,5);     // childhood yard
room(31,18,8,5);    // adult life
room(22,18,7,5);    // Ada's kitchen
room(14,18,6,5);    // server room
room(6,18,6,5);     // rain corridor
room(2,25,10,5);    // room without doors
room(2,32,17,5);    // final chamber

// Openings are deliberately sealed until the story changes them.
for(const [x,y] of [
 [10,6],[11,6],[14,3],[17,6],[18,6],
 [6,10],[7,10],[12,12],[13,12],[20,13],[21,13],
 [29,13],[30,13],[34,16],[35,16],[34,17],[35,17],
 [29,20],[30,20],[20,20],[21,20],[12,20],[13,20],
 [8,23],[9,23],[8,24],[9,24],[6,30],[7,30],[6,31],[7,31]
])grid[y][x]="#";
// The first room is the only room initially connected to the corridor.
grid[6][3]=".";grid[6][4]=".";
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
  addBox(id+"-foot",x,y,.25,.25,.76,.83);
  addBox(id+"-body",x,y,.34,.34,.83,1.12);
  addBox(id+"-shoulder",x,y,.27,.27,1.12,1.22);
  addBox(id+"-neck",x,y,.14,.14,1.22,1.36);
  addBox(id+"-rim",x,y,.20,.20,1.34,1.39);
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
function addWallScreen(id,x,y,width=1.5,depth=.08,z0=.95,z1=1.95){
  addBox(id,x,y,width,depth,z0,z1,"screen");
}
function addPortal(id,x,y,kind){
  addBox(id+"-field",x,y,1.05,.075,.08,2.38,kind);
  addBox(id+"-left",x-.58,y,.09,.13,0,2.48,kind);
  addBox(id+"-right",x+.58,y,.09,.13,0,2.48,kind);
  addBox(id+"-top",x,y,1.25,.13,2.38,2.49,kind);
}
function addServerRack(id,x,y,h=1.95){
  addBox(id+"-body",x,y,.62,.7,0,h);
  for(let z=.28;z<h-.18;z+=.36)addBox(id+"-slot",x-.33,y,.045,.58,z,z+.10,"screen");
}
function addCup(id,x,y){
  addBox(id+"-base",x,y,.18,.18,.78,.82);
  addBox(id+"-body",x,y,.20,.20,.82,1.02);
  addBox(id+"-handle",x+.13,y,.09,.12,.86,.97);
}

// First room.
addDesk("first-desk",2.65,2.35,1.25,.62);
addChair("first-chair",4.35,2.45,.78);
addCabinet("first-cabinet",5.85,4.55,.62,.48,1.62);
addWallScreen("snake-wall",5.86,5.95,1.55,.08,1.02,1.98);

// The same Ada mesh is moved by the story; no second model is generated.
const ada={id:"ada-echo",visual:"echo",x:5.25,y:3.48,facing:[-1,0],title:"АДА",body:"",visible:true};
let adaCollision={x:ada.x,y:ada.y};
export function moveAda(x,y){adaCollision={x,y};ada.x=x;ada.y=y;ada.visible=true;}
export function hideAda(){ada.visible=false;adaCollision=null;}

// Terminal 04 and the vase memory.
addDesk("terminal-desk",11.65,3.55,1.25,.66);
addWallScreen("four-terminal",10.8,1.05,1.65,.08,1.02,1.98);
addCabinet("terminal-cabinet",8.8,4.45,.62,.48,1.6);
addTable("living-table",17.1,3.25,1.45,.82);
addChair("living-chair-a",16.0,3.25,.82);
addChair("living-chair-b",18.2,3.25,.82);
addVase("mother-red-vase",17.1,3.25);
addCabinet("living-sideboard",18.95,1.7,.62,.52,1.35);

// Apartment: the backup-systems note sits beside the bookcase.
addSofa("memory-sofa",7.15,12.15);
addTable("memory-coffee-table",7.15,13.15,1.0,.55);
addCabinet("memory-bookcase",4.15,12.0,.52,.62,1.82);
addBox("memory-picture",9.9,11.05,.9,.08,.95,1.85);
addChair("memory-chair",10.1,13.65,.82);

// Quiet corridor and archive.
addWallScreen("quiet-corridor-panel",19.95,12.4,.08,1.2,.95,1.85);
addServerRack("archive-rack-a",23.0,12.7);
addServerRack("archive-rack-b",24.2,12.7);
addCabinet("archive-cabinet",26.3,14.2,.62,.52,1.8);
addWallScreen("tetris-wall",27.95,13.1,.08,1.8,1.0,2.0);

// Childhood yard: low furniture, a chalkboard and the little impossible game.
addBox("yard-chalkboard",34.5,11.05,2.1,.08,1.0,2.0,"screen");
for(const x of [34.15,34.85])addBox("yard-grid-v-"+x,x,11.0,.035,.04,1.12,1.88,"screen");
for(const z of [1.38,1.63])addBox("yard-grid-h-"+z,34.5,11.0,1.35,.04,z,z+.045,"screen");
addBox("yard-bench-seat",34.5,13.1,1.4,.42,.42,.49);
addBox("yard-bench-back",34.5,12.88,1.4,.10,.48,.95);
addBox("yard-block-a",32.7,14.2,.35,.35,0,.35);
addBox("yard-block-b",33.15,14.2,.35,.35,0,.35);
addBox("yard-block-c",33.6,14.2,.35,.35,0,.35);

// Adult life: the Sunday-call table and a telephone.
addTable("adult-table",34.5,20.2,1.35,.72);
addChair("adult-chair",33.1,20.2,.86);
addCabinet("adult-bookcase",37.4,20.5,.52,.6,1.85);
addBox("old-phone-base",34.5,20.2,.25,.24,.78,.88);
addBox("old-phone-handset",34.5,20.2,.31,.08,.91,.98,"screen");

// Ada's kitchen.
addTable("ada-kitchen-table",24.9,20.2,1.3,.72);
addChair("ada-kitchen-chair",23.45,20.2,.84);
addCabinet("ada-kitchen-cupboard",27.3,20.7,.5,.62,1.75);
addCup("chipped-mug",24.9,20.2);

// Server room and the false terminal.
addServerRack("server-rack-a",15.0,19.5,2.15);
addServerRack("server-rack-b",17.0,19.5,2.15);
addWallScreen("ada-03-terminal",16.8,18.05,1.8,.08,1.0,2.0);
addCabinet("server-cabinet",18.7,21.5,.5,.58,1.9);

// Rain corridor.
addWallScreen("rain-corridor-panel",6.05,20.2,.08,1.45,1.0,1.9);
addBox("rain-corridor-frame-a",11.92,19.1,.08,.9,.0,2.3);
addBox("rain-corridor-frame-b",11.92,21.0,.08,.9,.0,2.3);

// The doorless room stays almost empty.
addBox("doorless-pillar",10.1,27.2,.18,.18,0,2.35);
addBox("doorless-low-block",3.9,28.2,.72,.48,.0,.32);

// Final chamber.
addWallScreen("integrity-terminal",18.95,34.2,.08,1.8,1.0,2.0);
addPortal("door-return",6.45,36.86,"portal-white");
addPortal("door-stay",14.45,36.86,"portal-green");

export const FURNITURE=furniture;
export const PLAYER_COLLISIONS=collisionAreas;
export const NOTES=[
 ada,
 {id:"jack-note-1",visual:"note",wall:"north",x:2.25,y:1.04,z:1.48,title:"ЗАПИСКА 01"},
 {id:"jack-note-2",visual:"note",wall:"south",visible:false,x:4.5,y:5.96,z:1.48,title:"ЗАПИСКА 02"},
 {id:"jack-note-3",visual:"note",wall:"east",visible:false,x:13.95,y:4.2,z:1.48,title:"ЗАПИСКА 03"},
 {id:"jack-note-4",visual:"note",wall:"east",visible:false,x:19.94,y:4.1,z:1.48,title:"ЗАПИСКА 04"},
 {id:"jack-note-5",visual:"note",wall:"west",visible:false,x:3.04,y:12.2,z:1.48,title:"ЗАПИСКА 05"},
 {id:"jack-note-6",visual:"note",wall:"north",visible:false,x:34.5,y:11.04,z:1.48,title:"ЗАПИСКА 06"},
 {id:"jack-note-7",visual:"note",wall:"north",visible:false,x:34.5,y:18.04,z:1.48,title:"ЗАПИСКА 07"},
 {id:"jack-note-8",visual:"note",wall:"east",visible:false,x:38.94,y:20.0,z:1.48,title:"ЗАПИСКА 08"},
 {id:"jack-note-9",visual:"note",wall:"south",visible:false,x:34.5,y:22.94,z:1.48,title:"ЗАПИСКА 09"},
 {id:"jack-note-10",visual:"note",wall:"west",visible:false,x:22.04,y:20.1,z:1.48,title:"ЗАПИСКА 10"},
 {id:"jack-note-11",visual:"note",wall:"south",visible:false,x:16.8,y:22.94,z:1.48,title:"ЗАПИСКА 11"},
 {id:"jack-note-12",visual:"note",wall:"west",visible:false,x:6.04,y:20.2,z:1.48,title:"ЗАПИСКА 12"},
 {id:"jack-note-13",visual:"note",wall:"north",visible:false,x:10.0,y:32.04,z:1.48,title:"ЗАПИСКА 13"},
 {id:"jack-note-14",visual:"note",wall:"west",visible:false,x:2.04,y:27.2,z:1.48,title:"ЗАПИСКА 14"},
 {id:"jack-note-15",visual:"note",wall:"west",visible:false,x:2.04,y:34.5,z:1.48,title:"ЗАПИСКА 15"}
];
export const INTERACTABLES=[
 {id:"ada-echo",type:"ada-first",x:5.25,y:3.48,z:1.30,prompt:"E — ПОГОВОРИТЬ С АДОЙ"},
 {id:"note-1",type:"note1",x:2.25,y:1.58,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"snake-game",type:"snake",x:5.86,y:5.35,z:1.48,prompt:"E — ИГРАТЬ В ЗМЕЙКУ"},
 {id:"note-2",type:"note2",x:4.5,y:5.35,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"terminal-4",type:"terminal4",x:10.8,y:1.55,z:1.48,prompt:"E — НАЖАТЬ 4"},
 {id:"note-3",type:"note3",x:13.35,y:4.2,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"vase",type:"vase",x:17.1,y:3.75,z:1.35,prompt:"E — ОСМОТРЕТЬ ВАЗУ"},
 {id:"note-4",type:"note4",x:19.35,y:4.1,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"note-5",type:"note5",x:3.58,y:12.2,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"tetris",type:"tetris",x:27.35,y:13.1,z:1.48,prompt:"E — ИГРАТЬ В TETRIS"},
 {id:"note-6",type:"note6",x:34.5,y:11.55,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"note-7",type:"note7",x:34.5,y:18.55,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"note-8",type:"note8",x:38.35,y:20.0,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"note-9",type:"note9",x:34.5,y:22.35,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"note-10",type:"note10",x:22.58,y:20.1,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"terminal-2",type:"terminal2",x:16.8,y:18.55,z:1.48,prompt:"E — ВВЕСТИ ПАРОЛЬ"},
 {id:"note-11",type:"note11",x:16.8,y:22.35,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"note-12",type:"note12",x:6.58,y:20.2,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"ada-echo",type:"ada-repeat",x:7.7,y:27.5,z:1.30,prompt:"E — ПОГОВОРИТЬ С АДОЙ"},
 {id:"note-14",type:"note14",x:2.58,y:27.2,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"note-13",type:"note13",x:10.0,y:32.55,z:1.48,prompt:"E — ПРОЧИТАТЬ ЗАПИСКУ"},
 {id:"terminal-3",type:"terminal3",x:18.35,y:34.2,z:1.48,prompt:"E — ПРОВЕРИТЬ ЦЕЛОСТНОСТЬ"},
 {id:"note-15",type:"note15",x:2.58,y:34.5,z:1.48,prompt:"E — ПРОЧИТАТЬ ПОСЛЕДНЮЮ ЗАПИСКУ"},
 {id:"ada-echo",type:"ada-final",x:10.5,y:34.5,z:1.30,prompt:"E — ПОГОВОРИТЬ С АДОЙ"},
 {id:"door-return",type:"endingdoor",choice:"life",x:6.45,y:35.75,z:1.38,prompt:"E — ВЕРНУТЬСЯ"},
 {id:"door-stay",type:"endingdoor",choice:"stay",x:14.45,y:35.75,z:1.38,prompt:"E — ОСТАТЬСЯ"}
];
export function isSolid(x,y){
 const cellX=Math.floor(x),cellY=Math.floor(y);
 if(cellY<0||cellY>=MAP.length||cellX<0||cellX>=MAP[0].length)return true;
 if(MAP[cellY][cellX]!==".")return true;
 if(adaCollision&&Math.abs(x-adaCollision.x)<.31&&Math.abs(y-adaCollision.y)<.31)return true;
 return PLAYER_COLLISIONS.some(a=>x>=a.minX&&x<=a.maxX&&y>=a.minY&&y<=a.maxY);
}
