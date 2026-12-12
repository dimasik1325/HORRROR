import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ambientLampIntensity} from '../src/lighting.js';
test('lamps remain steady when flashing effects are disabled',()=>{
  for(let seed=0;seed<4;seed++) for(let t=0;t<10;t+=.1) assert.equal(ambientLampIntensity(3,seed,t,true),3);
  assert.ok(Array.from({length:1000},(_,i)=>ambientLampIntensity(3,0,i/100,false)).some(v=>v!==3));
});
