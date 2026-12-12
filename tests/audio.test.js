import {test} from 'node:test';
import assert from 'node:assert/strict';
import {HorrorAudio} from '../src/audio.js';
test('master, effects and music use independent gain stages',()=>{
 class Gain {constructor(){this.gain={value:0};this.connections=[];}connect(target){this.connections.push(target);}}
 class Context {constructor(){this.destination={};this.state='running';} createGain(){return new Gain();}}
 const previous=globalThis.window;globalThis.window={AudioContext:Context};
 try {
  const audio=new HorrorAudio();audio.setEffectsVolume(.25);audio.setMusicVolume(.4);
  audio._startWind=()=>{};audio._startMusic=function(){this.musicGain=this.ctx.createGain();this.musicGain.gain.value=this.musicVolume*.07;this.musicGain.connect(this.master);};audio._scheduleCreaks=()=>{};
  audio.init();assert.equal(audio.effectsGain.gain.value,.25);assert.equal(audio.effectsGain.connections[0],audio.master);
  assert.equal(audio.musicGain.connections[0],audio.master);audio.setEffectsVolume(0);assert.equal(audio.effectsGain.gain.value,0);
  assert.equal(audio.musicGain.gain.value,.4*.07);audio.setVolume(.2);assert.equal(audio.master.gain.value,.2);
 } finally {globalThis.window=previous;}
});
