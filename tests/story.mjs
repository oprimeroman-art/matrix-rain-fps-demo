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
const nodes=new Map();function node(id){if(!nodes.has(id))nodes.set(id,{id,hidden:true,dataset:{},textContent:'',width:512,height:512,offsetWidth:1,parentElement:{scrollTop:0},classList:{add:noop,remove:noop},getContext:k=>k==='webgl'?gl:ctx,addEventListener:noop});return nodes.get(id);}
globalThis.document={getElementById:node,createElement:()=>node('texture'),body:node('body'),addEventListener:(name,fn)=>events['doc:'+name]=fn,exitPointerLock:noop};
globalThis.window={innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener:(name,fn)=>events[name]=fn};
globalThis.requestAnimationFrame=fn=>(frames.push(fn),frames.length);
globalThis.cancelAnimationFrame=noop;
globalThis.fetch=async()=>({ok:true,json:async()=>({}),arrayBuffer:async()=>new ArrayBuffer(16)});
const game=await import('../src/main.js?v=oldweb1');
const world=await import('../src/world.js?v=oldweb1');
const {clearInteractionRay,canStand}=await import('../src/spatial.js?v=oldweb1');
const {updatePlayer}=await import('../src/player.js?v=oldweb1');
const {player,progress,reader,arcade,available,openInteraction,updateStoryTriggers}=game;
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
   const d=Math.min(.025,Math.hypot(player.x-x,player.y-y)/1.8);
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
 openInteraction(t);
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
// The old-web portal appears with the childhood yard. The optional branch
// is fully playable but does not gate the original Sunday-phone route.
assert(progress.internetUnlocked,'Old Internet branch unlocks with the yard');
const yardTarget=world.INTERACTABLES.find(t=>t.type==='yard');walkTo(yardTarget);
assert(game.available(yardTarget),'Original yard memory remains available beside the optional branch');
assert(world.FURNITURE.find(x=>x.id.startsWith('internet-portal')).visible,'Portal appears with the yard');
assert(world.FURNITURE.find(x=>x.id.startsWith('internet-sign')).visible,'Construction sign appears with the yard');
interact('modemManual');assert.equal(reader.activeNote.id,'modem-manual');close();
interact('dialup');typeText('ATZ');key('Enter');typeText('ATDT0199');key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-16');close();
interact('lan');
for(let i=0;i<3;i++)key('Space');
key('ArrowDown');key('ArrowDown');key('Space');
key('ArrowRight');key('Space');key('ArrowRight');key('Space');key('Space');
assert(arcade.lanConnected(),'Patch board should connect PC to server');
key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-17');close();
interact('route');key('ArrowRight');key('ArrowDown');key('ArrowRight');key('ArrowDown');key('ArrowRight');
key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-18');close();
interact('bbs');key('ArrowDown');key('ArrowDown');key('Enter');assert(arcade.state.opened);key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-19');close();
interact('homepage');key('ArrowDown');key('ArrowDown');key('Enter');assert.equal(arcade.state.page,'guestbook');key('Enter');assert(arcade.state.over&&arcade.state.completed);finishArcade();assert.equal(reader.activeNote.id,'jack-note-20');close();
interact('webback');assert.equal(arcade.mode,'webback');key('Enter');finishArcade();advance(600);assert.equal(world.locationAt(player.x,player.y),'yard','Browser BACK returns to the yard');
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
assert.equal(visited.size,18); // 17 rooms and connecting passages
// STORY 6 dialogue fixture includes the previously requested empty-wall correction.
const original=readFileSync('tests/story6-text.json','utf8');
assert.equal(JSON.stringify(game.notes),original.trim());
assert.equal(Object.values(game.webNotes).filter(n=>n.id.startsWith('jack-note-')).length,5);
for(const n of Object.values(game.webNotes))assert(!n.cue,"Jack optional memories and historical records must remain silent");
console.log(JSON.stringify({result:'PASS',endings:2,locations:[...visited],walkedMetres:Math.round(traversed),props:world.FURNITURE.length,dialogueFixtureMatches:true}));
