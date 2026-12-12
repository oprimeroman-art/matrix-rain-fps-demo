import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// Lightweight DOM/WebGL stand-ins exercise the real game modules and callbacks.
let clock=0,nextTimer=1;const timers=new Map(),events={},frames=[];
globalThis.performance={now:()=>clock};
globalThis.setTimeout=(fn,ms=0)=>{const id=nextTimer++;timers.set(id,{fn,at:clock+ms,once:true});return id;};
globalThis.clearTimeout=id=>timers.delete(id);
globalThis.setInterval=(fn,ms)=>{const id=nextTimer++;timers.set(id,{fn,at:clock+ms,ms});return id;};
globalThis.clearInterval=globalThis.clearTimeout;
function advance(ms){const end=clock+ms;let count=0;while(true){let chosen=null;for(const [id,t] of timers)if(t.at<=end&&(!chosen||t.at<chosen[1].at))chosen=[id,t];if(!chosen)break;const [id,t]=chosen;clock=t.at;if(t.once)timers.delete(id);else t.at+=t.ms;t.fn();assert(++count<10000);}clock=end;}
const noop=()=>{},ctx=new Proxy({measureText:s=>({width:s.length*10})},{get:(o,k)=>o[k]||noop,set:(o,k,v)=>(o[k]=v,true)});
const gl=new Proxy({COMPILE_STATUS:1,LINK_STATUS:2,getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>1,getUniformLocation:()=>1,createBuffer:()=>({}),createTexture:()=>({}),createShader:()=>({}),createProgram:()=>({})},{get:(o,k)=>o[k]??noop});
const nodes=new Map();function node(id){if(!nodes.has(id))nodes.set(id,{id,hidden:true,dataset:{},textContent:'',value:'',width:512,height:512,offsetWidth:1,parentElement:{scrollTop:0},classList:{add:noop,remove:noop},listeners:{},getContext:k=>k==='webgl'?gl:ctx,addEventListener(name,fn){this.listeners[name]=fn;}});return nodes.get(id);}
globalThis.document={getElementById:node,createElement:()=>node('texture'),body:node('body'),addEventListener:(name,fn)=>events['doc:'+name]=fn,exitPointerLock:noop};
globalThis.window={innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener:(name,fn)=>events[name]=fn};
const savedSettings={};globalThis.localStorage={getItem:key=>savedSettings[key]??null,setItem:(key,value)=>savedSettings[key]=value};
globalThis.Audio=class{constructor(src){this.src=src;this.volume=1;this.loop=false;this.paused=true;this.currentTime=0;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}};
globalThis.requestAnimationFrame=fn=>(frames.push(fn),frames.length);
globalThis.cancelAnimationFrame=noop;
globalThis.fetch=async()=>({ok:true,json:async()=>({}),arrayBuffer:async()=>new ArrayBuffer(16)});
const game=await import('../src/main.js?v=oldweb3');
const world=await import('../src/world.js?v=oldweb3');
const {clearInteractionRay,canStand}=await import('../src/spatial.js?v=oldweb3');
const {updatePlayer,MOVE_SPEED}=await import('../src/player.js?v=oldweb3');
const {player,progress,reader,arcade,available,openInteraction,updateStoryTriggers}=game;
assert.equal(MOVE_SPEED,2.16,'Walking speed is increased by 20%');
const speedProbe={x:0,y:0,angle:0,pitch:0};updatePlayer(speedProbe,{forward:1,strafe:0,turn:0,mouseDelta:0,mouseDeltaY:0},.04,()=>false);assert(Math.abs(speedProbe.x-.0864)<1e-10,'Forward speed uses the 2.16 units/s constant');
assert.equal(available(world.INTERACTABLES.find(t=>t.type==='ada')),false,'Title screen locks gameplay');
game.showMenu();
node('menuSettings').listeners.click();
assert.equal(node('menuSettingsScreen').hidden,false,'Settings screen opens');
for(const [id,value] of [['musicVolume','41'],['ambienceVolume','52'],['voiceVolume','73']]){
 node(id).value=value;node(id).listeners.input();
}
assert.deepEqual(game.sound.getVolumes(),{music:.41,ambience:.52,voice:.73});
assert(savedSettings['dead-node-audio-v1'],'Audio levels are persisted');
node('menuSettingsBack').listeners.click();
assert.equal(node('menuSettingsScreen').hidden,true,'Settings return to menu');
node('menuStart').listeners.click();
assert.equal(available(world.INTERACTABLES.find(t=>t.type==='ada')),true,'Start button begins gameplay');
game.showMenu();assert.equal(available(world.INTERACTABLES.find(t=>t.type==='ada')),false,'Pause locks gameplay');
game.beginGame(false);assert.equal(available(world.INTERACTABLES.find(t=>t.type==='ada')),true,'Resume restores gameplay');
let traversed=0;const visited=new Set();
function key(code,keyValue){const value=keyValue??(code==='Digit4'?'4':code.startsWith('Key')?code.slice(3).toLowerCase():'');events.keydown({code,key:value,preventDefault:noop,repeat:false});events.keyup({code});}
function typeText(value){for(const ch of value){const code=/[A-Z]/.test(ch)?'Key'+ch:/[0-9]/.test(ch)?'Digit'+ch:'Space';key(code,ch);}}
function finishArcade(){assert(arcade.isOpen,'Expected arcade panel');key('Enter');advance(600);}
function close(){assert(reader.isOpen,'Expected text screen');key('Enter');key('Enter');advance(600);}
// A continuous 20cm navigation lattice, checked with the actual player radius.
const STEP=.2,N=400;
function free(x,y){const r=.191;return [[-r,-r],[-r,r],[r,-r],[r,r]].every(([dx,dy])=>!world.isSolid(x+dx,y+dy));}
function walkTo(target){
 const sx=Math.round((player.x-.05)/STEP),sy=Math.round((player.y-.15)/STEP);
 const px=x=>x*STEP+.05,py=y=>y*STEP+.15;
 const start=sy*N+sx,queue=[start],prev=new Map([[start,-1]]);let found=null;
 for(let q=0;q<queue.length;q++){
  const id=queue[q],x=id%N,y=Math.floor(id/N),p={x:px(x),y:py(y),z:1.68};
  const d=Math.hypot(p.x-target.x,p.y-target.y);
  if(d>.6&&d<2.45&&clearInteractionRay(p,target)){found=id;break;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const X=x+dx,Y=y+dy,id2=Y*N+X;
   if(X<0||Y<0||X>=N||Y>=N||prev.has(id2)||!free(px(X),py(Y)))continue;
   prev.set(id2,id);queue.push(id2);
  }
 }
 assert(found!==null,'Unreachable interaction '+target.id+' from '+player.x+','+player.y);
 const path=[];for(let id=found;id!==-1;id=prev.get(id))path.push(id);path.reverse();
 for(const id of path){
  const x=px(id%N),y=py(Math.floor(id/N));
  for(let guard=0;Math.hypot(player.x-x,player.y-y)>.025;guard++){
   assert(guard<30,'Movement stuck');player.angle=Math.atan2(y-player.y,x-player.x);
   const d=Math.min(.025,Math.hypot(player.x-x,player.y-y)/MOVE_SPEED);
   const before=[player.x,player.y];updatePlayer(player,{forward:1,strafe:0,turn:0,mouseDelta:0,mouseDeltaY:0},d,world.isSolid);
   traversed+=Math.hypot(player.x-before[0],player.y-before[1]);
   visited.add(world.locationAt(player.x,player.y));clock+=d*1000;updateStoryTriggers(d,clock);advance(0);
  }
 }
 player.angle=Math.atan2(target.y-player.y,target.x-player.x);
 player.pitch=Math.atan2((target.z??1.3)-1.68,Math.hypot(target.x-player.x,target.y-player.y));
 advance(600);
}
function interact(type){
 const t=world.INTERACTABLES.find(t=>t.type===type);assert(t&&available(t),'Unavailable '+type);
 walkTo(t);assert(clearInteractionRay(player,t),'Occluded '+type);
 assert.equal(game.findNearbyTarget()?.id,t.id,'Reticle target '+type);
 key("KeyE");
}
assert(!available(world.INTERACTABLES.find(t=>t.type==='endingdoor')),'Final is locked at the start');
assert(!clearInteractionRay({x:8.5,y:4.5,z:1.68},{x:11.5,y:4.5,z:1.2}),'Closed passage blocks interaction');
interact('ada');close();interact('ada');assert(reader.activeNote.id.startsWith('ada-repeat-'));close();interact('thought1');close();interact('snake');
key('Escape');assert(!progress.snakeDone,'Cancelling snake must not advance story');interact('snake');
key('ArrowRight');advance(13000);key('Enter');close();
assert.equal(reader.activeNote?.id,'ada-snake-dialogue','Snake reply comes from offscreen');close();interact('terminal4');
for(const n of ['1','2','3','5','6','7','8','9','0']){arcade.pressTerminalDigit(n);assert.equal(arcade.state.fired,false);assert.equal(progress.terminal4Used,false);}
key('Digit4');advance(4000);close();
interact('vase');close();interact('backup');close();interact('tetris');
key('Space');key('ArrowUp');key('KeyG');advance(700);key('Enter');advance(600);
interact('ada');close();interact('ada');close();
if(!process.argv.includes('--main-only')){
// The old-web portal appears with the childhood yard. The optional branch
// is fully playable but does not gate the original Sunday-phone route.
assert(progress.internetUnlocked,'Old Internet branch unlocks with the yard');
assert(world.FURNITURE.find(b=>b.id==='internet-entry-login').visible,'Login lights after the Tetris conversation');
const nameplate=world.FURNITURE.find(b=>b.id==='internet-entry-header-face');
assert.equal(nameplate.facing,'west');
const exitView={x:44.2,y:18.2,z:1.68};
assert(clearInteractionRay(exitView,{x:nameplate.x-.02,y:nameplate.y,z:2.3}),'Entry name is visible from the natural archive exit approach');
assert(Math.abs(Math.atan2(nameplate.y-exitView.y,nameplate.x-exitView.x))<.75,'Entry is inside the forward view toward the yard');
const yardTarget=world.INTERACTABLES.find(t=>t.type==='yard');walkTo(yardTarget);
assert(game.available(yardTarget),'Original yard memory remains available beside the optional branch');
assert(world.FURNITURE.find(x=>x.id.startsWith('internet-portal')).visible,'Portal appears with the yard');
assert(world.FURNITURE.find(x=>x.id.startsWith('internet-sign')).visible,'Construction sign appears with the yard');
// Real E presses, including the reproduced close-up / upward-looking failure.
// This must work without the navigator auto-aiming at one exact screen pixel.
for(const pose of [
 {x:44.3,y:19.1,angle:0,pitch:0},
 {x:45.75,y:19.1,angle:0,pitch:.25},
 {x:45.75,y:19.1,angle:0,pitch:.5},
 {x:45.5,y:19.1,angle:0,pitch:-.6}
]){
 Object.assign(player,pose);
 const hit=game.findNearbyTarget();
 assert.equal(hit?.type,'internetEntry','Gateway must respond to its screen, header and keyboard: '+JSON.stringify(pose));
 key('KeyE');advance(600);
 assert.equal(world.locationAt(player.x,player.y),'dialup','Real E enters the chapter');
 interact('internetReturn');advance(600);
 assert.equal(world.locationAt(player.x,player.y),'yard','Real E returns to the main route');
}
// The visible archive console is a genuine entrance, not a locked decoration.
interact('internetEntry');advance(600);
assert.equal(world.locationAt(player.x,player.y),'dialup','Archive console enters the first room');
interact('internetReturn');advance(600);
assert.equal(world.locationAt(player.x,player.y),'yard','Leaving immediately is always possible');
assert.equal(progress.dialupDone,false,'Entry and return never solve a puzzle');
interact('internetEntry');advance(600);
interact('modemManual');assert.equal(reader.activeNote.id,'modem-manual');close();
interact('dialup');typeText('NOPE');key('Enter');assert(!progress.dialupDone&&!arcade.state.completed,'Bad modem command does not advance');typeText('ATZ');key('Enter');typeText('ATDT0199');key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-16');close();
assert(world.FURNITURE.find(b=>b.id==='internet-live-dialupDone').visible,'Carrier lights the next doorway');
interact('lan');key('Enter');assert(!progress.lanDone&&!arcade.state.completed,'Broken LAN does not advance');
for(let i=0;i<3;i++)key('Space');
key('ArrowDown');key('ArrowDown');key('Space');
key('ArrowRight');key('Space');key('ArrowRight');key('Space');key('Space');
assert(arcade.lanConnected(),'Patch board should connect PC to server');
key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-17');close();
interact('route');key('Enter');assert(!progress.routeDone&&!arcade.state.completed,'Wrong subnet does not advance');key('ArrowRight');key('ArrowDown');key('ArrowRight');key('ArrowDown');key('ArrowRight');
key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-18');close();
interact('bbs');key('ArrowDown');key('ArrowDown');key('Enter');assert(arcade.state.opened);key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-19');close();
interact('homepage');key('ArrowDown');key('ArrowDown');key('Enter');assert.equal(arcade.state.page,'guestbook');key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-20');close();
interact('webback');assert.equal(arcade.mode,'webback');key('Enter');finishArcade();advance(600);assert.equal(world.locationAt(player.x,player.y),'yard','Browser BACK returns to the yard');
}
interact('yard');close();interact('phone1');close();interact('chair');close();interact('phone2');close();
interact('ada');close();interact('mug');close();interact('ada');close();
interact('serverlog');assert.equal(reader.activeNote.id,'terminal-ada-03-log');close();assert.equal(reader.activeNote.id,'ada-terminal-dialogue');close();interact('serverlog');close();
interact('crosswalk');close();
for(let i=0;i<180&&!reader.isOpen;i++){advance(50);updateStoryTriggers(.05,clock);}
assert.equal(reader.activeNote?.id,'ada-corridor-echo','Echo speaks automatically after reappearing');close();
// Ada appears on entry, before the quiet centre puzzle.
walkTo({id:'doorless-entry',x:39.5,y:45,z:.025});
interact('ada');close();assert(!progress.noDoorResolved,'Speaking to Ada does not open the exit');
walkTo({id:'centre',x:39.5,y:45,z:.025});
// walkTo stops at interaction distance: finish moving into the centre itself.
for(let i=0;i<200&&Math.hypot(player.x-39.5,player.y-45)>.3;i++){
 player.angle=Math.atan2(45-player.y,39.5-player.x);
 updatePlayer(player,{forward:1,strafe:0,turn:0,mouseDelta:0,mouseDeltaY:0},.025,world.isSolid);clock+=25;updateStoryTriggers(.025,clock);advance(0);
}
for(let i=0;i<230;i++){clock+=25;updateStoryTriggers(.025,clock);advance(0);}advance(600);
assert(progress.noDoorResolved,'Doorless exit opens after five still seconds, without E');
advance(19000);updateStoryTriggers(.025,clock);interact('note14');close();
interact('monitor');close();interact('integrity');close();interact('finalphone');close();
const finalDoor=world.INTERACTABLES.find(t=>t.choice==='life');
walkTo(finalDoor);openInteraction(finalDoor);assert.equal(progress.ending,null);close();
interact('ada');close();interact('ada');close();
for(const choice of ['life','stay']){
 const t=world.INTERACTABLES.find(t=>t.choice===choice);reader.setHint(t);assert(node('noteHint').textContent.includes(choice==='life'?'К ЖИЗНИ':'С АДОЙ'));walkTo(t);openInteraction(t);
 assert.equal(progress.ending,choice);assert(node('endingOverlay').hidden===false);assert(node('endingText').textContent.length>300);
 progress.ending=null;
}
assert.equal(visited.size,process.argv.includes('--main-only')?14:18); // 17 rooms and connecting passages
// STORY 6 dialogue fixture includes the previously requested empty-wall correction.
const {STORY_TEXT}=await import('../src/story-text.js?v=menu1');
const sourceById=new Map(STORY_TEXT.map(block=>[block.id,block]));
function verifyText(value){
 if(!value||typeof value!=='object')return;
 if(typeof value.id==='string'&&sourceById.has(value.id)){
  const source=sourceById.get(value.id);
  assert.equal(value.body,source.body,'Corrected body: '+value.id);
  assert.equal(value.title,source.title,'Corrected title: '+value.id);
 }
 if(Array.isArray(value)){for(const item of value)verifyText(item);}
 else for(const child of Object.values(value))if(child&&typeof child==='object')verifyText(child);
}
verifyText(game.notes);verifyText(game.webNotes);
assert.equal(STORY_TEXT.filter(x=>x.role==='Ада'&&!x.id.startsWith('ada-repeat-')).length,11);
assert.equal(Object.values(game.webNotes).filter(n=>n.id.startsWith('jack-note-')).length,5);
for(const n of Object.values(game.webNotes))assert(!n.cue,"Jack optional memories and historical records must remain silent");
console.log(JSON.stringify({result:'PASS',endings:2,locations:[...visited],walkedMetres:Math.round(traversed),props:world.FURNITURE.length,correctedTextBlocks:STORY_TEXT.length,adaVoiceBlocks:11}));
