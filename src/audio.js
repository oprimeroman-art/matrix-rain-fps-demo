export class Soundscape{
  constructor(){
    this.ctx=null;this.master=null;this.ambientGain=null;
    this.ambientOscillators=[];this.mood="neutral";this.silenceTimer=0;
  }
  ensure(){
    try{
      if(!this.ctx){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return false;
        this.ctx=new Audio();
        this.master=this.ctx.createGain();
        this.master.gain.value=.42;
        this.master.connect(this.ctx.destination);
      }
      if(this.ctx.state==="suspended")this.ctx.resume();
      return true;
    }catch(_){return false;}
  }
  tone(freq,duration=.12,type="sine",volume=.045,when=0){
    if(!this.ensure())return;
    const t=this.ctx.currentTime+when;
    const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(freq,t);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain);gain.connect(this.master);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
    osc.start(t);osc.stop(t+duration+.03);
  }
  noise(duration=.12,volume=.025,freq=900,when=0){
    if(!this.ensure())return;
    const c=this.ctx,t=c.currentTime+when;
    const frames=Math.ceil(c.sampleRate*duration);
    const buffer=c.createBuffer(1,frames,c.sampleRate),samples=buffer.getChannelData(0);
    for(let i=0;i<frames;i++)samples[i]=(Math.random()*2-1)*Math.pow(1-i/frames,1.7);
    const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
    source.buffer=buffer;filter.type="bandpass";filter.frequency.value=freq;filter.Q.value=.7;
    gain.gain.value=volume;source.connect(filter);filter.connect(gain);gain.connect(this.master);
    source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
    source.start(t);
  }
  sweep(from,to,duration=.24,volume=.035,type="triangle",when=0){
    if(!this.ensure())return;
    const c=this.ctx,t=c.currentTime+when,osc=c.createOscillator(),gain=c.createGain();
    osc.type=type;osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+duration);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain);gain.connect(this.master);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
    osc.start(t);osc.stop(t+duration+.01);
  }
  cue(name){
    if(!this.ensure())return;
    if(name==="key"){
      this.noise(.025,.025,1700);this.tone(620,.035,"triangle",.013);
    }else if(name==="medical"){
      this.tone(820,.095,"sine",.025);
    }else if(name==="ring"){
      for(const d of [0,.16,.32,.72,.88,1.04]){this.tone(780,.11,"sine",.038,d);this.tone(1020,.10,"triangle",.016,d);}
    }else if(name==="receiver"){
      this.noise(.09,.046,350);this.tone(140,.07,"triangle",.025);
    }else if(name==="arcade-move"){
      this.tone(260,.025,"square",.009);
    }else if(name==="arcade-lock"){
      this.noise(.05,.022,420);this.tone(110,.065,"triangle",.022);
    }else if(name==="arcade-line"){
      this.tone(520,.08,"square",.018);this.tone(780,.12,"square",.015,.06);
    }else if(name==="rain"){
      this.noise(.62,.016,520);this.noise(.44,.009,1450,.12);
      this.sweep(180,120,.68,.010,"sine");
    }else if(name==="door-close"){
      this.noise(.22,.040,115);this.sweep(310,48,.42,.045,"sine");
      this.tone(42,.24,"triangle",.024,.18);
    }else if(name==="door-open"){
      this.sweep(48,310,.52,.038,"sine");this.noise(.12,.022,1650,.36);
      this.tone(440,.055,"square",.014,.49);
    }else if(name==="screen-on"){
      this.noise(.09,.035,1800);this.sweep(180,720,.16,.026,"triangle");
    }else if(name==="screen-off"){
      this.sweep(440,70,.15,.022);this.noise(.08,.017,800);
    }else if(name==="pickup"){
      this.tone(520,.065,"triangle",.030);this.tone(780,.09,"triangle",.025,.045);
    }else if(name==="shift"){
      this.noise(.36,.045,160);this.sweep(95,32,.48,.045,"sine");
      this.noise(.08,.018,1800,.13);this.noise(.10,.015,1300,.31);
    }else if(name==="ada-disappear"){
      this.sweep(920,110,.48,.028,"sine");this.noise(.24,.026,2100);
    }else if(name==="ada-appear"){
      this.sweep(110,660,.38,.023,"sine");this.noise(.19,.019,1300);
    }else if(name==="flicker"){
      this.noise(.055,.027,2200);this.tone(82,.09,"triangle",.025);
    }else if(name==="paper"){
      this.noise(.10,.023,1600);
      this.tone(620,.035,"square",.018);
      this.tone(390,.055,"triangle",.014,.045);
    }else if(name==="glitch"){
      this.noise(.19,.065,1400);this.noise(.06,.040,2500,.17);
      this.tone(92,.16,"sawtooth",.055);
      this.tone(47,.28,"square",.028,.04);
      this.tone(740,.045,"square",.018,.22);
    }else if(name==="terminal"){
      this.noise(.04,.023,1000);this.tone(58,.55,"sine",.035);
      this.tone(116,.36,"triangle",.018,.12);
    }else if(name==="glass"){
      this.tone(880,.34,"sine",.022);
      this.tone(1320,.24,"sine",.012,.07);
    }else if(name==="whisper"){
      this.tone(220,.42,"sine",.014);
      this.tone(164,.52,"triangle",.01,.12);
    }else if(name==="exit"){
      this.tone(54,.95,"sine",.04);
      this.tone(108,.72,"sine",.022,.08);
    }else if(name==="stay"){
      this.tone(310,.045,"square",.022,1.25);
    }
  }
  startAmbient(){
    if(!this.ensure()||this.ambientOscillators.length)return;
    const filter=this.ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=170;
    this.ambientGain=this.ctx.createGain();this.ambientGain.gain.value=.0001;
    filter.connect(this.ambientGain);this.ambientGain.connect(this.master);
    for(const [freq,type,vol] of [[48,"sine",1],[72,"triangle",.34]]){
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
      osc.type=type;osc.frequency.value=freq;gain.gain.value=vol;
      osc.connect(gain);gain.connect(filter);osc.start();this.ambientOscillators.push(osc,gain);
    }
    this.ambientGain.gain.setTargetAtTime(.022,this.ctx.currentTime,1.6);
  }
  setMood(mood){
    this.mood=mood;
    if(!this.ensure()||!this.ambientOscillators.length)return;
    const base=mood==="sad"?43:mood==="final"?37:48;
    const t=this.ctx.currentTime;
    this.ambientOscillators[0].frequency.setTargetAtTime(base,t,1.4);
    this.ambientOscillators[2].frequency.setTargetAtTime(base*1.5,t,1.8);
    if(this.ambientGain)this.ambientGain.gain.setTargetAtTime(mood==="final"?.014:.022,t,1.5);
  }
  silence(ms=2000){
    if(!this.ensure()||!this.ambientGain)return;
    this.ended=true;
    for(const source of this.sources||[])source.gain.gain.setTargetAtTime(0,this.ctx.currentTime,.08);
    this.music?.pause();
    clearTimeout(this.silenceTimer);
    const t=this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(t);
    this.ambientGain.gain.setTargetAtTime(.0001,t,.08);
    this.silenceTimer=setTimeout(()=>{
      if(this.ambientGain&&this.ctx&&!this.ended){
        this.ambientGain.gain.setTargetAtTime(this.mood==="final"?.014:.022,this.ctx.currentTime,1.2);
      }
    },ms);
  }
  async loadMedia(url){
    // Optional authored recordings. No synthetic dialogue or replacement music.
    try{const response=await fetch(url);if(response.ok)this.media=await response.json();}catch(_){this.media={};}
  }
  playVoice(id){
    this.stopVoice();
    const url=this.media?.voices?.[id];
    if(url){this.voice=new Audio(url);this.voice.volume=.85;this.voice.play().catch(()=>{});}
  }
  stopVoice(){if(this.voice){this.voice.pause();this.voice=null;}}
  focus(active){
    if(!this.ctx)return;
    if(!active){this.ctx.suspend();this.music?.pause();this.voice?.pause();}
    else{this.ctx.resume();this.music?.play().catch(()=>{});this.voice?.play().catch(()=>{});}
  }
  makeSource(def){
    const c=this.ctx, gain=c.createGain(),p=c.createPanner();
    p.panningModel="HRTF";p.distanceModel="inverse";p.refDistance=1.5;p.maxDistance=20;p.rolloffFactor=1.15;
    p.setPosition(def.x,def.z||1,def.y);
    gain.gain.value=0;gain.connect(p);p.connect(this.master);
    let source;
    if(def.noise){
      if(!this.roomNoise){
        this.roomNoise=c.createBuffer(1,c.sampleRate*3,c.sampleRate);
        const a=this.roomNoise.getChannelData(0);let last=0;
        for(let i=0;i<a.length;i++){last=(last+(Math.random()*2-1)*.025)/1.025;a[i]=last*4;}
      }
      source=c.createBufferSource();source.buffer=this.roomNoise;source.loop=true;
      const filter=c.createBiquadFilter();filter.type="lowpass";filter.frequency.value=def.freq;
      source.connect(filter);filter.connect(gain);
    }else{
      source=c.createOscillator();source.type="sine";source.frequency.value=def.freq;source.connect(gain);
    }
    source.start();return {...def,source,gain,p};
  }
  initRooms(){
    if(this.sources)return;
    this.sources=[
      {room:"wake",x:3.8,y:2.4,freq:72,volume:.010},
      {room:"terminal",x:15.3,y:4,freq:96,volume:.016},
      {room:"office",x:41.25,y:4.35,freq:84,volume:.014},
      {room:"archive",x:36,y:14.3,freq:160,noise:true,volume:.07},
      {room:"server",x:24,y:30.8,freq:230,noise:true,volume:.12},
      {room:"rain",x:14.4,y:43.2,z:2.6,freq:1800,noise:true,volume:.18},
      {room:"kitchen",x:35.5,y:33,freq:58,volume:.010},
      {room:"hospital",x:50.7,y:44.6,freq:180,noise:true,volume:.045}
    ].map(def=>this.makeSource(def));
    if(typeof this.media?.music==="string"){
      this.music=new Audio(this.media.music);this.music.loop=true;
      this.music.volume=Math.max(0,Math.min(1,this.media.musicVolume??.32));this.music.play().catch(()=>{});
    }
    this.footDistance=0;this.nextPulse=0;this.nextRing=0;this.lastRoom="";
  }
  spatialCue(name,target){
    if(!this.ctx)return;
    const listener=this.listener||{...target,angle:0};
    const dx=target.x-listener.x,dy=target.y-listener.y;
    const side=(-Math.sin(listener.angle)*dx+Math.cos(listener.angle)*dy)/Math.max(1,Math.hypot(dx,dy));
    const pan=this.ctx.createStereoPanner(),gain=this.ctx.createGain(),old=this.master;
    pan.pan.value=Math.max(-1,Math.min(1,side));gain.gain.value=1/(1+Math.hypot(dx,dy)*.2);
    gain.connect(pan);pan.connect(old);this.master=gain;
    this.cue(name);this.master=old;
    setTimeout(()=>{gain.disconnect();pan.disconnect();},2200);
  }
  interact(type,target){
    if(!this.ensure())return;
    if(["phone1","phone2","finalphone"].includes(type))this.spatialCue("receiver",target);
    else if(["vase","mug"].includes(type))this.spatialCue("glass",target);
    else if(type!=="ada")this.spatialCue("key",target);
  }
  update(player,travel,dt,inWorld,progress,room){
    this.listener=player;
    // Never start the audio context from requestAnimationFrame: wait for input.
    if(!this.ctx||this.ctx.state!=="running")return;
    this.initRooms();
    if(!this.music&&typeof this.media?.music==="string"){
      this.music=new Audio(this.media.music);this.music.loop=true;
      this.music.volume=Math.max(0,Math.min(1,this.media.musicVolume??.32));this.music.play().catch(()=>{});
    }
    const t=this.ctx.currentTime,L=this.ctx.listener;
    if(L.positionX){
      L.positionX.value=player.x;L.positionY.value=1.68;L.positionZ.value=player.y;
      L.forwardX.value=Math.cos(player.angle);L.forwardY.value=0;L.forwardZ.value=Math.sin(player.angle);
      L.upX.value=0;L.upY.value=1;L.upZ.value=0;
    }else{L.setPosition(player.x,1.68,player.y);L.setOrientation(Math.cos(player.angle),0,Math.sin(player.angle),0,1,0);}
    for(const source of this.sources)source.gain.gain.setTargetAtTime(!progress.ending&&source.room===room?source.volume*(inWorld?1:.28):0,t,.55);
    if(this.ambientGain)this.ambientGain.gain.setTargetAtTime(progress.ending?0:["yard","doorless","final"].includes(room)?.002:.010,t,.8);
    if(inWorld&&travel>0){
      this.footDistance+=travel;
      if(this.footDistance>.67){
        this.footDistance%=.67;
        const outside=room==="yard"||room==="rain";
        this.noise(.10,outside?.033:.022,outside?430:180);
        this.tone(outside?74:58,.075,"sine",.018);
      }
    }
    if(inWorld&&room==="hospital"&&t>this.nextPulse){
      this.nextPulse=t+1.4;this.spatialCue("medical",{x:53,y:43.35});
    }
    const phone=room==="apartment"?(progress.note8Read&&!progress.note9Read?{x:57,y:35}:progress.note6Read&&!progress.note7Read?{x:51,y:35}:null):room==="final"&&!progress.note15Read?{x:51.3,y:55.2}:null;
    if(inWorld&&phone&&t>this.nextRing){this.nextRing=t+8;this.spatialCue("ring",phone);}
  }

}
