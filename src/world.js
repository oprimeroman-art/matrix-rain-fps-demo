import { PLAN } from "./layout.js?v=polish6";
export { PLAN };
// DEAD NODE — authored scene layout. Coordinates are metres.
export const ROOM_HEIGHT=2.8;
export const EYE_HEIGHT=1.68;
const WIDTH=64,HEIGHT=64;
const grid=Array.from({length:HEIGHT},()=>Array(WIDTH).fill("#"));
function room(x,y,w,h,kind="."){
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j][i]=kind;
}

// 01 — waking room; 02 — terminal; 03 — mother's room; 04 — Jack's office.
room(1,1,8,7);
room(11,1,9,8);
room(22,1,10,9);
room(34,1,11,9);
// 05 — archive and Tetris.
room(34,12,13,10);
// 06 — childhood yard: floor only, no enclosing walls or ceiling.
room(48,12,16,14,"o");
// 07 — adult apartment; 08 — Ada's kitchen; 09 — server room.
room(48,28,13,10);
room(34,28,12,9);
room(20,28,11,9);
// 10 — long rain/crosswalk corridor.
room(1,41,30,5);
// 11 — doorless chamber; 12 — hospital/realisation room; 13 — final room.
room(34,40,11,10);
room(47,40,9,10);
room(47,52,15,10);

// Small recesses and clipped corners break the repeated box silhouette without
// changing any story boundary or the positions of connecting passages.
for(const [x,y] of [[1,1],[8,1],[11,1],[19,8],[22,9],[31,1],[34,1],
 [44,9],[34,21],[46,12],[48,28],[60,37],[34,28],[45,36],
 [20,28],[30,36],[34,40],[44,49],[47,40],[55,49],[47,61],[61,52]])grid[y][x]="#";
// A separate, undecorated March room; its door opens after the Sunday memory.
for(let y=28;y<38;y++)grid[y][55]="#";
export const LOCATIONS=[
 {id:"wake",bounds:[1,1,9,8]}, {id:"terminal",bounds:[11,1,20,9]},
 {id:"mother",bounds:[22,1,32,10]}, {id:"office",bounds:[34,1,45,10]},
 {id:"archive",bounds:[34,12,47,22]}, {id:"yard",bounds:[48,12,64,26]},
 {id:"apartment",bounds:[48,28,61,38]}, {id:"kitchen",bounds:[34,28,46,37]},
 {id:"server",bounds:[20,28,31,37]}, {id:"rain",bounds:[1,41,31,46]},
 {id:"doorless",bounds:[34,40,45,50]}, {id:"hospital",bounds:[47,40,56,50]},
 {id:"final",bounds:[47,52,62,62]}
];
export function locationAt(x,y){return LOCATIONS.find(r=>x>=r.bounds[0]&&y>=r.bounds[1]&&x<r.bounds[2]&&y<r.bounds[3])?.id||"passage";}

// Every connection is initially closed. The story opens these passages.
export const GATES={
  startTerminal:[[9,4],[10,4]],
  terminalMother:[[20,4],[21,4]],
  motherOffice:[[32,5],[33,5]],
  officeArchive:[[39,10],[39,11]],
  archiveYard:[[47,16],[47,17]],
  yardApartment:[[54,26],[54,27]],
  apartmentKitchen:[[46,33],[47,33]],
  apartmentMemory:[[55,34],[55,35]],
  kitchenServer:[[31,33],[32,33],[33,33]],
  serverRain:[[25,37],[25,38],[25,39],[25,40]],
  rainDoorless:[[31,43],[32,43],[33,43]],
  doorlessHospital:[[45,44],[46,44]],
  hospitalFinal:[[51,50],[52,50],[51,51],[52,51]]
};
export function setTile(x,y,open){
  if(!grid[y]||x<0||x>=WIDTH)return;
  grid[y][x]=open?".":"#";
  MAP[y]=grid[y].join("");
}
export const MAP=grid.map(row=>row.join(""));
export const PLAYER_START={x:2.55,y:4.35,angle:0};

const furniture=[];
const collisionAreas=[];
export const PLACEMENTS=[];
function addBox(id,x,y,width,depth,z0,z1,kind="surface"){
  const b={id,x,y,width,depth,z0,z1,kind,minX:x-width/2,maxX:x+width/2,minY:y-depth/2,maxY:y+depth/2};
  furniture.push(b);return b;
}
function addCollision(x,y,width,depth){
  collisionAreas.push({visible:true,minX:x-width/2,maxX:x+width/2,minY:y-depth/2,maxY:y+depth/2});
}
function addChair(id,x,y,s=1,facing="north"){
  const w=.68*s,d=.66*s;
  addBox(id+"-seat",x,y,w,d,.43,.50);
  const side=facing==="east"||facing==="west";
  const bx=side?x+(facing==="east"?-.27:.27)*s:x;
  const by=side?y:y+(facing==="north"?.27:-.27)*s;
  addBox(id+"-back",bx,by,side?.11*s:w,side?d:.11*s,.48,.98*s);
  for(const dx of [-.24,.24])for(const dy of [-.23,.23])addBox(id+"-leg",x+dx*s,y+dy*s,.045*s,.045*s,0,.44);
  addCollision(x,y,w,d);
}
function addDesk(id,x,y,w=1.5,d=.75){
  addBox(id+"-top",x,y,w,d,.70,.77);
  for(const dx of [-w/2+.12,w/2-.12])for(const dy of [-d/2+.12,d/2-.12])addBox(id+"-leg",x+dx,y+dy,.05,.05,0,.70);
  addCollision(x,y,w,d);
}
function addCabinet(id,x,y,w=.82,d=.65,h=1.8){
  addBox(id+"-body",x,y,w,d,0,h);
  for(let i=0;i<3;i++)addBox(id+"-drawer-"+i,x,y+d/2+.015,w*.82,.025,.34+i*.34,.58+i*.34,"screen");
  addCollision(x,y,w+.08,d+.08);
}
function addShelf(id,x,y,w=1.1,d=.32,h=1.8){
  addBox(id+"-back",x,y-d/2+.035,w,.07,0,h);
  for(const z of [.32,.78,1.24,1.7])if(z+.14<=h+.001)addBox(id+"-shelf-"+z,x,y,w,d,.08+z,.14+z);
  for(const dx of [-w/2+.06,w/2-.06])addBox(id+"-side-"+dx,x+dx,y,.08,d,h*.0,h);
  for(let i=0;i<4;i++)addBox(id+"-book-"+i,x-w*.32+i*w*.2,y+.025,.11,.16,.46,.72+(i%2)*.05,"screen");
  addCollision(x,y,w+.06,d+.08);
}
function addTable(id,x,y,w=1.35,d=.75){
  addBox(id+"-top",x,y,w,d,.70,.77);
  for(const dx of [-w/2+.10,w/2-.10])for(const dy of [-d/2+.10,d/2-.10])addBox(id+"-leg",x+dx,y+dy,.055,.055,0,.70);
  addCollision(x,y,w,d);
}
function addSofa(id,x,y,w=1.75){
  addBox(id+"-seat",x,y,w,.68,.42,.56);
  addBox(id+"-back",x,y-.27,w,.14,.52,1.04);
  addBox(id+"-arm-a",x-w/2+.07,y,.14,.68,.45,.84);
  addBox(id+"-arm-b",x+w/2-.07,y,.14,.68,.45,.84);
  addCollision(x,y,w,.76);
}
function addVase(id,x,y){
  cylinder(id+"-foot",x,y,.125,.77,.84);
  cylinder(id+"-body",x,y,.17,.84,1.13);
  cylinder(id+"-shoulder",x,y,.135,1.13,1.23);
  cylinder(id+"-neck",x,y,.07,1.23,1.37);
  cylinder(id+"-rim",x,y,.10,1.35,1.40);
  for(const dx of [-.09,0,.09])addBox(id+"-stem-"+dx,x+dx,y,.025,.025,1.38,1.72,"screen");
}
function addCup(id,x,y){
  cylinder(id+"-base",x,y,.09,.78,.82);
  cylinder(id+"-body",x,y,.10,.82,1.02);
  addBox(id+"-handle",x+.13,y,.09,.12,.86,.97);
}
function addPhone(id,x,y){
  addBox(id+"-base",x,y,.31,.24,.77,.91);
  cylinder(id+"-dial",x,y,.075,.91,.94,"screen");
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;cylinder(id+"-dial-hole-"+i,x+Math.cos(a)*.05,y+Math.sin(a)*.05,.012,.94,.948);}
  addBox(id+"-handset",x,y-.015,.36,.075,.94,1.02);
  addBox(id+"-cord",x+.19,y+.08,.035,.20,.79,.83);
}
function addLamp(id,x,y){
  addBox(id+"-base",x,y,.32,.32,.02,.10);
  addBox(id+"-stem",x,y,.055,.055,.1,1.35);
  addBox(id+"-shade",x,y,.42,.42,1.34,1.65,"screen");
}
function addPlant(id,x,y){
  addBox(id+"-pot",x,y,.36,.36,0,.38);
  addBox(id+"-leaves",x,y,.55,.55,.38,1.0,"screen");
}
function addWallFrame(id,x,y,w=.9,h=.65){
  addBox(id+"-frame",x,y,w,.07,1.0,1.0+h);
  const side=grid[Math.floor(y-.6)]?.[Math.floor(x)]==="#"?1:-1;
  addBox(id+"-image",x,y+side*.05,w*.78,.025,1.08,1.0+h*.82,"screen");
}
function addMonitor(id,x,y,w=.62,h=.42,orientation="south"){
  // One assembly. The foot rests exactly on the .77m desktop, the column
  // meets the casing, and a separate inset glass face sits outside the case.
  const side=orientation==="south"?1:-1;
  addBox(id+"-foot",x,y,.28,.22,.77,.795);
  addBox(id+"-stand",x,y,.065,.065,.795,1.005);
  addBox(id+"-case",x,y,w,.10,1.00,1.00+h);
  addBox(id+"-screen",x,y+side*.056,w-.045,.012,1.025,1.00+h-.025,"screen");
}
export const WORKSTATIONS=[];
function workstation({id,x,y,w,d,monitors=1,keysX=x}){
 addDesk(id,x,y,w,d);
 const monitorY=y-d/2+.21;
 const screens=[];
 for(let i=0;i<monitors;i++){
  const mx=x+(i-(monitors-1)/2)*.80;
  const screenId=id+"-display-"+i;
  addMonitor(screenId,mx,monitorY,.66,.46);screens.push(screenId);
 }
 keyboard(id+"-keyboard",keysX,y+d/2-.15,.77);
 const mouseX=Math.min(x+w/2-.14,keysX+.48);
 addBox(id+"-mouse-mat",mouseX,y+d/2-.17,.25,.23,.772,.777);
 cylinder(id+"-mouse",mouseX,y+d/2-.17,.055,.777,.815);
 WORKSTATIONS.push({id,x,y,w,d,monitors:screens,keyboard:id+"-keyboard"});
 return screens;
}
function addServerRack(id,x,y,h=2.0){
  addBox(id+"-body",x,y,.68,.76,0,h);
  for(let z=.25;z<h-.12;z+=.34){
    addBox(id+"-slot",x,y+.39,.52,.025,z,z+.10,"screen");
    addBox(id+"-led",x+.20,y+.41,.055,.025,z+.03,z+.075,"screen");
  }
  addCollision(x,y,.76,.84);
}
function addBed(id,x,y,w=2.1,d=1.05){
  addBox(id+"-base",x,y,w,d,.30,.48);
  addBox(id+"-mattress",x,y,w-.10,d-.10,.48,.65);
  addBox(id+"-pillow",x-w*.32,y,.48,.65,.65,.78);
  for(const dx of [-w/2+.12,w/2-.12])for(const dy of [-d/2+.12,d/2-.12])addBox(id+"-leg",x+dx,y+dy,.07,.07,0,.30);
  addCollision(x,y,w,d);
}
function addPortal(id,x,y,kind){
  addBox(id+"-field",x,y,1.05,.075,.08,2.38,kind);
  addBox(id+"-left",x-.58,y,.09,.13,0,2.48,kind);
  addBox(id+"-right",x+.58,y,.09,.13,0,2.48,kind);
  addBox(id+"-top",x,y,1.25,.13,2.38,2.49,kind);
}
function addCrosswalk(x,y){
  for(let i=0;i<7;i++)addBox("crosswalk-stripe-"+i,x-2.1+i*.7,y,.38,2.2,.018,.045,"screen");
}
function addSwingSet(id,x,y){
  // Two A-frames, top beam, chains and seats.
  for(const dx of [-1.35,1.35]){
    addBox(id+"-leg-a-"+dx,x+dx-.28,y,.075,.075,0,2.25);
    addBox(id+"-leg-b-"+dx,x+dx+.28,y,.075,.075,0,2.25);
    addBox(id+"-foot-"+dx,x+dx,y,.78,.20,.03,.10);
  }
  addBox(id+"-top",x,y,3.0,.10,2.18,2.30);
  for(const dx of [-.70,.70]){
    addBox(id+"-chain-a-"+dx,x+dx,y-.08,.035,.035,.72,2.18);
    addBox(id+"-chain-b-"+dx,x+dx,y+.08,.035,.035,.72,2.18);
    addBox(id+"-seat-"+dx,x+dx,y,.54,.32,.66,.75,"screen");
  }
  addCollision(x,y,3.0,.28);
}
function addSlide(id,x,y){
  // A stepped platform and sloping-looking segmented chute.
  addBox(id+"-platform",x,y-.62,1.1,.82,1.30,1.48);
  for(let i=0;i<4;i++)addBox(id+"-step-"+i,x-.35,y-.35+i*.25,.62,.22,.22+i*.24,.34+i*.24);
  for(let i=0;i<5;i++){
    const z=1.25-i*.22, yy=y+.05+i*.35;
    addBox(id+"-chute-"+i,x,yy,1.0,.39,z,z+.10,"screen");
    addBox(id+"-rail-a-"+i,x-.52,yy,.07,.42,z,z+.20);
    addBox(id+"-rail-b-"+i,x+.52,yy,.07,.42,z,z+.20);
  }
  addCollision(x,y+.25,1.18,2.3);
}
function addClimber(id,x,y){
  for(const dx of [-.85,.85])addBox(id+"-upright-"+dx,x+dx,y,.08,.08,0,2.05);
  for(const z of [.55,1.0,1.45,1.9])addBox(id+"-rung-"+z,x,y,1.78,.08,z,z+.07);
  for(const dx of [-.85,.85])addBox(id+"-foot-"+dx,x+dx,y,.24,.34,0,.08);
  addCollision(x,y,1.9,.22);
}
function addBench(id,x,y,w=1.35){
  addBox(id+"-seat",x,y,w,.42,.43,.52);
  addBox(id+"-back",x,y-.22,w,.10,.52,.98);
  for(const dx of [-w/2+.12,w/2-.12])addBox(id+"-leg",x+dx,y,.07,.07,.05,.43);
  addCollision(x,y,w,.52);
}

function cylinder(id,x,y,r,z0,z1,kind="surface",sides=12){
 const b=addBox(id,x,y,r*2,r*2,z0,z1,kind);b.shape="cylinder";b.sides=sides;return b;
}
function beam(id,a,b,r=.025,kind="surface"){
 const o=addBox(id,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(a[0]-b[0])+r*2,Math.abs(a[1]-b[1])+r*2,Math.min(a[2],b[2]),Math.max(a[2],b[2]),kind);
 o.shape="beam";o.ends=[a,b];o.radius=r;return o;
}
function keyboard(id,x,y,z=.78){
 addBox(id+"-tray",x,y,.55,.18,z,z+.025);
 for(let row=0;row<3;row++)for(let col=0;col<10;col++)addBox(id+"-key-"+row+"-"+col,x-.24+col*.052,y-.057+row*.052,.035,.034,z+.025,z+.04,"screen");
}
function picture(id,x,y,z=1.5){
 addBox(id+"-border",x,y,.32,.045,z,z+.26);
 addBox(id+"-face",x,y+.026,.26,.012,z+.03,z+.23,"screen");
}
function cable(id,points){for(let i=1;i<points.length;i++)beam(id+"-"+i,points[i-1],points[i],.012);}
function radiator(id,x,y){
 for(let i=0;i<9;i++)addBox(id+"-fin-"+i,x+i*.10,y,.055,.18,.25,.78);
 beam(id+"-pipe",[x-.13,y,.3],[x+.95,y,.3],.025);
}
function clock(id,x,y,z=1.65){
 cylinder(id,x,y,.20,z,z+.04); // Face mounted horizontally on a small side table.
 beam(id+"-minute",[x,y,z+.045],[x,y+.14,z+.045],.009,"screen");
 beam(id+"-hour",[x,y,z+.045],[x-.10,y,z+.045],.012,"screen");
}

// Each complete assembly is built once in local coordinates and then rotated.
// Local +Y is the usable/front side. Details and collisions follow the same turn.
function construct(id,type,w,d){
 switch(type){
 case "computer":case "dualComputer":
  workstation({id,x:0,y:0,w,d,monitors:type==="dualComputer"?2:1,keysX:type==="dualComputer"?-.35:0});break;
 case "chair":addChair(id,0,0,w/.68,"south");break;
 case "tower":addCabinet(id,0,0,w,d,.65);break;
 case "cabinet":case "fridge":addCabinet(id,0,0,w,d,type==="fridge"?1.95:1.75);break;
 case "shelf":addShelf(id,0,0,w,d,1.9);break;
 case "rack":
  addServerRack(id,0,0,2.1);
  for(let i=0;i<5;i++)cable(id+"-patch-"+i,[[-.2,.40,.35+i*.30],[-.2,.47,.28+i*.30],[.2,.47,.28+i*.30],[.2,.40,.35+i*.30]]);
  break;
 case "vaseTable":addTable(id,0,0,w,d);addVase(id+"-vase",0,0);break;
 case "mugTable":
  addTable(id,0,0,w,d);addCup(id+"-mug",0,0);
  {const b=furniture.find(b=>b.id===id+"-mug-handle");b.width=.035;b.minX=b.x-.0175;b.maxX=b.x+.0175;b.z1=.89;}
  break;
 case "phoneTable":addTable(id,0,0,w,d);addPhone(id+"-phone",0,0);break;
 case "backupTable":
  addTable(id,0,0,w,d);addBox(id+"-drive",0,0,.38,.30,.77,.98);
  for(let i=0;i<3;i++)addBox(id+"-port-"+i,-.12+i*.12,.16,.06,.025,.85,.89,"screen");break;
 case "printerTable":
  addTable(id,0,0,w,d);addBox(id+"-printer",0,0,.65,.48,.77,1.10);
  addBox(id+"-slot",0,.25,.46,.025,.97,1.01,"screen");
  for(let i=0;i<3;i++)addBox(id+"-paper-"+i,0,.29,.38,.18,1.01+i*.01,1.017+i*.01);break;
 case "bookTable":addTable(id,0,0,w,d);addBox(id+"-book",0,0,.45,.30,.77,.80);break;
 case "sofa":addSofa(id,0,0,w);addBox(id+"-cushion",w*.25,0,.4,.45,.56,.67);break;
 case "lamp":addLamp(id,0,0);break;
 case "plant":addPlant(id,0,0);break;
 case "frame":case "wallClock":case "arcadeWall":
  addBox(id+"-frame",0,0,w,d,1.0,type==="arcadeWall"?2.05:1.65);
  addBox(id+"-face",0,d/2+.01,w-.05,.015,1.03,type==="arcadeWall"?2.02:1.62,"screen");
  if(type==="wallClock"){
   beam(id+"-minute",[0,d/2+.025,1.32],[0,d/2+.025,1.53],.012,"screen");
   beam(id+"-hour",[0,d/2+.025,1.32],[.13,d/2+.025,1.27],.012,"screen");
  }break;
 case "emptyWall":addBox(id+"-plane",0,0,w,d,0,ROOM_HEIGHT,"blank-wall");break;
 case "kitchen":
  addBox(id+"-counter",0,0,w,d,.86,.92);
  for(let x=-3;x<=3;x++){
   addBox(id+"-lower-"+x,x,-.02,.92,.68,.06,.86);
   addBox(id+"-upper-"+x,x,-.20,.92,.34,1.5,2.2);
   addBox(id+"-handle-"+x,x,.335,.25,.025,.68,.71,"screen");
  }
  addBox(id+"-sink",-2,0,.80,.48,.92,.94,"screen");
  beam(id+"-tap",[-2,-.25,.94],[-2,-.25,1.20],.03);
  beam(id+"-spout",[-2,-.25,1.20],[-2,-.05,1.20],.03);
  addBox(id+"-stove",1,0,.9,.56,.92,.96);
  for(const x of [.78,1.22])for(const y of [-.14,.14])cylinder(id+"-burner-"+x+"-"+y,x,y,.09,.96,.985,"screen");
  cylinder(id+"-pot",.78,-.14,.13,.985,1.23);
  cylinder(id+"-pot-lid",.78,-.14,.145,1.23,1.25);
  cylinder(id+"-kettle",2.45,0,.17,.92,1.23);
  beam(id+"-kettle-spout",[2.60,0,1.08],[2.78,0,1.19],.04);
  for(let i=0;i<3;i++)cylinder(id+"-plate-"+i,0,0,.18,.92+i*.025,.94+i*.025);
  addBox(id+"-towel",2.4,.37,.45,.025,.47,.88,"screen");break;
 case "swings":
  addSwingSet(id,0,0);
  for(const x of [-1.35,1.35]){
   beam(id+"-a-"+x,[x,-.65,0],[x,0,2.22],.045);
   beam(id+"-b-"+x,[x,.65,0],[x,0,2.22],.045);
  }break;
 case "slide":
  addSlide(id,0,0);
  for(const x of [-.45,.45]){
   beam(id+"-support-"+x,[x,-.7,0],[x,-.7,1.5],.04);
   beam(id+"-rail-"+x,[x,0,1.65],[x,1.65,.48],.035);
  }break;
 case "climber":addClimber(id,0,0);break;
 case "sandbox":
  addBox(id+"-sand",0,0,w,d,.02,.10);
  for(const y of [-d/2,d/2])addBox(id+"-edge-"+y,0,y,w,.09,.10,.27);
  for(const x of [-w/2,w/2])addBox(id+"-edge-"+x,x,0,.09,d,.10,.27);
  cylinder(id+"-bucket",.45,.15,.12,.10,.35);break;
 case "bench":case "memoryBench":
  addBench(id,0,0,w);
  if(type==="memoryBench")addBox(id+"-token",0,0,.22,.14,.53,.58,"screen");break;
 case "chalk":
  for(const x of [-.9,.9])beam(id+"-post-"+x,[x,0,0],[x,0,1.2],.035);
  addBox(id+"-frame",0,0,w,.08,1.0,2.0);
  addBox(id+"-face",0,.05,w-.1,.015,1.08,1.92,"screen");
  for(const x of [-.32,.32])beam(id+"-v-"+x,[x,.065,1.13],[x,.065,1.86],.015);
  for(const z of [1.37,1.63])beam(id+"-h-"+z,[-.93,.065,z],[.93,.065,z],.015);
  beam(id+"-x-a",[1.2,.06,1.25],[1.5,.06,1.55],.02,"screen");
  beam(id+"-x-b",[1.2,.06,1.55],[1.5,.06,1.25],.02,"screen");break;
 case "streetLamp":addStreetLight(id,0,0);break;
 case "ball":cylinder(id,0,0,.15,0,.30,"screen");break;
 case "crate":addBox(id,0,0,w,d,0,.55);break;
 case "speaker":addBox(id,0,0,w,d,1.72,2.12,"screen");break;
 case "bollard":cylinder(id,0,0,.11,0,.88);break;
 case "sign":
  cylinder(id+"-post",0,0,.035,0,1.85);
  addBox(id+"-plate",0,0,w,.055,1.55,2.05,"screen");break;
 case "crosswalk":addCrosswalk(0,0);break;
 case "inlay":addBox(id,0,0,w,d,.012,.025,"screen");break;
 case "bed":
  addBed(id,0,0,w,d);
  addBox(id+"-headboard",-w/2+.04,0,.08,d,.3,1.05);
  for(const y of [-d/2,d/2]){
   beam(id+"-rail-"+y,[-.6,y,.85],[.6,y,.85],.025);
   for(const x of [-.6,.6])beam(id+"-post-"+x+"-"+y,[x,y,.55],[x,y,.85],.022);
  }break;
 case "medicalMonitor":addTable(id,0,0,w,d);addMonitor(id+"-display",0,-.12,.62,.48);break;
 case "integrity":addTable(id,0,0,w,d);addBox(id+"-console",0,0,w-.1,d-.1,.77,1.12,"screen");break;
 case "iv":
  cylinder(id+"-base",0,0,.20,0,.08);cylinder(id+"-pole",0,0,.025,.08,2.15);
  beam(id+"-hook",[0,0,2.13],[.22,0,2.13],.02);
  addBox(id+"-bag",.18,0,.18,.12,1.72,2.05,"screen");break;
 case "oxygen":cylinder(id,0,0,.17,0,1.2);cylinder(id+"-valve",0,0,.06,1.2,1.34);break;
 case "lifePortal":case "stayPortal":addPortal(id,0,0,type==="lifePortal"?"portal-white":"portal-green");break;
 }
}
function addStreetLight(id,x,y){
 cylinder(id+"-base",x,y,.18,0,.12);cylinder(id+"-pole",x,y,.045,.12,2.65);
 addBox(id+"-head",x,y,.48,.25,2.65,2.78,"screen");
}
const mounted=new Set(["frame","wallClock","arcadeWall","emptyWall","speaker","lifePortal","stayPortal","inlay","crosswalk"]);
for(const scene of PLAN)for(const [id,type,label,x,y,facing,w,d] of scene.objects){
 const first=furniture.length,cfirst=collisionAreas.length,wfirst=WORKSTATIONS.length;
 construct(id,type,w,d);
 const angle={south:0,west:Math.PI/2,north:Math.PI,east:-Math.PI/2}[facing];
 const c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle));
 const point=p=>[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c,p[2]];
 for(const b of furniture.slice(first)){
  const p=point([b.x,b.y,0]);b.x=p[0];b.y=p[1];b.owner=id;
  if(s)[b.width,b.depth]=[b.depth,b.width];
  b.minX=b.x-b.width/2;b.maxX=b.x+b.width/2;b.minY=b.y-b.depth/2;b.maxY=b.y+b.depth/2;
  if(b.ends)b.ends=b.ends.map(point);
 }
 for(const a of collisionAreas.slice(cfirst)){
  const p=point([(a.minX+a.maxX)/2,(a.minY+a.maxY)/2,0]);
  const aw=a.maxX-a.minX,ad=a.maxY-a.minY;
  a.minX=p[0]-(s?ad:aw)/2;a.maxX=p[0]+(s?ad:aw)/2;
  a.minY=p[1]-(s?aw:ad)/2;a.maxY=p[1]+(s?aw:ad)/2;a.owner=id;
 }
 for(const a of WORKSTATIONS.slice(wfirst)){a.x=x;a.y=y;if(s)[a.w,a.d]=[a.d,a.w];a.facing=facing;}
 const parts=furniture.slice(first);
 const bounds={minX:Math.min(...parts.map(b=>b.minX)),maxX:Math.max(...parts.map(b=>b.maxX)),minY:Math.min(...parts.map(b=>b.minY)),maxY:Math.max(...parts.map(b=>b.maxY))};
 const record={id,type,label,x,y,facing,w:s?d:w,d:s?w:d,room:scene.room,...bounds};PLACEMENTS.push(record);
 // Floor-standing assemblies always have collision, including cylinders,
 // lamps, poles and thin equipment that the old size heuristic skipped.
 if(!mounted.has(type)){
  addCollision((bounds.minX+bounds.maxX)/2,(bounds.minY+bounds.maxY)/2,bounds.maxX-bounds.minX,bounds.maxY-bounds.minY);collisionAreas.at(-1).owner=id;
 }
}
// Weather and cables are scene dressing, never invisible floor obstacles.
for(let i=0;i<88;i++){
 const x=2+(i*7.31)%28,y=41.4+(i*1.73)%4.1,z=(i*.417)%2.6;
 addBox("road-rain-"+i,x,y,.007,.007,z,z+.13,"weather");
}
export function setMemoryVisible(prefix,visible){
 for(const b of furniture)if(b.id.startsWith(prefix)||b.owner===prefix)b.visible=visible;
 for(const c of collisionAreas)if(c.owner===prefix)c.visible=visible;
}
function physical(id,suffix){
 const p=furniture.find(p=>p.id===id+suffix);if(!p)throw Error("Missing scene object: "+id+suffix);
 return {x:p.x,y:p.y,z:(p.z0+p.z1)/2};
}
export const ANCHORS={
 computer:physical("jack-desk","-display-0-screen"),snake:physical("snake-wall","-face"),
 terminal:physical("node04-console","-display-0-screen"),vase:physical("mother-table","-vase-body"),
 backup:physical("backup-side-table","-drive"),tetris:physical("tetris-station","-display-0-screen"),
 yard:physical("yard-chalk","-face"),phone:physical("adult-phone-table","-phone-handset"),
 march:physical("march-empty-wall","-plane"),mug:physical("ada-kitchen-table","-mug-body"),
 speaker:physical("server-speaker",""),serverlog:physical("server-console","-display-0-screen"),
 crosswalk:{x:14.4,y:43.2,z:.04},memory:physical("doorless-bench","-token"),
 monitor:physical("coma-monitor-cart","-display-screen"),integrity:physical("integrity-trolley","-console"),
 finalphone:physical("final-phone-table","-phone-handset")
};

// Diegetic labels are on the lintels; their words match the final action hints.
addBox("life-door-label",50.5,61.68,3.6,.025,2.50,2.78,"label-life");
addBox("stay-door-label",58.2,61.68,3.6,.025,2.50,2.78,"label-stay");

// Ada is one persistent mesh moved between authored scene marks.
const ada={id:"ada-echo",visual:"echo",x:6.15,y:4.35,facing:[-1,0],title:"АДА",body:"",visible:true};
let adaCollision={x:ada.x,y:ada.y};
export function moveAda(x,y){
  adaCollision={x,y};ada.x=x;ada.y=y;ada.visible=true;
}
export function hideAda(){ada.visible=false;adaCollision=null;}
export const NOTES=[ada];

// All story memories are triggered by physical scene objects, never by wall cards.
const interaction=(id,type,anchor)=>({id,type,...anchor,prompt:"E — ДЕЙСТВИЕ"});
export const INTERACTABLES=[
 interaction("ada-presence","ada",{x:ada.x,y:ada.y,z:1.3}),
 interaction("jack-computer","thought1",ANCHORS.computer),interaction("snake-screen","snake",ANCHORS.snake),
 interaction("node04-terminal","terminal4",ANCHORS.terminal),interaction("mother-vase","vase",ANCHORS.vase),
 interaction("backup-drive","backup",ANCHORS.backup),interaction("tetris-screen","tetris",ANCHORS.tetris),
 interaction("yard-chalk-game","yard",ANCHORS.yard),interaction("adult-sunday-phone","phone1",ANCHORS.phone),
 interaction("march-empty-wall","chair",{...ANCHORS.march,z:1.35}),interaction("adult-last-phone","phone2",ANCHORS.phone),
 interaction("ada-kitchen-mug","mug",ANCHORS.mug),interaction("server-speaker","speaker",ANCHORS.speaker),
 interaction("server-journal","serverlog",ANCHORS.serverlog),interaction("rain-crosswalk","crosswalk",ANCHORS.crosswalk),
 interaction("doorless-memory","note14",ANCHORS.memory),interaction("coma-monitor","monitor",ANCHORS.monitor),
 interaction("integrity-console","integrity",ANCHORS.integrity),interaction("final-phone","finalphone",ANCHORS.finalphone),
 {...interaction("door-return","endingdoor",{x:50.5,y:61.78,z:1.35}),choice:"life"},
 {...interaction("door-stay","endingdoor",{x:58.2,y:61.78,z:1.35}),choice:"stay"}
];
export const FURNITURE=furniture;
export const PLAYER_COLLISIONS=collisionAreas;
export function isSolid(x,y){
  const cx=Math.floor(x),cy=Math.floor(y);
  if(cy<0||cy>=MAP.length||cx<0||cx>=MAP[0].length)return true;
  const cell=MAP[cy][cx];
  if(cell!=="."&&cell!=="o")return true;
  if(adaCollision&&Math.abs(x-adaCollision.x)<.31&&Math.abs(y-adaCollision.y)<.31)return true;
  return PLAYER_COLLISIONS.some(a=>a.visible!==false&&x>=a.minX&&x<=a.maxX&&y>=a.minY&&y<=a.maxY);
}
