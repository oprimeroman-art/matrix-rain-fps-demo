import assert from 'node:assert/strict';
const finite=(...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n));};
function param(){return {value:0,setValueAtTime:finite,exponentialRampToValueAtTime:finite,setTargetAtTime:finite,cancelScheduledValues:finite};}
function node(){return {gain:param(),pan:param(),frequency:param(),Q:param(),connect(){},disconnect(){},start:finite,stop:finite,setPosition:finite};}
class AudioContext{
 constructor(){this.currentTime=1;this.sampleRate=8000;this.state='running';this.destination=node();this.listener=Object.fromEntries(['positionX','positionY','positionZ','forwardX','forwardY','forwardZ','upX','upY','upZ'].map(k=>[k,param()]));}
 createGain=node;createPanner=node;createStereoPanner=node;createOscillator=node;createBiquadFilter=node;createBufferSource=node;
 createBuffer(ch,length,rate){assert(length>0&&rate>0);return {getChannelData:()=>new Float32Array(length)};}
 suspend(){this.state='suspended';}resume(){this.state='running';}
}
globalThis.window={AudioContext};
globalThis.setTimeout=()=>1;globalThis.clearTimeout=()=>{};
const {Soundscape}=await import('../src/audio.js?v=polish3');
const s=new Soundscape();s.startAmbient();
const player={x:51,y:34,angle:0};s.update(player,.7,.016,true,{note6Read:true},'apartment');
for(const type of ['phone1','mug','terminal4','ada'])s.interact(type,{x:52,y:35});
for(const name of ['rain','door-open','door-close','shift','ada-appear','ada-disappear','medical','arcade-move','arcade-lock','arcade-line','ring','glitch'])s.cue(name);
s.setMood('final');s.update(player,0,.016,false,{},'hospital');s.focus(false);assert.equal(s.ctx.state,'suspended');s.focus(true);s.silence();
assert(s.sources.length===8);console.log('PASS audio graph: 8 local sources, footsteps, cues, focus, silence; finite parameters');
