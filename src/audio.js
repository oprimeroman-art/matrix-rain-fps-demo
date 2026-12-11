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
    if(name==="rain"){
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
