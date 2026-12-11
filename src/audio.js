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
    osc.start(t);osc.stop(t+duration+.03);
  }
  cue(name){
    if(!this.ensure())return;
    if(name==="paper"){
      this.tone(620,.035,"square",.018);
      this.tone(390,.055,"triangle",.014,.045);
    }else if(name==="glitch"){
      this.tone(92,.16,"sawtooth",.055);
      this.tone(47,.28,"square",.028,.04);
      this.tone(740,.045,"square",.018,.22);
    }else if(name==="terminal"){
      this.tone(58,.55,"sine",.035);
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
    clearTimeout(this.silenceTimer);
    const t=this.ctx.currentTime;
    this.ambientGain.gain.cancelScheduledValues(t);
    this.ambientGain.gain.setTargetAtTime(.0001,t,.08);
    this.silenceTimer=setTimeout(()=>{
      if(this.ambientGain&&this.ctx){
        this.ambientGain.gain.setTargetAtTime(this.mood==="final"?.014:.022,this.ctx.currentTime,1.2);
      }
    },ms);
  }
}
