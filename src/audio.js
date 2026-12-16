// Original procedural audio for VOLATILE. No copyrighted game recordings or external assets.
export class AudioSystem {
  constructor() {
    this.ctx = null; this.master = 0.7; this.sfx = 0.8; this.music = 0.35; this.muted = false;
    this.musicTimer = null; this.musicStep = 0; this.lastFootstep = 0;
    try { this.master = Number(localStorage.getItem('volatile-volume-master') ?? .7); this.sfx = Number(localStorage.getItem('volatile-volume-sfx') ?? .8); this.music = Number(localStorage.getItem('volatile-volume-music') ?? .35); this.muted = localStorage.getItem('volatile-audio-muted') === 'true'; } catch {}
  }
  unlock() {
    if (!this.ctx) { const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false; this.ctx = new Ctx(); }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.musicTimer) this.startMusic();
    return true;
  }
  gain(value) { const g=this.ctx.createGain(); g.gain.value=value; g.connect(this.ctx.destination); return g; }
  tone(freq, duration, type='sine', volume=.12, endFreq=null, destination=null, when=0) {
    if (!this.ctx || this.muted) return;
    const t=this.ctx.currentTime+when, osc=this.ctx.createOscillator(), gain=this.ctx.createGain();
    osc.type=type; osc.frequency.setValueAtTime(Math.max(20,freq),t);
    if(endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20,endFreq),t+duration);
    gain.gain.setValueAtTime(Math.max(.0001,volume*this.sfx*this.master),t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain); gain.connect(destination||this.ctx.destination); osc.start(t); osc.stop(t+duration+.02);
  }
  noise(duration=.12, volume=.12, filter=1800) {
    if(!this.ctx||this.muted)return;
    const n=Math.floor(this.ctx.sampleRate*duration), buffer=this.ctx.createBuffer(1,n,this.ctx.sampleRate), data=buffer.getChannelData(0);
    for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);
    const src=this.ctx.createBufferSource(), f=this.ctx.createBiquadFilter(), g=this.ctx.createGain();
    src.buffer=buffer; f.type='lowpass'; f.frequency.value=filter; g.gain.value=volume*this.sfx*this.master;
    src.connect(f);f.connect(g);g.connect(this.ctx.destination);src.start();
  }
  gun(kind='rifle') {
    this.unlock(); const presets={rifle:[105,.19,.24],smg:[145,.09,.14],shotgun:[68,.32,.34]},p=presets[kind]||presets.rifle;
    this.tone(p[0],p[1],'sawtooth',p[2],28);this.noise(p[1],p[2]*.9,kind==='shotgun'?850:2400);
    this.tone(kind==='shotgun'?48:72,.12,'sine',.12,25,.0);
  }
  reload(){this.unlock();this.tone(620,.055,'square',.055,420);this.tone(390,.08,'square',.05,250,.0,.16);this.noise(.06,.035,3200);}
  weapon(){this.unlock();this.tone(460,.07,'triangle',.07,720);this.tone(720,.08,'triangle',.05,520,.0,.08);}
  impact(){this.unlock();this.noise(.075,.07,1100);this.tone(115,.09,'triangle',.045,55);}
  hit(){this.unlock();this.tone(220,.12,'sine',.08,90);}
  explosion(){this.unlock();this.noise(.8,.3,500);this.tone(58,.75,'sawtooth',.24,24);}
  step(running=false){this.unlock();const now=this.ctx?.currentTime||0;if(now-this.lastFootstep<(running?.28:.43))return;this.lastFootstep=now;this.noise(.055,running?.075:.045,650);this.tone(running?82:65,.07,'sine',.035,35);}
  startMusic(){
    if(!this.ctx||this.musicTimer)return;
    // Original low-key tactical pulse: minor-key synth ostinato, bass and soft percussion.
    const notes=[55,65.41,73.42,65.41,49,58.27,65.41,58.27];
    this.musicTimer=setInterval(()=>{
      if(!this.ctx||this.muted||this.music<=.001||this.ctx.state!=='running')return;
      const i=this.musicStep++%notes.length, t=this.ctx.currentTime;
      const master=this.ctx.createGain();master.gain.value=this.music*this.master*.22;master.connect(this.ctx.destination);
      const o=this.ctx.createOscillator(),g=this.ctx.createGain(),f=this.ctx.createBiquadFilter();
      o.type='triangle';o.frequency.value=notes[i];f.type='lowpass';f.frequency.value=260;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+.42);
      o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+.44);
      if(i%2===0){const kick=this.ctx.createOscillator(),kg=this.ctx.createGain();kick.frequency.setValueAtTime(95,t);kick.frequency.exponentialRampToValueAtTime(38,t+.12);kg.gain.setValueAtTime(.0001,t);kg.gain.linearRampToValueAtTime(this.music*this.master*.13,t+.008);kg.gain.exponentialRampToValueAtTime(.0001,t+.15);kick.connect(kg);kg.connect(this.ctx.destination);kick.start(t);kick.stop(t+.16);}
    },260);
  }
  setVolumes(master,sfx,music){this.master=master;this.sfx=sfx;this.music=music;try{localStorage.setItem('volatile-volume-master',master);localStorage.setItem('volatile-volume-sfx',sfx);localStorage.setItem('volatile-volume-music',music);}catch{}}
  setMuted(value){this.muted=value;try{localStorage.setItem('volatile-audio-muted',String(value));}catch{}}
  stop(){if(this.musicTimer){clearInterval(this.musicTimer);this.musicTimer=null;}}
}