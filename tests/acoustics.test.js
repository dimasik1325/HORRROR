import {test} from 'node:test';
import assert from 'node:assert/strict';
import {monsterStepAcoustics} from '../src/acoustics.js';
test('monster step sound has direction, falloff and wall damping',()=>{
  const origin={x:0,z:0};
  assert.equal(monsterStepAcoustics({x:4,z:0},origin,0).direction,'справа');
  assert.equal(monsterStepAcoustics({x:-4,z:0},origin,0).direction,'слева');
  assert.equal(monsterStepAcoustics({x:0,z:-4},origin,0).direction,'впереди');
  assert.equal(monsterStepAcoustics({x:0,z:4},origin,0).direction,'сзади');
  assert.equal(monsterStepAcoustics({x:0,z:-4},origin,Math.PI).direction,'сзади');
  assert.ok(monsterStepAcoustics({x:1,z:0},origin,0).gain>monsterStepAcoustics({x:10,z:0},origin,0).gain);
  assert.ok(monsterStepAcoustics({x:4,z:0},origin,0,true).gain<monsterStepAcoustics({x:4,z:0},origin,0).gain);
  assert.equal(monsterStepAcoustics({x:15,z:0},origin,0).gain,0);
});

test('accessible footstep descriptions use coarse distance and identify muffling',()=>{
 const p={x:0,z:0};
 assert.equal(monsterStepAcoustics({x:0,z:4.9},p,0).proximity,'рядом');
 assert.equal(monsterStepAcoustics({x:0,z:5},p,0).proximity,'невдалеке');
 assert.equal(monsterStepAcoustics({x:0,z:10},p,0).proximity,'далеко');
 assert.equal(monsterStepAcoustics({x:0,z:6},p,0,true).occluded,true);
 assert.equal(monsterStepAcoustics({x:0,z:6},p,0,false).occluded,false);
});

test('clock bell has stereo direction, distance falloff and wall damping',async()=>{
 const {clockAcoustics,CLOCK_SOUND_RANGE}=await import('../src/acoustics.js');const player={x:0,z:0};
 const near=clockAcoustics({x:4,z:0},player,0);assert.ok(near.pan>.9);assert.ok(near.gain>0);
 assert.ok(clockAcoustics({x:4,z:0},player,0,true).gain<near.gain);
 assert.equal(clockAcoustics({x:CLOCK_SOUND_RANGE,z:0},player,0).gain,0);
});

test('environment captions describe actual same-floor sound direction and attenuation, not monsters',async()=>{
 const {environmentAcoustics,ENVIRONMENT_RANGES}=await import('../src/acoustics.js');const player={x:0,z:0};
 for(const kind of ['clock','radio','stone']){
  const clear=environmentAcoustics(kind,{x:3,z:0},player,0,false),blocked=environmentAcoustics(kind,{x:3,z:0},player,0,true);
  assert.ok(clear.gain>blocked.gain);assert.match(clear.text,/справа · рядом/);assert.match(blocked.text,/приглушено/);
  assert.equal(environmentAcoustics(kind,{x:ENVIRONMENT_RANGES[kind],z:0},player,0).gain,0);
 }
 assert.equal(environmentAcoustics('fake',{x:0,z:0},player,0),null);
});
