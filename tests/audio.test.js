import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HorrorAudio} from '../src/audio.js';
test('master, effects and music use independent gain stages',()=>{
 class Gain {constructor(){this.gain={value:0};this.connections=[];}connect(target){this.connections.push(target);}}
 class Context {constructor(){this.destination={};this.state='running';} createGain(){return new Gain();}}
 const previous=globalThis.window;globalThis.window={AudioContext:Context};
 try {
  const audio=new HorrorAudio();audio.setEffectsVolume(.25);audio.setMusicVolume(.4);
  audio._startWind=()=>{};audio._startRain=()=>{};audio._startMusic=function(){this.musicGain=this.ctx.createGain();this.musicGain.gain.value=this.musicVolume*.07;this.musicGain.connect(this.master);};audio._scheduleCreaks=()=>{};
  audio.init();assert.equal(audio.effectsGain.gain.value,.25);assert.equal(audio.effectsGain.connections[0],audio.master);
  assert.equal(audio.musicGain.connections[0],audio.master);audio.setEffectsVolume(0);assert.equal(audio.effectsGain.gain.value,0);
  assert.equal(audio.musicGain.gain.value,.4*.07);audio.setVolume(.2);assert.equal(audio.master.gain.value,.2);
 } finally {globalThis.window=previous;}
});

test('tunnel drip uses effects bus and stops its oscillator',()=>{
 const calls=[];const param={setValueAtTime:(...v)=>calls.push(['set',...v]),exponentialRampToValueAtTime:(...v)=>calls.push(['ramp',...v])};
 const node={frequency:param,connect:()=>{},start:t=>calls.push(['start',t]),stop:t=>calls.push(['stop',t])};
 const gain={gain:param,connect:target=>calls.push(['connect',target])};const bus={};
 const audio=new HorrorAudio();audio.ctx={currentTime:2,createOscillator:()=>node,createGain:()=>gain};audio.effectsGain=bus;
 audio.tunnelDrip();assert.ok(calls.some(v=>v[0]==='connect'&&v[1]===bus));assert.ok(calls.some(v=>v[0]==='stop'&&v[1]>2));
});

test('heartbeat adapts to danger instead of keeping the first intensity',()=>{
 const oldSet=globalThis.setTimeout,oldClear=globalThis.clearTimeout,delays=[],peaks=[];let scheduled,cleared;
 globalThis.setTimeout=(fn,delay)=>{scheduled=fn;delays.push(delay);return delays.length;};globalThis.clearTimeout=id=>{cleared=id;};
 try{
  const param={setValueAtTime:()=>{},exponentialRampToValueAtTime:value=>peaks.push(value)};
  const audio=new HorrorAudio();audio.ctx={currentTime:0,createOscillator:()=>({frequency:param,connect(){},start(){},stop(){}}),createGain:()=>({gain:param,connect(){}})};audio.effectsGain={};
  audio.heartbeat(.2);assert.equal(delays.length,1);const firstDelay=delays[0];
  audio.heartbeat(.9);assert.equal(delays.length,1);scheduled();assert.ok(delays[1]<firstDelay);assert.ok(peaks.some(v=>Math.abs(v-(.1+.9*.22))<1e-10));
  audio.stopHeartbeat();assert.equal(cleared,2);assert.equal(audio.heartbeatTimer,null);
 }finally{globalThis.setTimeout=oldSet;globalThis.clearTimeout=oldClear;}
});

test('clock ring uses the effects bus, creates two finite tones and respects distance silence',()=>{
 const events=[],param={setValueAtTime:(...v)=>events.push(['set',...v]),exponentialRampToValueAtTime:(...v)=>events.push(['ramp',...v])};
 const bus={},gain={gain:param,connect:t=>events.push(['connect',t])};
 const audio=new HorrorAudio();audio.effectsGain=bus;
 audio.ctx={currentTime:3,createGain:()=>gain,createOscillator:()=>({frequency:param,connect(){},start:t=>events.push(['start',t]),stop:t=>events.push(['stop',t])})};
 audio.clockRing(0,0);assert.equal(events.length,0);audio.clockRing(0,.5);
 assert.equal(events.filter(e=>e[0]==='start').length,2);assert.equal(events.filter(e=>e[0]==='stop').length,2);
 assert.ok(events.some(e=>e[0]==='connect'&&e[1]===bus));
});

test('radio and stone use distance gain and remain silent outside audible range',()=>{
 const events=[],param={setValueAtTime:v=>events.push(['gain',v]),exponentialRampToValueAtTime:()=>{}};
 const source={connect(){},start(){events.push(['start']);},stop(){}};
 const audio=new HorrorAudio();audio.effectsGain={};audio._noiseBuffer=()=>({});
 audio.ctx={currentTime:0,createBufferSource:()=>source,createBiquadFilter:()=>({frequency:{},Q:{},connect(){}}),createGain:()=>({gain:param,connect(){}})};
 audio.radioPulse(0,0);audio.stoneImpact(0,0);assert.equal(events.length,0);
 audio.radioPulse(0,.5);audio.stoneImpact(0,.25);
 const gains=events.filter(e=>e[0]==='gain').map(e=>e[1]);assert.deepEqual(gains,[.02,.03]);
 assert.equal(events.filter(e=>e[0]==='start').length,2);
});

test('rain ambience uses effects bus and fades only when state changes',()=>{
 const calls=[],bus={};const audio=new HorrorAudio();
 const gain={gain:{value:0,cancelScheduledValues:t=>calls.push(['cancel',t]),setTargetAtTime:(...args)=>calls.push(['target',...args])},connect:t=>calls.push(['connect',t])};
 const source={connect(){},start:()=>calls.push(['start'])},filter={frequency:{},connect(){}};
 audio.ctx={currentTime:7,createBufferSource:()=>source,createBiquadFilter:()=>filter,createGain:()=>gain};audio.effectsGain=bus;audio._noiseBuffer=()=>({});
 audio._startRain();assert.ok(calls.some(c=>c[0]==='connect'&&c[1]===bus));
 audio.setRain(true);audio.setRain(true);audio.setRain(false);assert.equal(calls.filter(c=>c[0]==='target').length,2);
 assert.deepEqual(calls.filter(c=>c[0]==='target').map(c=>c[1]),[.035,0]);
});


test('splash uses the effects bus and stops its short noise source',()=>{
 const calls=[],p={setValueAtTime(){},exponentialRampToValueAtTime(){}},bus={};
 const audio=new HorrorAudio();audio.effectsGain=bus;audio._noiseBuffer=()=>({});
 audio.ctx={currentTime:3,createBufferSource:()=>({connect(){},start:t=>calls.push(['start',t]),stop:t=>calls.push(['stop',t])}),createBiquadFilter:()=>({frequency:{},Q:{},connect(){}}),createGain:()=>({gain:p,connect:t=>calls.push(['connect',t])})};
 audio.waterSplash();assert.ok(calls.some(x=>x[0]==='connect'&&x[1]===bus));assert.ok(calls.some(x=>x[0]==='stop'&&x[1]>3));
});
