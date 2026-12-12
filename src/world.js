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
function addBox(id,x,y,width,depth,z0,z1,kind="surface"){
  const b={id,x,y,width,depth,z0,z1,kind,minX:x-width/2,maxX:x+width/2,minY:y-depth/2,maxY:y+depth/2};
  furniture.push(b);return b;
}
function addCollision(x,y,width,depth){
  collisionAreas.push({visible:true,minX:x-width/2,maxX:x+width/2,minY:y-depth/2,maxY:y+depth/2});
}
function addChair(id,x,y,s=1){
  const w=.68*s,d=.66*s;
  addBox(id+"-seat",x,y,w,d,.43,.50);
  addBox(id+"-back",x-.27*s,y,.11*s,d,.48,.98*s);
  for(const dx of [-.24,.24])for(const dy of [-.23,.23])addBox(id+"-leg",x+dx*s,y+dy*s,.045*s,.045*s,0,.44);
  addCollision(x,y,w,d);
}
function addDesk(id,x,y,w=1.5,d=.75){
  addBox(id+"-top",x,y,w,d,.70,.77);
  for(const dx of [-w/2+.12,w/2-.12])for(const dy of [-d/2+.12,d/2-.12])addBox(id+"-leg",x+dx,y+dy,.05,.05,0,.70);
  addBox(id+"-monitor",x+w*.22,y-d*.18,.34,.12,.79,1.28,"screen");
  addBox(id+"-monitor-stand",x+w*.22,y-d*.18,.08,.08,.77,.82);
  addCollision(x,y,w,d);
}
function addCabinet(id,x,y,w=.82,d=.65,h=1.8){
  addBox(id+"-body",x,y,w,d,0,h);
  for(let i=0;i<3;i++)addBox(id+"-drawer-"+i,x-w/2-.025,y,.055,d*.82,.34+i*.34,.58+i*.34,"screen");
  addCollision(x,y,w+.08,d+.08);
}
function addShelf(id,x,y,w=1.1,d=.32,h=1.8){
  addBox(id+"-back",x,y,w,.07,0,h);
  for(const z of [.32,.78,1.24,1.7])addBox(id+"-shelf-"+z,x,y,w,d,.08+z,.14+z);
  for(const dx of [-w/2+.06,w/2-.06])addBox(id+"-side-"+dx,x+dx,y,.08,d,h*.0,h);
  for(let i=0;i<4;i++)addBox(id+"-book-"+i,x-w*.32+i*w*.2,y-.04,.11,.16,.46,.80+(i%2)*.08,"screen");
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
function addMonitor(id,x,y,w=.42,h=.30){
  addBox(id+"-screen",x,y,w,.10,.92,.92+h,"screen");
  addBox(id+"-stand",x,y,.07,.08,.78,.93);
  addBox(id+"-foot",x,y,.24,.16,.76,.80);
}
function addServerRack(id,x,y,h=2.0){
  addBox(id+"-body",x,y,.68,.76,0,h);
  for(let z=.25;z<h-.12;z+=.34){
    addBox(id+"-slot",x-.35,y,.045,.60,z,z+.10,"screen");
    addBox(id+"-led",x+.20,y-.39,.055,.025,z+.03,z+.075,"screen");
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

// 01 — wake-up room: desk, CRT, keyboard, PC tower, chair, shelves and clock.
addDesk("jack-desk",3.35,2.55,2.35,.95);
addBox("jack-keyboard",3.10,3.02,.62,.18,.78,.82,"screen");
addBox("jack-mouse",4.02,3.0,.16,.18,.78,.83);
addCabinet("jack-pc-tower",4.62,2.45,.36,.52,.62);
addChair("jack-chair",3.35,3.75,.90);
addShelf("jack-bookshelf",1.65,5.55,1.05,.35,1.8);
addCabinet("jack-storage",7.25,5.55,.58,.52,1.65);
addWallFrame("jack-wall-clock",2.1,1.12,.46,.46);
addBox("snake-screen-frame",7.05,1.16,1.82,.10,1.00,2.08);
addBox("snake-wall-screen",7.05,1.23,1.65,.025,1.05,2.02,"screen");
addBox("jack-cable-run",4.75,3.10,1.25,.045,.025,.07,"screen");

// 02 — terminal room: console, keypad, service cabinets and cable trunking.
addDesk("node04-console",15.3,4.15,2.15,.92);
addWallFrame("node04-terminal-wall",15.3,1.22,1.65,1.0);
addBox("node04-keypad",14.55,4.10,.28,.24,.78,.86,"screen");
addCabinet("node04-service-a",12.3,6.45,.62,.58,1.75);
addCabinet("node04-service-b",18.4,6.35,.62,.58,1.75);
addWallFrame("node04-warning-panel",17.8,1.25,.8,.5);
addBox("node04-floor-cable",15.2,5.0,1.5,.05,.025,.07,"screen");

// 03 — mother's room: central table and vase, buffet, chairs, flowers and family objects.
addTable("mother-table",27.0,4.85,1.75,.95);
addVase("mother-vase",27.0,4.85);
addChair("mother-chair-a",24.9,4.85,.88);
addChair("mother-chair-b",29.1,4.85,.88);
addCabinet("mother-buffet",24.0,2.25,1.45,.58,1.8);
addShelf("mother-display-shelf",29.8,2.2,1.0,.34,1.7);
addPlant("mother-window-flowers",23.4,7.3);
addWallFrame("mother-family-photo",28.8,9.88,.95,.65);
addLamp("mother-floor-lamp",30.3,6.7);
addBox("mother-rug",27.0,4.85,3.5,2.35,.012,.022,"screen");

// 04 — Jack's office: two monitors, backup drives, books, printer and router.
addDesk("jack-office-desk",39.1,4.25,3.0,1.15);
addMonitor("jack-office-monitor-a",38.35,3.98,.68,.50);
addMonitor("jack-office-monitor-b",39.45,3.98,.68,.50);
addBox("jack-office-keyboard",38.7,4.83,.66,.18,.78,.82,"screen");
addTable("backup-side-table",36.45,4.55,.78,.62);
addBox("backup-drive",36.45,4.55,.38,.30,.77,.98);
addBox("backup-drive-led",36.45,4.38,.06,.025,.91,.95,"screen");
addCabinet("office-tower",41.25,4.35,.40,.62,.70);
addChair("office-chair",39.1,5.95,.92);
addShelf("office-bookshelf",43.0,2.25,1.05,.35,1.9);
addCabinet("office-filing",43.0,7.3,.72,.55,1.8);
addBox("office-printer",35.6,7.1,.72,.52,.0,.82);
addCollision(35.6,7.1,.78,.58);
addBox("office-router",42.1,6.0,.42,.28,.02,.24,"screen");
addWallFrame("office-calendar",35.7,1.25,.65,.75);

// 05 — archive: dense but ordered racks and a dedicated Tetris station.
addServerRack("archive-rack-a",36.0,14.3,2.12);
addServerRack("archive-rack-b",36.0,18.7,2.12);
addShelf("archive-shelf-a",39.0,13.6,1.25,.38,1.9);
addShelf("archive-shelf-b",39.0,19.4,1.25,.38,1.9);
addCabinet("archive-storage",41.2,13.9,.72,.60,1.9);
addDesk("tetris-station",44.2,17.1,1.8,.82);
addBox("tetris-screen",45.82,16.0,.08,1.55,1.0,2.1,"screen");
addChair("tetris-chair",44.2,18.35,.82);
addBox("archive-crates-a",42.0,20.4,.48,.42,0,.55);
addBox("archive-crates-b",42.55,20.4,.48,.42,0,.55);
addBox("archive-floor-cable",40.8,16.0,2.1,.045,.025,.065,"screen");

// 06 — childhood yard: swings, slide, climbing frame, sandbox, bench and chalk game.
addSwingSet("yard-swings",51.5,16.3);
addSlide("yard-slide",59.2,15.7);
addClimber("yard-climber",55.1,21.1);
addBox("yard-sandbox-base",60.0,22.7,2.0,1.55,.03,.14);
for(const [dx,dy,w,d] of [[0,-.76,2.0,.09],[0,.76,2.0,.09],[-.96,0,.09,1.55],[.96,0,.09,1.55]])
  addBox("sandbox-edge-"+dx+"-"+dy,60+dx,22.7+dy,w,d,.12,.34);
for(let i=0;i<4;i++)addBox("sandbox-toy-"+i,59.4+i*.34,22.65,.22,.22,.15,.34+(i%2)*.12,"screen");
addBench("yard-bench",50.4,23.2,1.55);
addStreetLight("yard-lamp",62.1,20.0);
function addStreetLight(id,x,y){
  addBox(id+"-base",x,y,.32,.32,.02,.12);
  addBox(id+"-pole",x,y,.07,.07,.12,2.7);
  addBox(id+"-head",x,y,.55,.28,2.65,2.82,"screen");
}
addBox("chalk-board-frame",55.0,13.4,2.1,.08,1.0,2.0);
addBox("chalk-board-face",55.0,13.34,1.9,.025,1.12,1.86,"screen");
for(const x of [54.55,55.45])addBox("chalk-grid-v-"+x,x,13.30,.035,.035,1.18,1.80);
for(const z of [1.39,1.62])addBox("chalk-grid-h-"+z,55.0,13.30,1.65,.035,z,z+.035);

addBox("yard-hopscotch-a",57.0,24.0,.75,.62,.02,.04,"screen");
addBox("yard-hopscotch-b",57.0,23.25,.75,.62,.02,.04,"screen");

// 07 — adult apartment: sofa, empty armchair, two phones, bookcase, lamp and side tables.
addSofa("adult-sofa",51.3,31.2,2.0);
addTable("adult-coffee-table",54.2,32.8,1.3,.72);
addChair("adult-empty-chair",57.9,32.0,1.0);
addTable("adult-phone-table-sunday",51.0,35.0,.85,.58);
addPhone("adult-phone-sunday",51.0,35.0);
addTable("adult-phone-table-last",57.0,35.0,.85,.58);
addPhone("adult-phone-last",57.0,35.0);
addShelf("adult-bookcase",59.5,29.5,.85,.35,1.9);
addLamp("adult-lamp",49.3,35.2);
addWallFrame("adult-photo-frame",58.4,28.22,.85,.62);
addBox("adult-rug",54.2,33.0,4.6,2.7,.012,.022,"screen");
addCabinet("adult-tv-stand",59.4,33.0,.85,.42,.62);
addWallFrame("adult-tv",55.8,28.22,1.0,.62);

// 08 — Ada's kitchen: continuous counter, fridge, sink, stove, table and chipped mug.
addCabinet("kitchen-fridge",35.5,33.0,.72,.72,1.95);
addBox("kitchen-counter-run",39.4,29.4,6.2,.62,.78,.91);
for(let x=36.5;x<=42.5;x+=1.0)addBox("kitchen-lower-cabinet-"+x,x,29.65,.86,.52,.08,.76);
addBox("kitchen-upper-run",39.4,29.05,5.8,.28,1.42,2.15);
addBox("kitchen-sink",37.2,29.35,.85,.44,.91,.98,"screen");
addBox("kitchen-tap",37.2,29.10,.07,.07,.98,1.28);
addBox("kitchen-stove",41.4,29.35,1.05,.52,.91,.98);
for(const dx of [-.28,.28])for(const dy of [-.14,.14])addBox("kitchen-burner-"+dx+"-"+dy,41.4+dx,29.35+dy,.22,.22,.99,1.03,"screen");
addBox("kitchen-kettle",43.0,29.35,.38,.34,.92,1.30);
addTable("ada-kitchen-table",40.1,33.5,1.55,.86);
addChair("kitchen-chair-a",38.3,33.5,.86);
addChair("kitchen-chair-b",41.9,33.5,.86);
addCup("chipped-mug",40.1,33.5);
addBox("kitchen-towel",43.4,30.0,.48,.05,.82,1.25,"screen");
addWallFrame("kitchen-calendar",35.9,28.25,.62,.48);
addPlant("kitchen-herb-pot",44.1,35.3);

// 09 — server room: racks, diagnostics console and wall speaker.
addServerRack("server-rack-a",22.0,30.8,2.2);
addServerRack("server-rack-b",24.0,30.8,2.2);
addServerRack("server-rack-c",26.0,30.8,2.2);
addDesk("server-console",28.3,34.2,1.8,.82);
addMonitor("server-diagnostic-screen",28.3,34.02,.82,.55);
addBox("ada-speaker",21.6,28.55,.42,.12,1.72,2.12,"screen");
addBox("server-cable-tray",25.0,29.1,5.8,.12,2.35,2.48);
addCabinet("server-spares",29.0,29.3,.58,.58,1.8);

// 10 — rain corridor: long perspective, crosswalk, bollards, lamps and wall panels.
addCrosswalk(14.4,43.2);
addStreetLight("road-lamp-a",4.0,42.0);
addStreetLight("road-lamp-b",28.0,42.0);
for(let i=0;i<7;i++){
  const x=2.0+i*4.0;
  addBox("rain-wall-panel-"+i,x,41.18,.08,.08,.25,2.45,"screen");
}
for(const x of [11.5,17.0])addBox("road-bollard-"+x,x,44.9,.22,.22,0,.88);
addBox("road-drain",20.0,43.2,1.8,.18,.02,.055,"screen");
addBox("road-sign-post",25.5,42.2,.07,.07,0,1.85);
addBox("road-sign",25.5,42.2,.68,.08,1.55,2.05,"screen");

// Rain hangs in the corridor's depth; its short strokes move only in the shader.
for(let i=0;i<88;i++){
 const x=2+(i*7.31)%28,y=41.4+(i*1.73)%4.1,z=(i*.417)%2.6;
 addBox("road-rain-"+i,x,y,.007,.007,z,z+.13,"weather");
}

// 11 — doorless chamber: intentionally sparse; one bench carries the optional memory.
addBench("doorless-bench",36.8,47.0,1.55);
addBox("doorless-memory-token",36.8,47.0,.22,.14,.53,.58,"screen");
addBox("doorless-centre-marker",39.5,45.0,.85,.85,.018,.03,"screen");
addBox("doorless-pillar",42.2,43.0,.18,.18,0,2.35);
addBox("doorless-wall-fragment",35.2,41.0,.9,.08,.0,1.1);

// 12 — realisation room: hospital bed, monitor, IV stand, oxygen and diagnostic console.
addBed("coma-bed",50.7,44.6,2.25,1.15);
addTable("coma-monitor-cart",53.0,43.35,.86,.62);
addMonitor("coma-monitor",53.0,43.35,.68,.52);

addBox("iv-stand-base",48.2,43.2,.35,.35,.03,.10);
addBox("iv-stand-pole",48.2,43.2,.055,.055,.10,2.15);
addBox("iv-fluid-bag",48.2,43.2,.24,.16,1.72,2.05,"screen");
addBox("oxygen-cylinder",54.2,47.4,.32,.32,.0,1.2);
addTable("coma-bedside-table",53.7,46.4,.72,.58);
addTable("integrity-trolley",53.6,48.0,.86,.48);
addBox("integrity-console",53.6,48.0,.72,.28,.77,1.12,"screen");
addWallFrame("coma-room-clock",48.6,40.12,.48,.48);
addBox("coma-curtain-rail",51.0,41.0,3.2,.06,2.35,2.42);
addBox("coma-curtain",51.0,41.1,2.4,.035,.0,2.3,"screen");

// 13 — final room: phone, Ada's place, two distinct doors.
addTable("final-phone-table",51.3,55.2,.92,.62);
addPhone("final-phone",51.3,55.2);
addChair("final-chair",53.0,55.5,.9);
addWallFrame("final-clock",58.7,52.12,.48,.48);
addPortal("door-return",50.5,61.72,"portal-white");
addPortal("door-stay",58.2,61.72,"portal-green");
addBox("final-floor-inlay",54.4,57.8,4.8,3.2,.012,.022,"screen");

// Finishing passes: the object itself, its supports, and the space around it.
keyboard("wake-keys",3.10,2.83);
keyboard("terminal-keys",15.0,4.40);
keyboard("office-keys",38.7,4.62);
keyboard("archive-keys",44.2,17.35);
keyboard("server-keys",28.3,34.45);
for(const [id,x,y] of [["wake",4.1,2.55],["office",40.0,4.25],["archive",43.6,17.0]]){
 addBox(id+"-mouse-mat",x,y,.30,.24,.773,.78);
 cylinder(id+"-mouse",x,y,.065,.78,.82);
}
cable("wake-power",[[4.62,2.5,.1],[4.62,1.45,.1],[3.8,1.45,.1],[3.8,2.55,.78]]);
cable("office-network",[[41.25,4.35,.13],[42.1,4.35,.06],[42.1,6,.06]]);
addTable("printer-stand",35.6,7.1,.86,.65);
for(const b of furniture.filter(b=>b.id==="office-printer")){b.z0=.77;b.z1=1.11;}
addBox("printer-paper-slot",35.6,7.38,.48,.025,.97,1.01,"screen");
for(let i=0;i<4;i++)addBox("printer-pages-"+i,35.6,7.45,.38,.20,1.01+i*.012,1.017+i*.012);
for(let i=0;i<3;i++)addBox("backup-port-"+i,36.32+i*.12,4.39,.06,.025,.85,.89,"screen");
for(let i=0;i<7;i++)addBox("office-drive-case-"+i,42.66+i*.10,2.18,.065,.20,.46,.70+(i%3)*.035);
for(const [id,x,y] of [["mother",24,2.25],["adult",59.4,33]]){
 picture(id+"-small-photo",x,y,id==="mother"?1.80:.63); // Buffet photo has its own raised plinth below.
}
addTable("mother-photo-plinth",25,7.6,.6,.4);
picture("mother-table-photo",25,7.6,.78);
radiator("mother-radiator",25.1,1.22);
radiator("adult-radiator",52.0,28.22);
for(let i=0;i<5;i++)addBox("mother-window-mullion-"+i,23.1+i*.36,1.15,.035,.08,1.15,2.35);
addBox("mother-window-sill",23.8,1.3,1.65,.35,1.05,1.12);
addBox("adult-cushion",51.9,31.25,.45,.48,.57,.70);
addBox("adult-open-book-a",54.0,32.8,.22,.30,.78,.80);
addBox("adult-open-book-b",54.23,32.8,.22,.30,.78,.82);
// Broken mug handle: two stubs, rather than a complete loop.
for(const b of furniture.filter(b=>b.id==="chipped-mug-handle")){b.width=.035;b.minX=b.x-.0175;b.maxX=b.x+.0175;b.z1=.89;}
for(const [id,x,y] of [["plate-a",39.2,29.4],["plate-b",39.2,29.4],["plate-c",39.2,29.4]])
 cylinder(id,x,y,.19,.92+(id.charCodeAt(id.length-1)-97)*.025,.94+(id.charCodeAt(id.length-1)-97)*.025);
cylinder("kitchen-pot",41.1,29.35,.18,1.04,1.29);
cylinder("kitchen-pot-lid",41.1,29.35,.20,1.29,1.32);
beam("kitchen-pot-handle",[40.9,29.35,1.22],[40.73,29.35,1.22],.025);
beam("kettle-spout",[43.12,29.35,1.12],[43.30,29.35,1.25],.045);
beam("kettle-handle",[42.85,29.35,1.06],[42.85,29.35,1.35],.028);
for(let i=0;i<4;i++){
 beam("kitchen-hook-"+i,[38.5+i*.25,29.0,1.42],[38.5+i*.25,29.0,1.25],.015);
 cylinder("kitchen-utensil-"+i,38.5+i*.25,29.0,.045,1.20,1.26);
}
addCollision(39.4,29.4,6.2,.72);
// Cabinet handles separate the long counter into fitted units.
for(let x=36.5;x<=42.5;x++)addBox("kitchen-handle-"+x,x,29.93,.26,.04,.62,.65,"screen");
for(const [id,x,y] of [["archive",36,14.3],["serverA",22,30.8],["serverB",24,30.8],["serverC",26,30.8]]){
 for(let i=0;i<5;i++){
  cable(id+"-patch-"+i,[[x-.20,y-.40,.35+i*.30],[x-.23,y-.48,.26+i*.30],[x+.20,y-.48,.26+i*.30],[x+.20,y-.40,.35+i*.30]]);
 }
 for(let i=0;i<6;i++)addBox(id+"-vent-"+i,x-.23+i*.09,y-.395,.035,.015,1.98,2.04);
}
cable("server-overhead",[[22,30.8,2.2],[22,29.1,2.4],[28.3,29.1,2.4],[28.3,34.2,.78]]);
// Recognisable playground silhouettes: pitched frames, slide supports, chalk feet.
for(const x of [50.15,52.85]){
 beam("swing-a-"+x,[x,15.65,0],[x,16.3,2.22],.045);
 beam("swing-b-"+x,[x,16.95,0],[x,16.3,2.22],.045);
}
for(const x of [58.75,59.65]){
 beam("slide-post-"+x,[x,15.1,0],[x,15.1,1.8],.04);
 beam("slide-rail-"+x,[x,15.6,1.65],[x,17.45,.48],.035);
}
for(const x of [54.1,55.9])beam("chalk-board-leg-"+x,[x,13.4,0],[x,13.4,1.3],.035);
cylinder("yard-ball",52.9,23.1,.16,.02,.30,"screen");
cylinder("sandbox-bucket",59.5,22.7,.12,.15,.40);
beam("sandbox-spade",[60.4,22.5,.17],[60.7,22.6,.21],.025);
// Street is long and bare; overhead conduits lead toward the break in the wall.
for(let i=0;i<6;i++){
 const x=3+i*5;
 addBox("road-overhead-"+i,x,43.5,.08,4.6,2.57,2.65);
 addBox("road-grille-"+i,20+i*.20,43.2,.03,.20,.055,.065);
}
beam("iv-hook",[48.2,43.2,2.13],[48.46,43.2,2.13],.023);
cable("iv-line",[[48.2,43.2,1.74],[48.35,43.55,1.10],[49.9,44.3,.74]]);
for(const y of [44.09,45.11]){
 beam("bed-rail-"+y,[50.15,y,.85],[51.4,y,.85],.025);
 for(const x of [50.15,51.4])beam("bed-rail-post-"+x+"-"+y,[x,y,.55],[x,y,.85],.022);
}
cable("monitor-lead",[[53,43.35,.8],[52.6,43.7,.1],[51,44.1,.65]]);
cylinder("oxygen-valve",54.2,47.4,.065,1.2,1.36);
beam("oxygen-handle",[54.05,47.4,1.3],[54.35,47.4,1.3],.02);
addBox("final-return-threshold",50.5,61.25,1.15,.40,.01,.025,"screen");
addBox("final-stay-threshold",58.2,61.25,1.15,.40,.01,.025);

// Wall-mounted clocks have a visible face and hands, not a floating square.
for(const [id,x,y] of [["wake",2.1,1.19],["hospital",48.6,40.19],["final",58.7,52.19]]){
 beam(id+"-clock-minute",[x,y,1.23],[x,y,1.40],.010,"screen");
 beam(id+"-clock-hour",[x,y,1.23],[x+.11,y,1.20],.013,"screen");
}
for(const x of [49.5,52.5])beam("curtain-hanger-"+x,[x,41,2.4],[x,41,2.8],.018);
beam("towel-rail",[43.12,30,1.25],[43.68,30,1.25],.018);
beam("chalk-outside-a",[56.18,13.3,1.26],[56.48,13.3,1.58],.018,"screen");
beam("chalk-outside-b",[56.18,13.3,1.58],[56.48,13.3,1.26],.018,"screen");

// Structures and low furniture are solid wherever their visible geometry is.
// Fine wires, rails and tabletop props do not enlarge invisible collision boxes.
for(const b of furniture){
 if(!b.shape&&b.z0<.72&&b.z1>.18&&b.width>.13&&b.depth>.13)
  addCollision(b.x,b.y,b.width,b.depth);
}
export function setMemoryVisible(prefix,visible){
 const matches=furniture.filter(b=>b.id.startsWith(prefix));
 for(const b of matches)b.visible=visible;
 for(const c of collisionAreas)if(matches.some(b=>Math.abs((c.minX+c.maxX)/2-b.x)<.01&&Math.abs((c.minY+c.maxY)/2-b.y)<.01))c.visible=visible;
}

// Ada is one persistent mesh moved between authored scene marks.
const ada={id:"ada-echo",visual:"echo",x:6.15,y:4.35,facing:[-1,0],title:"АДА",body:"",visible:true};
let adaCollision={x:ada.x,y:ada.y};
export function moveAda(x,y){
  adaCollision={x,y};ada.x=x;ada.y=y;ada.visible=true;
}
export function hideAda(){ada.visible=false;adaCollision=null;}
export const NOTES=[ada];

// All story memories are triggered by physical scene objects, never by wall cards.
export const INTERACTABLES=[
  {id:"ada-presence",type:"ada",x:ada.x,y:ada.y,z:1.30,prompt:"E — ПОГОВОРИТЬ"},
  {id:"jack-computer",type:"thought1",x:3.87,y:2.38,z:1.10,prompt:"E — ВКЛЮЧИТЬ КОМПЬЮТЕР"},
  {id:"snake-screen",type:"snake",x:7.05,y:1.25,z:1.50,prompt:"E — ИГРАТЬ"},
  {id:"node04-terminal",type:"terminal4",x:15.77,y:3.98,z:1.08,prompt:"E — ПРОВЕРИТЬ ТЕРМИНАЛ"},
  {id:"mother-vase",type:"vase",x:27.0,y:4.85,z:1.25,prompt:"E — ОСМОТРЕТЬ ВАЗУ"},
  {id:"backup-drive",type:"backup",x:36.45,y:4.55,z:.92,prompt:"E — ОСМОТРЕТЬ НАКОПИТЕЛЬ"},
  {id:"tetris-screen",type:"tetris",x:45.77,y:16.0,z:1.45,prompt:"E — ИГРАТЬ"},
  {id:"yard-chalk-game",type:"yard",x:55.0,y:13.30,z:1.45,prompt:"E — ОСМОТРЕТЬ ИГРОВОЕ ПОЛЕ"},
  {id:"adult-sunday-phone",type:"phone1",x:51.0,y:35.0,z:.98,prompt:"E — ПРОВЕРИТЬ ТЕЛЕФОН"},
  {id:"adult-empty-chair",type:"chair",x:57.9,y:32.0,z:.86,prompt:"E — ОСМОТРЕТЬ КРЕСЛО"},
  {id:"adult-last-phone",type:"phone2",x:57.0,y:35.0,z:.98,prompt:"E — ПРОВЕРИТЬ ТЕЛЕФОН"},
  {id:"ada-kitchen-mug",type:"mug",x:40.1,y:33.5,z:.95,prompt:"E — ОСМОТРЕТЬ КРУЖКУ"},
  {id:"server-speaker",type:"speaker",x:21.6,y:28.55,z:1.9,prompt:"E — ПРОСЛУШАТЬ СООБЩЕНИЕ"},
  {id:"server-journal",type:"serverlog",x:28.3,y:34.02,z:1.20,prompt:"E — ПРОВЕРИТЬ ЖУРНАЛ"},
  {id:"rain-crosswalk",type:"crosswalk",x:14.4,y:43.2,z:.04,prompt:"E — ОСМОТРЕТЬ ПЕРЕХОД"},
  {id:"doorless-memory",type:"note14",x:36.8,y:47.0,z:.58,prompt:"E — ОСМОТРЕТЬ ПРЕДМЕТ"},
  {id:"coma-monitor",type:"monitor",x:53.0,y:43.35,z:1.25,prompt:"E — ПРОВЕРИТЬ МОНИТОР"},
  {id:"integrity-console",type:"integrity",x:53.6,y:48.0,z:1.1,prompt:"E — ПРОВЕРИТЬ СИСТЕМУ"},
  {id:"final-phone",type:"finalphone",x:51.3,y:55.2,z:.98,prompt:"E — ВЗЯТЬ ТРУБКУ"},
  {id:"door-return",type:"endingdoor",choice:"life",x:50.5,y:61.67,z:1.35,prompt:"E — ВЕРНУТЬСЯ"},
  {id:"door-stay",type:"endingdoor",choice:"stay",x:58.2,y:61.67,z:1.35,prompt:"E — ОСТАТЬСЯ"}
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
