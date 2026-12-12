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
const nodes=new Map();function node(id){if(!nodes.has(id))nodes.set(id,{id,hidden:true,dataset:{},textContent:'',value:'',width:512,height:512,offsetWidth:1,parentElement:{scrollTop:0},classList:{add:noop,remove:noop},listeners:{},setAttribute:noop,getContext:k=>k==='webgl'?gl:ctx,addEventListener(name,fn){this.listeners[name]=fn;}});return nodes.get(id);}
globalThis.document={documentElement:{setAttribute:noop},querySelectorAll:()=>[],querySelector:()=>node('voiceNote'),getElementById:node,createElement:()=>node('texture'),body:node('body'),addEventListener:(name,fn)=>events['doc:'+name]=fn,exitPointerLock:noop};
globalThis.window={innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener:(name,fn)=>events[name]=fn};
if(process.argv.includes('--modem-start'))window.location={search:'?test=modem'};
const savedSettings={};globalThis.localStorage={getItem:key=>savedSettings[key]??null,setItem:(key,value)=>savedSettings[key]=value};
globalThis.Audio=class{constructor(src){this.src=src;this.volume=1;this.loop=false;this.paused=true;this.currentTime=0;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}};
globalThis.requestAnimationFrame=fn=>(frames.push(fn),frames.length);
globalThis.cancelAnimationFrame=noop;
globalThis.fetch=async()=>({ok:true,json:async()=>JSON.parse(readFileSync(new URL('../media.json',import.meta.url),'utf8')),arrayBuffer:async()=>new ArrayBuffer(16)});
const game=await import('../src/main.js?v=enteronly1');
const world=await import('../src/world.js?v=enteronly1');
const {getLanguage,setLanguage,story,localizeNote}=await import('../src/i18n.js?v=enteronly1');
assert.equal(getLanguage(),'en');assert.equal(game.available(world.INTERACTABLES[0]),false);assert.equal(node('menuStart').hidden,true);
node('menuNew').listeners.click();assert.equal(game.progress.metAda,false);assert.equal(game.available(world.INTERACTABLES[0]),true);
game.progress.metAda=true;game.player.x+=.2;game.saveGame();const stored=JSON.parse(savedSettings['dead-node-progress-release1']);assert(stored.progress.metAda);
node('menuNew').listeners.click();assert.equal(game.progress.metAda,false);game.restoreState(stored);assert.equal(game.progress.metAda,true);assert.equal(game.player.x,stored.player.x);
assert.equal(story('ada-first-dialogue').title,'ADA');assert(!/[А-Яа-яЁё]/.test(localizeNote(game.webNotes.note16).body));
setLanguage('ru');assert.equal(story('ada-first-dialogue').title,'АДА');setLanguage('en');
assert(!/[А-Яа-яЁё]/.test(story('ending-stay').body));
console.log('PASS release menu: English default, new game, progress storage/restore, Russian switch, English story and endings. No story traversal.');
