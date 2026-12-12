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
if(process.argv.includes('--modem-start'))window.location={search:'?test=modem'};
const savedSettings={};globalThis.localStorage={getItem:key=>savedSettings[key]??null,setItem:(key,value)=>savedSettings[key]=value};
globalThis.Audio=class{constructor(src){this.src=src;this.volume=1;this.loop=false;this.paused=true;this.currentTime=0;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}};
globalThis.requestAnimationFrame=fn=>(frames.push(fn),frames.length);
globalThis.cancelAnimationFrame=noop;
globalThis.fetch=async()=>({ok:true,json:async()=>JSON.parse(readFileSync(new URL('../media.json',import.meta.url),'utf8')),arrayBuffer:async()=>new ArrayBuffer(16)});
const game=await import('../src/main.js?v=oldvoices2');
const world=await import('../src/world.js?v=stagehelp1');
const {clearInteractionRay,canStand}=await import('../src/spatial.js?v=stagehelp1');
const {updatePlayer,MOVE_SPEED}=await import('../src/player.js?v=stagehelp1');
const {player,progress,reader,arcade,available,openInteraction,updateStoryTriggers}=game;
if(process.argv.includes('--modem-start')){
 assert.equal(world.locationAt(player.x,player.y),'dialup');assert(node('menuOverlay').hidden);assert(progress.snakeLineRead&&!progress.dialupDone);assert.equal(world.NOTES[0].visible,false);
 key('KeyE');assert(arcade.isOpen&&arcade.mode==='dialup');
 typeText('1');key('Enter');assert(!progress.dialupDone&&arcade.isOpen);
 typeText('2');key('Enter');advance(600);
 assert(!arcade.isOpen&&game.modemHelp.active);assert(world.NOTES[0].visible);assert.equal(world.locationAt(world.NOTES[0].x,world.NOTES[0].y),'dialup');
 assert.equal(node('worldSpeechText').textContent,'Забыл?\nБывает. Тем более для тебя сейчас...\nУдивительно что ты помнишь как ходить...\nВведи что угодно — я помогу.');
 for(const c of world.PLAYER_COLLISIONS.filter(c=>c.visible!==false))assert(world.NOTES[0].x+.34<c.minX||world.NOTES[0].x-.34>c.maxX||world.NOTES[0].y+.34<c.minY||world.NOTES[0].y-.34>c.maxY,'Ada is clear of furniture');
 assert(clearInteractionRay(player,{...world.NOTES[0],z:1.5}),'Ada is visibly in front of the player');assert(!node('worldSpeech').hidden);assert(node('arcadeAside').hidden);
 for(let i=0;i<400&&game.modemHelp.active;i++){advance(50);updateStoryTriggers(.05,clock);}
 assert(!game.modemHelp.active);player.angle=0;player.pitch=0;key('KeyE');assert(arcade.isOpen,'Return to the same waiting computer');
 typeText('1234');key('Enter');key('Enter');assert(progress.dialupDone);assert.equal(reader.activeNote.id,'jack-note-16');
 console.log('PASS direct modem test start: no intro, two failed digits, visible Ada in the room, authored captions, speech, resume and arbitrary input');process.exit(0);
}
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
const STEP=.2,N=Math.ceil(world.MAP[0].length/.2)+2,M=Math.ceil(world.MAP.length/.2)+2;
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
   if(X<0||Y<0||X>=N||Y>=M||prev.has(id2)||!free(px(X),py(Y)))continue;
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
 walkTo(t);
 if(["dialup","lan","route","bbs","homepage"].includes(type))player.pitch=.7; // A natural glance at the title above the equipment.
 assert(clearInteractionRay(player,t),'Occluded '+type);
 assert.equal(game.findNearbyTarget()?.id,t.id,'Reticle target '+type);
 key("KeyE");
}
assert(!available(world.INTERACTABLES.find(t=>t.type==='endingdoor')),'Final is locked at the start');
const spokenIds=[];const playVoice=game.sound.playVoice.bind(game.sound);game.sound.playVoice=id=>{spokenIds.push(id);playVoice(id);};
const seenText=[];const openReader=reader.open.bind(reader);reader.open=note=>{seenText.push(note.id);openReader(note);};
const gateClosed=name=>world.GATES[name].every(([x,y])=>world.MAP[y][x]==='#');
const gateOpen=name=>world.GATES[name].every(([x,y])=>world.MAP[y][x]==='.');
assert(gateClosed('wakeDialup'));
interact('ada');close();interact('ada');assert(reader.activeNote.id.startsWith('ada-repeat-'));close();interact('thought1');close();interact('snake');
key('Escape');assert(!progress.snakeDone,'Cancelling snake must not advance story');interact('snake');
key('ArrowRight');advance(13000);key('Enter');close();
assert.equal(reader.activeNote?.id,'ada-snake-dialogue');close();
assert(gateOpen('wakeDialup'));assert(gateClosed('dialupTerminal'),'No bypass of the modem room');
interact('dialup');
key('Escape');assert(!progress.dialupDone);interact('dialup');
typeText('NOPE');key('Enter');assert(!progress.dialupDone&&!arcade.state.completed);
if(process.argv.includes('--assisted')){
 typeText('не знаю');key('Enter');advance(600);
 assert(!arcade.isOpen,'The computer view closes for Ada');assert(game.modemHelp.active);assert(world.NOTES[0].visible,'The approved Ada mesh is physically present');assert(!node('worldSpeech').hidden);assert(node('arcadeAside').hidden);
 assert(!available(world.INTERACTABLES.find(t=>t.type==='dialup')),'Do not skip the help scene by reopening the terminal');
 for(let i=0;i<400&&game.modemHelp.active;i++){advance(50);updateStoryTriggers(.05,clock);}
 assert(!game.modemHelp.active);interact('dialup');typeText('1234');key('Enter');
}else{typeText('ATZ');key('Enter');typeText('ATDT0199');key('Enter');}
finishArcade();
assert.equal(reader.activeNote.id,'jack-note-16');assert(gateClosed('dialupTerminal'),'Thought is read before the next exit opens');close();
assert(gateOpen('dialupTerminal'));
interact('terminal4');for(const n of ['1','2','3','5','6','7','8','9','0']){arcade.pressTerminalDigit(n);assert(!progress.terminal4Used);}
key('Digit4');advance(4000);close();interact('vase');close();interact('backup');close();
assert(gateOpen('officeLan'));assert(gateClosed('lanArchive'),'LAN is on the only onward route');
interact('lan');key('Enter');assert(!progress.lanDone);
if(process.argv.includes('--assisted')){key('Enter');advance(600);for(let i=0;i<400&&game.modemHelp.active;i++){advance(50);updateStoryTriggers(.05,clock);}interact(arcade.mode);key('Digit1','1');}
else{for(let i=0;i<3;i++)key('Space');key('ArrowDown');key('ArrowDown');key('Space');key('ArrowRight');key('Space');key('ArrowRight');key('Space');key('Space');assert(arcade.lanConnected());key('Enter');}
finishArcade();assert.equal(reader.activeNote.id,'jack-note-17');close();
assert(gateOpen('lanArchive'));interact('tetris');key('Space');key('ArrowUp');key('KeyG');advance(700);key('Enter');advance(600);
interact('ada');close();interact('ada');close();assert(gateOpen('archiveYard'));
interact('yard');close();assert(gateOpen('yardRouting'));assert(gateClosed('routingHomepage'));
interact('route');key('Enter');assert(!progress.routeDone);
if(process.argv.includes('--assisted')){key('Enter');advance(600);for(let i=0;i<400&&game.modemHelp.active;i++){advance(50);updateStoryTriggers(.05,clock);}interact(arcade.mode);key('Digit1','1');}
else{key('ArrowRight');key('ArrowDown');key('ArrowRight');key('ArrowDown');key('ArrowRight');key('Enter');}
finishArcade();assert.equal(reader.activeNote.id,'jack-note-18');close();
assert(gateClosed('routingHomepage'),'Routing is followed by the chat in the same room');
interact('bbs');if(process.argv.includes('--assisted'))key('Digit3','3');else{key('ArrowDown');key('ArrowDown');key('Enter');}key('Enter');finishArcade();assert.equal(reader.activeNote.id,'jack-note-19');close();assert(gateOpen('routingHomepage'));
assert(gateClosed('homepageApartment'),'The guestbook comes before the Sunday phone');
interact('homepage');if(process.argv.includes('--assisted'))key('Digit3','3');else{key('ArrowDown');key('ArrowDown');key('Enter');}assert.equal(arcade.state.page,'guestbook');key('Enter');finishArcade();assert.equal(reader.activeNote.id,'jack-note-20');close();assert(gateOpen('homepageApartment'));
assert(!world.INTERACTABLES.some(t=>['internetEntry','internetReturn','webback'].includes(t.type)),'No hidden re-entry or teleport interaction');
interact('phone1');close();interact('chair');close();interact('phone2');close();
interact('ada');close();interact('mug');close();interact('ada');close();
interact('serverlog');assert.equal(reader.activeNote.id,'terminal-ada-03-log');close();assert.equal(reader.activeNote.id,'ada-terminal-dialogue');close();interact('serverlog');close();
interact('crosswalk');close();
for(let i=0;i<180&&!reader.isOpen;i++){advance(50);updateStoryTriggers(.05,clock);}
assert.equal(reader.activeNote?.id,'ada-corridor-echo','Echo speaks automatically after reappearing');close();
// Ada appears on entry, before the quiet centre puzzle.
walkTo({id:'doorless-entry',...world.MARKS.centre});
interact('ada');close();assert(!progress.noDoorResolved,'Speaking to Ada does not open the exit');
walkTo({id:'centre',...world.MARKS.centre});
// walkTo stops at interaction distance: finish moving into the centre itself.
for(let i=0;i<200&&Math.hypot(player.x-world.MARKS.centre.x,player.y-world.MARKS.centre.y)>.3;i++){
 player.angle=Math.atan2(world.MARKS.centre.y-player.y,world.MARKS.centre.x-player.x);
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
assert.equal(visited.size,18);
assert.equal(spokenIds.filter(id=>id==='ada-old-internet-dialup-help').length,process.argv.includes('--assisted')?1:0,'Only the struggling modem player hears the new recording, once');
for(const [before,after] of [['jack-note-2','jack-note-16'],['jack-note-16','jack-note-3'],['jack-note-5','jack-note-17'],['jack-note-17','ada-cheat-dialogue'],['jack-note-6','jack-note-18'],['jack-note-18','jack-note-19'],['jack-note-19','jack-note-20'],['jack-note-20','jack-note-7']])assert(seenText.indexOf(before)<seenText.indexOf(after),'Linear story order: '+before+' before '+after);
const actualRooms=[...visited].filter(id=>id!=='passage');assert.deepEqual(actualRooms,world.ROUTE,'Continuous walking follows the authored room sequence'); // 17 rooms and connecting passages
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
for(const n of Object.values(game.webNotes))assert(!n.cue,"Jack Internet memories and historical records must remain silent");
console.log(JSON.stringify({result:'PASS',endings:2,locations:[...visited],walkedMetres:Math.round(traversed),props:world.FURNITURE.length,correctedTextBlocks:STORY_TEXT.length,adaVoiceBlocks:11}));
