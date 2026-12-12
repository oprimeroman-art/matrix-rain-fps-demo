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
globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>{const b=readFileSync(url);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}});
globalThis.setTimeout=()=>1;globalThis.clearTimeout=()=>{};
const {Soundscape,SAMPLE_FILES}=await import('../src/audio.js?v=oldweb1');
const s=new Soundscape();s.startAmbient();await s.ready;assert.equal(s.buffers.size,SAMPLE_FILES.length);
const player={x:51,y:34,angle:0};s.update(player,.7,.016,true,{note6Read:true},'apartment');
for(const type of ['phone1','mug','terminal4','ada'])s.interact(type,{x:52,y:35});
for(const name of ['rain','door-open','door-close','shift','ada-appear','ada-disappear','medical','arcade-move','arcade-lock','arcade-line','ring','glitch'])s.cue(name);
s.quietFor(60);assert(s.quietUntil>s.ctx.currentTime);s.recallPhone(2);
const rings=[],cue=s.cue.bind(s);s.cue=(name,target,options)=>{if(name==='ring')rings.push(options);return cue(name,target,options);};
s.ctx.currentTime=2.9;s.update(player,0,.016,true,{note8Read:true},'apartment');assert.equal(rings.length,0);
s.ctx.currentTime=3.1;s.update(player,0,.016,true,{note8Read:true},'apartment');assert.equal(rings.length,1);assert.equal(rings[0].priority,true);
s.ctx.currentTime=3.2;s.update(player,0,.016,true,{note8Read:true},'apartment');assert.equal(rings.length,1);
s.setMood('final');s.update(player,0,.016,false,{},'hospital');s.focus(false);assert.equal(s.ctx.state,'suspended');s.focus(true);s.silence();
assert(s.sources.length===11);console.log('PASS natural sample audio: '+SAMPLE_FILES.length+' files loaded; silence, local sources, footsteps and finite parameters');
