// HORRROR — синтезатор звука на WebAudio (без внешних файлов).
// Всё генерируется кодом: ветер, скрипы, сердцебиение, шёпот, скример.

export class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.volume = 0.55;
    this.musicVolume = 0.35;
    this.effectsVolume = 1;
    this.effectsGain = null;
    this.musicGain = null;
    this.heartbeatTimer = null;
    this.heartbeatIntensity = 0;
    this.creakTimer = null;
    this.windGain = null;
    this.rainGain = null;this.rainActive=false;
    this.noiseCache = new Map();
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);
    this.effectsGain = this.ctx.createGain();
    this.effectsGain.gain.value = this.effectsVolume;
    this.effectsGain.connect(this.master);
    this._startWind();
    this._startRain();
    this._startMusic();
    this._scheduleCreaks();
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : this.volume;
  }

  setVolume(volume) {
    this.volume = volume;
    if (this.master) this.master.gain.value = this.muted ? 0 : volume;
  }

  setEffectsVolume(volume) {
    this.effectsVolume = volume;
    if (this.effectsGain) this.effectsGain.gain.value = volume;
  }

  setMusicVolume(volume) {
    this.musicVolume = volume;
    if (this.musicGain) this.musicGain.gain.value = volume * .07;
  }

  _startMusic() {
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicVolume * .07;
    this.musicGain.connect(this.master);
    for (const freq of [55, 82.41, 110.7]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine'; osc.frequency.value = freq;
      osc.connect(this.musicGain); osc.start();
    }
  }

  _noiseBuffer(seconds = 2) {
    if (this.noiseCache.has(seconds)) return this.noiseCache.get(seconds);
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseCache.set(seconds, buf);
    return buf;
  }

  _startWind() {
    if (!this.ctx) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(4);
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.05;
    // медленное дыхание ветра
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain);
    lfoGain.connect(this.windGain.gain);
    src.connect(filter);
    filter.connect(this.windGain);
    this.windGain.connect(this.effectsGain);
    src.start();
    lfo.start();
  }

  _startRain() {
    const source=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter();
    source.buffer=this._noiseBuffer(4);source.loop=true;filter.type='highpass';filter.frequency.value=1000;
    this.rainGain=this.ctx.createGain();this.rainGain.gain.value=0;
    source.connect(filter);filter.connect(this.rainGain);this.rainGain.connect(this.effectsGain);source.start();
  }
  setRain(active) {
    if(!this.rainGain||this.rainActive===Boolean(active))return;
    this.rainActive=Boolean(active);const now=this.ctx.currentTime;
    this.rainGain.gain.cancelScheduledValues(now);this.rainGain.gain.setTargetAtTime(this.rainActive?.035:0,now,.25);
  }

  _scheduleCreaks() {
    if (!this.ctx) return;
    const tick = () => {
      if (this.ctx) this.creak();
      this.creakTimer = setTimeout(tick, 6000 + Math.random() * 14000);
    };
    this.creakTimer = setTimeout(tick, 4000);
  }

  creak() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    const f0 = 90 + Math.random() * 120;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f0 * (0.6 + Math.random() * 0.5), t + 0.5 + Math.random() * 0.6);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.03 + Math.random() * 0.03, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 500 + Math.random() * 600;
    filter.Q.value = 6;
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.effectsGain);
    osc.start(t);
    osc.stop(t + 1.2);
  }

  stoneImpact(pan = 0, distanceGain = 1) {
    if (!this.ctx || distanceGain<=0) return;
    const t=this.ctx.currentTime;
    const src=this.ctx.createBufferSource(); src.buffer=this._noiseBuffer(.12);
    const filter=this.ctx.createBiquadFilter(); filter.type='bandpass'; filter.frequency.value=1800; filter.Q.value=1.4;
    const gain=this.ctx.createGain(); gain.gain.setValueAtTime(Math.max(.0001,.12*distanceGain),t); gain.gain.exponentialRampToValueAtTime(.0001,t+.14);
    src.connect(filter); filter.connect(gain);
    if (this.ctx.createStereoPanner) {
      const stereo=this.ctx.createStereoPanner(); stereo.pan.value=Math.max(-1,Math.min(1,pan));
      gain.connect(stereo); stereo.connect(this.effectsGain);
    } else gain.connect(this.effectsGain);
    src.start(t); src.stop(t+.15);
  }

  // Low, short directional footsteps; shared noise buffers avoid allocations.
  monsterStep(pan=0, distanceGain=1) {
    if (!this.ctx || distanceGain<=0) return;
    const t=this.ctx.currentTime, src=this.ctx.createBufferSource(); src.buffer=this._noiseBuffer(.12);
    const filter=this.ctx.createBiquadFilter(); filter.type='lowpass'; filter.frequency.value=230;
    const gain=this.ctx.createGain(); gain.gain.setValueAtTime(Math.max(.0001,.18*distanceGain),t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.18);
    src.connect(filter); filter.connect(gain);
    if(this.ctx.createStereoPanner) { const p=this.ctx.createStereoPanner(); p.pan.value=Math.max(-1,Math.min(1,pan)); gain.connect(p); p.connect(this.effectsGain); }
    else gain.connect(this.effectsGain);
    src.start(t); src.stop(t+.18);
  }
  // A short synthetic double bell, routed through effects volume. Distance and
  // wall attenuation are determined by the game's spatial acoustics.
  clockRing(pan=0,distanceGain=1) {
    if(!this.ctx || !this.effectsGain || distanceGain<=0)return;
    const t=this.ctx.currentTime, gain=this.ctx.createGain();
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(Math.max(.00011,.085*distanceGain),t+.01);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.55);
    if(this.ctx.createStereoPanner){const p=this.ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(p);p.connect(this.effectsGain);}
    else gain.connect(this.effectsGain);
    for(const [frequency,offset] of [[880,0],[1320,.12]]){
      const osc=this.ctx.createOscillator();osc.type='sine';osc.frequency.setValueAtTime(frequency,t+offset);
      osc.connect(gain);osc.start(t+offset);osc.stop(t+.56);
    }
  }
  radioPulse(pan=0,distanceGain=1) {
    if (!this.ctx || distanceGain<=0) return;
    const t=this.ctx.currentTime,src=this.ctx.createBufferSource(); src.buffer=this._noiseBuffer(.4);
    const filter=this.ctx.createBiquadFilter(); filter.type='bandpass'; filter.frequency.value=1250; filter.Q.value=2;
    const gain=this.ctx.createGain(); gain.gain.setValueAtTime(Math.max(.0001,.04*distanceGain),t); gain.gain.exponentialRampToValueAtTime(.0001,t+.4);
    src.connect(filter); filter.connect(gain);
    if(this.ctx.createStereoPanner) { const p=this.ctx.createStereoPanner(); p.pan.value=Math.max(-1,Math.min(1,pan)); gain.connect(p); p.connect(this.effectsGain); }
    else gain.connect(this.effectsGain);
    src.start(t); src.stop(t+.4);
  }

  waterSplash() {
    if(!this.ctx||!this.effectsGain)return;
    const t=this.ctx.currentTime,src=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter(),gain=this.ctx.createGain();
    src.buffer=this._noiseBuffer(.12);filter.type='bandpass';filter.frequency.value=1050;filter.Q.value=.8;
    gain.gain.setValueAtTime(.06,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.12);
    src.connect(filter);filter.connect(gain);gain.connect(this.effectsGain);src.start(t);src.stop(t+.13);
  }

  footstep(running = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(0.12);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = running ? 700 : 420;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(running ? 0.10 : 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.effectsGain);
    src.start(t);
  }

  heartbeat(intensity = 0.5) {
    if (!this.ctx) return;
    this.heartbeatIntensity=Math.max(0,Math.min(1,Number.isFinite(intensity)?intensity:0));
    if (this.heartbeatTimer !== null) return;
    const beat=()=>{
      const level=this.heartbeatIntensity, t=this.ctx.currentTime;
      [0,0.18].forEach((off,i)=>{
        const osc=this.ctx.createOscillator();osc.type='sine';
        osc.frequency.setValueAtTime(55,t+off);osc.frequency.exponentialRampToValueAtTime(38,t+off+.12);
        const gain=this.ctx.createGain();const vol=(.10+level*.22)*(i===0?1:.6);
        gain.gain.setValueAtTime(.0001,t+off);gain.gain.exponentialRampToValueAtTime(vol,t+off+.02);
        gain.gain.exponentialRampToValueAtTime(.0001,t+off+.16);osc.connect(gain);gain.connect(this.effectsGain);
        osc.start(t+off);osc.stop(t+off+.2);
      });
      this.heartbeatTimer=setTimeout(beat,1100-level*650);
    };
    beat();
  }

  stopHeartbeat() {
    if (this.heartbeatTimer !== null) {
      clearTimeout(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  whisper() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(1.4);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.linearRampToValueAtTime(1600, t + 0.7);
    filter.frequency.linearRampToValueAtTime(700, t + 1.4);
    filter.Q.value = 4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.effectsGain);
    src.start(t);
  }

  pickup() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523, 784].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.08, t + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.35);
      osc.connect(g);
      g.connect(this.effectsGain);
      osc.start(t + i * 0.09);
      osc.stop(t + i * 0.09 + 0.4);
    });
  }

  snare() {
    if(!this.ctx) return;
    const t=this.ctx.currentTime, osc=this.ctx.createOscillator(), gain=this.ctx.createGain();
    osc.type='triangle'; osc.frequency.setValueAtTime(900,t); osc.frequency.exponentialRampToValueAtTime(150,t+.35);
    gain.gain.setValueAtTime(.0001,t); gain.gain.exponentialRampToValueAtTime(.12,t+.015); gain.gain.exponentialRampToValueAtTime(.0001,t+.5);
    osc.connect(gain); gain.connect(this.effectsGain); osc.start(t); osc.stop(t+.55);
  }

  // The music puzzle also names each note in the HUD, so it is playable muted.
  echoTone(index) {
    if(!this.ctx || !this.effectsGain || !Number.isInteger(index) || index<0 || index>2)return;
    const t=this.ctx.currentTime,osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
    osc.type='sine';osc.frequency.value=[330,440,550][index];gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.08,t+.025);gain.gain.exponentialRampToValueAtTime(.0001,t+.38);
    osc.connect(gain);gain.connect(this.effectsGain);osc.start(t);osc.stop(t+.4);
  }

  // A short filtered breath, local to the player; uses the shared noise buffer.
  cough() {
    if(!this.ctx || !this.effectsGain)return;
    const t=this.ctx.currentTime, source=this.ctx.createBufferSource();source.buffer=this._noiseBuffer(.35);
    const filter=this.ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=620;filter.Q.value=.7;
    const gain=this.ctx.createGain();gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.10,t+.03);gain.gain.exponentialRampToValueAtTime(.0001,t+.32);
    source.connect(filter);filter.connect(gain);gain.connect(this.effectsGain);source.start(t);source.stop(t+.35);
  }

  tunnelDrip() {
    if(!this.ctx) return;
    const t=this.ctx.currentTime,osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(650,t);osc.frequency.exponentialRampToValueAtTime(260,t+.14);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.04,t+.01);gain.gain.exponentialRampToValueAtTime(.0001,t+.3);
    osc.connect(gain);gain.connect(this.effectsGain);osc.start(t);osc.stop(t+.32);
  }

  pump() {
    if(!this.ctx) return;
    const t=this.ctx.currentTime, osc=this.ctx.createOscillator(), gain=this.ctx.createGain();
    osc.type='sawtooth'; osc.frequency.setValueAtTime(45,t); osc.frequency.linearRampToValueAtTime(95,t+1.2);
    gain.gain.setValueAtTime(.0001,t); gain.gain.exponentialRampToValueAtTime(.06,t+.2); gain.gain.exponentialRampToValueAtTime(.0001,t+2.3);
    osc.connect(gain); gain.connect(this.effectsGain); osc.start(t); osc.stop(t+2.4);
  }

  musicBox() {
    if (!this.ctx || !this.musicGain) return;
    const t=this.ctx.currentTime;
    [523.25,659.25,783.99,659.25,587.33,783.99,1046.5].forEach((f,i)=>{
      const start=t+i*.24, osc=this.ctx.createOscillator(), gain=this.ctx.createGain();
      osc.type='sine'; osc.frequency.value=f;
      gain.gain.setValueAtTime(.0001,start); gain.gain.exponentialRampToValueAtTime(.8,start+.015);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.7);
      osc.connect(gain); gain.connect(this.musicGain); osc.start(start); osc.stop(start+.72);
    });
  }

  doorCreak() {
    this.creak();
    setTimeout(() => this.creak(), 350);
  }

  monsterGrowl() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(70, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 1.1);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.effectsGain);
    osc.start(t);
    osc.stop(t + 1.3);
  }

  jumpscare() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // резкий шум + низкий удар + диссонирующие тоны
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer(1.2);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    src.connect(g);
    g.connect(this.effectsGain);
    src.start(t);
    [110, 117, 233].forEach((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = f;
      const og = this.ctx.createGain();
      og.gain.setValueAtTime(0.18, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
      osc.connect(og);
      og.connect(this.effectsGain);
      osc.start(t);
      osc.stop(t + 1.1);
    });
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(60, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.6);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.5, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    osc.connect(og);
    og.connect(this.effectsGain);
    osc.start(t);
    osc.stop(t + 0.8);
  }

  winSting() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [392, 523, 659].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t + i * 0.15);
      g.gain.exponentialRampToValueAtTime(0.09, t + i * 0.15 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.15 + 0.9);
      osc.connect(g);
      g.connect(this.effectsGain);
      osc.start(t + i * 0.15);
      osc.stop(t + i * 0.15 + 1.0);
    });
  }
}
