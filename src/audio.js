import { ANCHORS, PLACEMENTS, roomPoint } from "./world.js?v=continuouswalls1";
const DEFAULT_MUSIC_URL="https://github.com/oprimeroman-art/matrix-rain-fps-demo/releases/download/dead-node-audio-2026-12-12/mainthem.mp3";
const names={
 key:['natural-typing'],medical:[],ring:['natural-phone'],receiver:['natural-receiver'],
 'arcade-move':['natural-typing'],'arcade-lock':['natural-typing'],'arcade-line':[],
 'door-open':['wood-door-open'],'door-close':['wood-door-close'],
 'screen-on':[],'screen-off':[],pickup:['cloth-touch'],shift:['cloth-touch'],
 'ada-appear':[],'ada-disappear':[],flicker:[],paper:['cloth-touch'],glitch:['glitch_003'],
 terminal:['natural-typing'],glass:['natural-cup'],whisper:[],exit:[],stay:[],
 concrete:['footstep_concrete_000','footstep_concrete_001','footstep_concrete_002'],
 wood:['footstep_wood_000','footstep_wood_001','footstep_wood_002'],
 carpet:['footstep_carpet_000','footstep_carpet_001'],grass:['footstep_grass_000','footstep_grass_001'],
 computer:['natural-computer-hum'],fan:['natural-computer-hum'],fridge:['natural-fridge'],rain:['rain-loop']
};
const cueVolume={key:.13,ring:.22,receiver:.18,'arcade-move':.055,'arcade-lock':.08,
 'door-open':.14,'door-close':.13,pickup:.07,shift:.025,paper:.06,glitch:.07,terminal:.12,glass:.14};
export const SAMPLE_FILES=[...new Set(Object.values(names).flat())];
export class Soundscape{
 constructor(){
  this.ctx=null;this.master=null;this.buffers=new Map();this.loading=new Map();
  this.encoded=new Map();this.lastPlayed=new Map();this.variants=new Map();this.active=new Set();
  this.sources=null;this.media={};this.mood='neutral';this.ended=false;this.footDistance=0;
  this.listener={x:0,y:0,angle:0};this.nextRing=0;this.nextPulse=0;this.quietUntil=0;
  this.volumes={music:.32,ambience:.65,voice:.85};this.hasSavedVolumes=false;this.musicStarted=false;this.musicSource=null;
  try{
   const saved=JSON.parse(localStorage.getItem('dead-node-audio-v1')||'null');
   if(saved&&typeof saved==='object'){this.volumes={...this.volumes,...this.clampVolumes(saved)};this.hasSavedVolumes=true;}
  }catch(_){}
 }
 clampVolumes(values={}){
  const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(Number(v))?Number(v):0));
  return {music:clamp(values.music??this.volumes.music),ambience:clamp(values.ambience??this.volumes.ambience),voice:clamp(values.voice??this.volumes.voice)};
 }
 getVolumes(){return {...this.volumes};}
 setVolumes(values,{persist=true}={}){
  this.volumes=this.clampVolumes(values);
  if(this.master&&this.ctx)this.master.gain.setTargetAtTime(this.volumes.ambience,this.ctx.currentTime,.06);
  if(this.voice)this.voice.volume=this.volumes.voice;
  this.applyMusicVolume();
  if(persist){
   try{localStorage.setItem('dead-node-audio-v1',JSON.stringify(this.volumes));this.hasSavedVolumes=true;}catch(_){}
  }
  return this.getVolumes();
 }
 applyMusicVolume(){
  const duck=this.voice&&!this.voice.paused?0.42:1;
  if(this.music)this.music.volume=this.volumes.music*duck;
 }
 async loadMedia(url){
  try{
   const r=await fetch(url);
   if(!r.ok)throw Error('Media manifest HTTP '+r.status);
   const media=await r.json();
   this.media=media&&typeof media==='object'?media:{};
  }catch(error){
   console.warn('Audio manifest could not load:',error.message);
   this.media={};
  }
  if(typeof this.media.music!=='string')this.media.music=DEFAULT_MUSIC_URL;
  if(!this.hasSavedVolumes)this.setVolumes({
   music:this.media.musicVolume??.32,ambience:this.media.ambienceVolume??.65,voice:this.media.voiceVolume??.85
  },{persist:false});
  this.syncMusicSource();
  for(const name of SAMPLE_FILES)this.fetchSample(name);
  return this.media;
 }
 syncMusicSource(){
  if(!this.music)return;
  const src=this.media.music||DEFAULT_MUSIC_URL;
  if(this.musicSource===src)return;
  this.musicSource=src;
  this.music.src=src;
  this.music.load?.();
  if(this.musicStarted)this.playMusic();
 }
 playMusic(){
  if(!this.music)return null;
  this.applyMusicVolume();
  const started=this.music.play();
  if(started&&typeof started.catch==='function')started.catch(error=>console.warn('Background music could not start:',error.message));
  return started;
 }
 startMusic(){
  this.musicStarted=true;
  if(!this.music){
   const src=this.media.music||DEFAULT_MUSIC_URL;
   this.music=new Audio(src);this.musicSource=src;this.music.loop=true;this.music.preload='auto';this.music.playsInline=true;
   this.music.addEventListener?.('error',()=>console.warn('Background music failed to load:',this.music?.error?.code||'unknown',src));
  }else this.syncMusicSource();
  return this.playMusic();
 }
 fetchSample(name){
  if(!this.encoded.has(name)){
   const url=new URL('../assets/audio/'+name+'.mp3',import.meta.url);
   const p=fetch(url).then(r=>{if(!r.ok)throw Error('Missing audio: '+name);return r.arrayBuffer();});
   p.catch(error=>console.warn(error.message));this.encoded.set(name,p);
  }
  return this.encoded.get(name);
 }
 loadSample(name){
  if(!this.loading.has(name)){
   const p=this.fetchSample(name).then(b=>this.ctx.decodeAudioData(b.slice(0))).then(buffer=>{this.buffers.set(name,buffer);return buffer;});
   p.catch(error=>console.warn('Audio decode failed: '+name,error.message));this.loading.set(name,p);
  }
  return this.loading.get(name);
 }
 ensure(){
  try{
   if(!this.ctx){
    const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return false;
    this.ctx=new Context();this.master=this.ctx.createGain();this.master.gain.value=this.volumes.ambience;this.master.connect(this.ctx.destination);
    this.ready=Promise.allSettled(SAMPLE_FILES.map(name=>this.loadSample(name)));
   }
   if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
   return true;
  }catch(_){return false;}
 }
 makePanner(target){
  const p=this.ctx.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';
  p.refDistance=1.6;p.maxDistance=24;p.rolloffFactor=1;
  p.setPosition(target.x,target.z??1,target.y);p.connect(this.master);return p;
 }
 play(name,{target=null,volume=1,rate=1,delay=0,loop=false}={}){
  if(!this.ensure()||this.ended)return;
  const options=names[name]||[name],index=this.variants.get(name)||0;
  if(!options.length)return null;
  const file=options[index%options.length];this.variants.set(name,index+1);
  const requested=this.ctx.currentTime;
  const start=buffer=>{
   if(this.ended||(!loop&&this.ctx.currentTime-requested>1.5)||this.active.size>24)return null;
   const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();
   source.buffer=buffer;source.loop=loop;source.playbackRate.value=rate;
   gain.gain.value=volume;source.connect(gain);let panner=null;
   if(target){panner=this.makePanner(target);gain.connect(panner);}else gain.connect(this.master);
   const voice={source,gain,panner,name};this.active.add(voice);
   source.onended=()=>{source.disconnect();gain.disconnect();panner?.disconnect();this.active.delete(voice);};
   source.start(this.ctx.currentTime+delay);return voice;
  };
  if(this.buffers.has(file))return start(this.buffers.get(file));
  this.loadSample(file).then(start).catch(()=>{});return null;
 }
 cue(name,target=null,{priority=false}={}){
  if(!this.ensure())return;
  const now=this.ctx.currentTime;
  if(now-(this.lastPlayed.get(name)??-10)<.055)return;
  this.lastPlayed.set(name,now);
  if((now<this.quietUntil&&!priority)||names[name]?.length===0)return;
  this.play(name,{target,volume:cueVolume[name]??.10});
 }
 spatialCue(name,target){this.cue(name,target);}
 startAmbient(){this.ensure();}
 initRooms(){
  if(this.sources)return;
  this.sources=[
   {room:'wake',x:3.35,y:2.55,sample:'computer',volume:.06},
   {room:'terminal',x:15.3,y:4.15,sample:'computer',volume:.065},
   {room:'office',x:41.25,y:4.35,sample:'fan',volume:.05},
   {room:'archive',x:36,y:14.3,sample:'fan',volume:.035},
   {room:'server',x:24,y:30.8,sample:'fan',volume:.09},
   {room:'rain',x:14.4,y:43.2,z:2.6,sample:'rain',volume:.20},
   {room:'kitchen',x:35.5,y:33,sample:'fridge',volume:.07},
   {room:'dialup',x:73.0,y:14.6,sample:'computer',volume:.055},
   {room:'lan',x:77.1,y:33.2,sample:'fan',volume:.065},
   {room:'routing',x:77.1,y:50.7,sample:'fan',volume:.055},
   {room:'homepage',x:73.0,y:59.4,sample:'computer',volume:.045}
  ];
  const ids={wake:'jack-desk',terminal:'node04-console',office:'office-tower',archive:'archive-rack-a',server:'server-rack-a',kitchen:'kitchen-fridge',hospital:'coma-bed'};
  for(const source of this.sources){const translated=roomPoint(source.room,source.x,source.y);source.x=translated.x;source.y=translated.y;const p=PLACEMENTS.find(p=>p.id===ids[source.room]);if(p){source.x=p.x;source.y=p.y;}}
 }
 update(player,travel,dt,inWorld,progress,room){
  this.listener=player;if(!this.ctx||this.ctx.state!=='running')return;
  this.initRooms();const c=this.ctx,t=c.currentTime,L=c.listener;
  if(L.positionX){
   L.positionX.value=player.x;L.positionY.value=1.68;L.positionZ.value=player.y;
   L.forwardX.value=Math.cos(player.angle);L.forwardY.value=0;L.forwardZ.value=Math.sin(player.angle);
   L.upX.value=0;L.upY.value=1;L.upZ.value=0;
  }else{L.setPosition(player.x,1.68,player.y);L.setOrientation(Math.cos(player.angle),0,Math.sin(player.angle),0,1,0);}
  const playing=!progress.ending&&!this.ended;
  for(const def of this.sources){
   if(playing&&def.room===room&&!def.voice&&this.buffers.has(names[def.sample][0]))
    def.voice=this.play(def.sample,{target:def,volume:0,loop:true});
   if(def.voice)def.voice.gain.gain.setTargetAtTime(playing&&t>=this.quietUntil&&def.room===room?def.volume*(inWorld?1:.22):0,t,.45);
  }
  if(playing&&this.musicStarted&&!this.music)this.startMusic();
  this.applyMusicVolume();
  if(!playing)return;
  if(inWorld&&travel>0){
   this.footDistance+=travel;
   if(this.footDistance>.67){
    this.footDistance%=.67;
    const surface=room==='yard'?'grass':['mother','apartment','kitchen'].includes(room)?'wood':room==='doorless'?'carpet':'concrete';
    this.play(surface,{volume:t<this.quietUntil?.065:room==='rain'?.17:.13,rate:.96+Math.random()*.08});
   }
  }
  const phone=room==='apartment'?(progress.note8Read&&!progress.note9Read?ANCHORS.phone:progress.note6Read&&!progress.note7Read?ANCHORS.phone:null):room==='final'&&!progress.note15Read?ANCHORS.finalphone:null;
  const recalling=room==='apartment'&&progress.note8Read&&!progress.note9Read;
  if(inWorld&&phone&&(recalling||t>=this.quietUntil)&&t>=this.nextRing){this.nextRing=t+8;this.cue('ring',phone,{priority:recalling});}
 }
 stopCue(name){
  for(const v of this.active)if(v.name===name){try{v.source.stop();}catch(_){}this.active.delete(v);}
 }
 interact(type,target){
  if(['phone1','phone2','finalphone'].includes(type)){this.quietUntil=0;this.stopCue('ring');this.spatialCue('receiver',target);}
  else if(['vase','mug'].includes(type))this.spatialCue('glass',target);
  else if(['thought1','terminal4','snake','tetris','serverlog','integrity','modemManual','dialup','lan','route','bbs','homepage','webback'].includes(type))this.spatialCue('key',target);
 }
 recallPhone(delay=2){this.stopCue('ring');this.nextRing=(this.ctx?.currentTime||0)+delay;}
 quietFor(seconds){this.quietUntil=(this.ctx?.currentTime||0)+seconds;this.stopCue('ring');}
 setMood(mood){this.mood=mood;}
 playVoice(id){
  this.stopVoice();const url=this.media.voices?.[id];
  if(typeof url==='string'){
   const voice=new Audio(url);this.voice=voice;voice.preload='auto';voice.volume=this.volumes.voice;
   const refresh=()=>{if(this.voice===voice)this.applyMusicVolume();};
   voice.addEventListener?.('play',refresh);
   voice.addEventListener?.('pause',refresh);
   voice.addEventListener?.('ended',refresh);
   const started=voice.play();
   refresh();
   if(started&&typeof started.then==='function')
    started.then(refresh).catch(error=>{console.warn('Ada voice could not start:',error.message);refresh();});
  }
 }
 stopVoice(){
  if(this.voice){this.voice.pause();this.voice.currentTime=0;this.voice=null;this.applyMusicVolume();}
 }
 focus(active,{keepMusic=false}={}){
  // Music is an HTML audio element and can run before the environment context.
  // Pause the world and voice in menus without interrupting the main theme.
  if(!active){this.ctx?.suspend();if(!keepMusic)this.music?.pause();this.voice?.pause();}
  else{this.ctx?.resume().catch(()=>{});if(!this.ended&&this.musicStarted)this.music?.play().catch(()=>{});this.voice?.play().catch(()=>{});}
 }
 silence(){
  if(!this.ctx)return;
  this.ended=true;this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.25);this.musicStarted=false;this.music?.pause();this.stopVoice();
 }
}
