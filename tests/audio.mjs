import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const finite=(...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n));};
function param(){return {value:0,setValueAtTime:finite,exponentialRampToValueAtTime:finite,setTargetAtTime:finite,cancelScheduledValues:finite};}
function node(){return {gain:param(),playbackRate:param(),pan:param(),frequency:param(),Q:param(),connect(){},disconnect(){},start:finite,stop:finite,setPosition:finite};}
class AudioContext{
 constructor(){this.currentTime=1;this.sampleRate=8000;this.state='running';this.destination=node();this.listener=Object.fromEntries(['positionX','positionY','positionZ','forwardX','forwardY','forwardZ','upX','upY','upZ'].map(k=>[k,param()]));}
 createGain=node;createPanner=node;createStereoPanner=node;createOscillator=node;createBiquadFilter=node;createBufferSource=node;
 createBuffer(ch,length,rate){assert(length>0&&rate>0);return {getChannelData:()=>new Float32Array(length)};}
 suspend(){this.state='suspended';return Promise.resolve();}resume(){this.state='running';return Promise.resolve();}
 decodeAudioData(bytes){assert(bytes.byteLength>128);return Promise.resolve({duration:1});}
}
globalThis.window={AudioContext};
globalThis.Audio=class{
 constructor(src){this.src=src;this.volume=1;this.loop=false;this.paused=true;this.currentTime=0;this.listeners={};this.playCalls=0;}
 play(){this.playCalls++;this.paused=false;return Promise.resolve();}
 pause(){this.paused=true;}
 addEventListener(name,fn){this.listeners[name]=fn;}
};
const mediaConfig=JSON.parse(readFileSync('media.json','utf8'));
let resolveManifest;
globalThis.fetch=async url=>{
 if(String(url).includes('media.json'))return new Promise(resolve=>{resolveManifest=resolve;});
 return {ok:true,arrayBuffer:async()=>{const b=readFileSync(url);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}};
};
globalThis.setTimeout=()=>1;globalThis.clearTimeout=()=>{};
const adaVoiceOrder=['ada-first-dialogue','ada-snake-dialogue','ada-cheat-dialogue','ada-middle-dialogue','ada-february-dialogue','ada-diagnosis-dialogue','ada-terminal-dialogue','ada-corridor-echo','ada-doorless-dialogue','ada-final-dialogue','ada-ending-dialogue'];
assert.deepEqual(Object.keys(mediaConfig.voices).slice(0,11),adaVoiceOrder);
assert.ok(mediaConfig.music.endsWith('/mainthem.mp3'));
assert.ok(Object.values(mediaConfig.voices).every(url=>url.startsWith('./assets/audio/ada/')));
assert.deepEqual(Object.values(mediaConfig.voices).slice(0,11).map(url=>url.split('/').pop()),Array.from({length:11},(_,i)=>i===0?'a1-v2.mp3':'a'+(i+1)+'.mp3'));
const {Soundscape,SAMPLE_FILES}=await import('../src/audio.js?v=enteronly1');
const s=new Soundscape();
const manifestLoading=s.loadMedia('./media.json?v=enteronly1');
s.startAmbient();
s.startMusic(); // Music must start correctly even if the manifest request is still pending.
assert.equal(s.music.src,mediaConfig.music);
resolveManifest({ok:true,json:async()=>mediaConfig});
await manifestLoading;await s.ready;assert.equal(s.buffers.size,SAMPLE_FILES.length);
assert.equal(s.music.src,mediaConfig.music);assert.equal(s.music.playCalls,1);
s.setVolumes({music:.3,ambience:.4,voice:.7},{persist:false});
assert.deepEqual(s.getVolumes(),{music:.3,ambience:.4,voice:.7});
assert.equal(s.master.gain.value,.65); // The active gain is ramped independently below.
s.master.gain.setTargetAtTime=(v)=>{s.master.gain.value=v;};s.setVolumes({music:.3,ambience:.4,voice:.7},{persist:false});
assert.equal(s.master.gain.value,.4);
s.startMusic();s.playVoice('ada-first-dialogue');
const fx1=s.play('door-open'),fx2=s.play('door-close');
assert(fx1&&fx2);assert.notEqual(fx1.source,fx2.source);assert(s.active.has(fx1)&&s.active.has(fx2));
assert.equal(s.music.paused,false);assert.equal(s.voice.paused,false);
assert.equal(s.music.loop,true);assert.equal(s.music.src,mediaConfig.music);assert.equal(s.voice.src,mediaConfig.voices['ada-first-dialogue']);assert.equal(s.voice.volume,.7);assert(Math.abs(s.music.volume-.3*.42)<1e-8);
s.setVolumes({music:.2,ambience:.25,voice:.5},{persist:false});
assert.equal(s.voice.volume,.5);assert(Math.abs(s.music.volume-.2*.42)<1e-8);
s.stopVoice();assert.equal(s.music.volume,.2);
s.playVoice('ada-old-internet-dialup-help');assert.equal(s.voice.src,'./assets/audio/ada/aold1.mp3');assert.equal(s.voice.volume,.5);assert(Math.abs(s.music.volume-.2*.42)<1e-8);s.stopVoice();
const player={x:51,y:34,angle:0};s.update(player,.7,.016,true,{note6Read:true},'apartment');
for(const type of ['phone1','mug','terminal4','ada'])s.interact(type,{x:52,y:35});
for(const name of ['rain','door-open','door-close','shift','ada-appear','ada-disappear','medical','arcade-move','arcade-lock','arcade-line','ring','glitch'])s.cue(name);
s.quietFor(60);assert(s.quietUntil>s.ctx.currentTime);s.recallPhone(2);
const rings=[],cue=s.cue.bind(s);s.cue=(name,target,options)=>{if(name==='ring')rings.push(options);return cue(name,target,options);};
s.ctx.currentTime=2.9;s.update(player,0,.016,true,{note8Read:true},'apartment');assert.equal(rings.length,0);
s.ctx.currentTime=3.1;s.update(player,0,.016,true,{note8Read:true},'apartment');assert.equal(rings.length,1);assert.equal(rings[0].priority,true);
s.ctx.currentTime=3.2;s.update(player,0,.016,true,{note8Read:true},'apartment');assert.equal(rings.length,1);
s.setMood('final');s.update(player,0,.016,false,{},'hospital');s.focus(false);assert.equal(s.ctx.state,'suspended');s.focus(true);s.silence();
assert(s.sources.length===11);console.log('PASS layered audio: '+SAMPLE_FILES.length+' files loaded; silence, local sources, footsteps and finite parameters');
