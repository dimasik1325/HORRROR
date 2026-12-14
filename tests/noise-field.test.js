import {test} from 'node:test';import assert from 'node:assert/strict';
import {NoiseField,sameNoiseTarget} from '../src/noise-field.js';
import {canInvestigateNoise} from '../src/distraction.js';
const cue=(kind,floor=2,life=10)=>({kind,floor,life,x:2,z:1});
test('radio, alarms and thrown stones coexist and expire independently',()=>{
 const field=new NoiseField(),radio=field.add(cue('radio',2,12)),stone=field.add(cue('stone',2,5)),wire=field.add(cue('wire',5,8));
 assert.ok(radio&&stone&&wire);assert.ok(field.has('radio','dynamo'));assert.ok(field.onFloor('wire',5));
 field.tick(5);assert.equal(field.sources.includes(stone),false);assert.ok(field.sources.includes(radio));assert.ok(field.sources.includes(wire));
 field.tick(3);assert.equal(field.has('wire'),false);assert.ok(field.has('radio'));field.tick(4);assert.equal(field.sources.length,0);
});
test('monster selects highest-priority eligible sound on the same floor, never during pursuit or search',()=>{
 const field=new NoiseField();const stone=field.add(cue('stone',2)),radio=field.add(cue('radio',2)),wire=field.add(cue('wire',5));
 const eligible=(mode,floor)=>s=>canInvestigateNoise({mode,monsterFloor:floor,noiseFloor:s.floor,distance:4});
 assert.equal(field.choose(eligible('patrol',2)),radio);assert.equal(field.choose(eligible('patrol',5)),wire);
 assert.equal(field.choose(eligible('hunt',2)),null);assert.equal(field.choose(eligible('search',2)),null);
 field.remove(radio);assert.equal(field.choose(eligible('patrol',2)),stone);
 const next=field.add(cue('stone',2));assert.equal(field.choose(eligible('investigate',2)),next);
});
test('invalid sounds are rejected; source comparison does not reset paths for copied footsteps',()=>{
 const f=new NoiseField();for(const x of [{...cue('stone'),life:0},{...cue('stone'),x:NaN},{...cue('stone'),floor:'2'},cue('invalid')])assert.equal(f.add(x),null);
 const step={kind:'footsteps',x:1,z:2,floor:0,life:4};assert.ok(sameNoiseTarget(step,{...step,life:3}));assert.equal(sameNoiseTarget(step,{...step,x:2}),false);
 const a=f.add(cue('stone')),b=f.add(cue('stone'));assert.equal(sameNoiseTarget(a,b),false);f.clear();assert.equal(f.sources.length,0);
});
test('receiver interference is independent and attracts on its own floor',()=>{
 const field=new NoiseField(), signal=field.add(cue('signal',3,8)), stone=field.add(cue('stone',3,2));
 const eligible=s=>canInvestigateNoise({mode:'patrol',monsterFloor:3,noiseFloor:s.floor,distance:4});
 assert.equal(field.choose(eligible),signal);assert.ok(field.onFloor('signal',3));
 field.tick(2);assert.equal(field.sources.includes(stone),false);assert.equal(field.choose(eligible),signal);
 field.tick(6);assert.equal(field.has('signal'),false);
});
test('lamp relay noise persists independently and is eligible only on the same floor',()=>{
 const field=new NoiseField(),lamp=field.add(cue('lamp',2,4));field.add(cue('stone',2,1));
 assert.equal(field.choose(s=>canInvestigateNoise({mode:'patrol',monsterFloor:2,noiseFloor:s.floor,distance:5})),lamp);
 assert.equal(field.choose(s=>canInvestigateNoise({mode:'patrol',monsterFloor:3,noiseFloor:s.floor,distance:5})),null);
 field.tick(1);assert.ok(field.has('lamp'));field.tick(3);assert.equal(field.has('lamp'),false);
});
test('clock alarm coexists with other sounds, never replaces a chase and expires independently',()=>{
 const field=new NoiseField(),clock=field.add(cue('clock',2,12)),stone=field.add(cue('stone',2,2));
 const eligible=mode=>s=>canInvestigateNoise({mode,monsterFloor:2,noiseFloor:s.floor,distance:5});
 assert.equal(field.choose(eligible('patrol')),clock);assert.equal(field.choose(eligible('hunt')),null);assert.equal(field.choose(eligible('search')),null);
 field.tick(2);assert.equal(field.sources.includes(stone),false);assert.ok(field.has('clock'));field.tick(10);assert.equal(field.has('clock'),false);
});

test('charging noise remains independent of alarms and distractors',()=>{
 const field=new NoiseField(),charger=field.add(cue('charger',2,15)),wire=field.add(cue('wire',2,6)),stone=field.add(cue('stone',2,2));
 assert.equal(field.choose(()=>true),wire);field.tick(6);assert.equal(field.choose(()=>true),charger);assert.ok(!field.sources.includes(stone));
 field.tick(9);assert.equal(field.has('charger'),false);
});

test('cough noise coexists with independent distractions and expires normally',()=>{
 const field=new NoiseField(),gas=field.add(cue('gas',6,4)),stone=field.add(cue('stone',6,2));
 assert.equal(field.choose(()=>true),gas);field.tick(2);assert.equal(field.has('gas'),true);assert.equal(field.sources.includes(stone),false);
 field.tick(2);assert.equal(field.has('gas'),false);
});

test('patient reader error produces independent noise only on its floor and never overrides pursuit',()=>{
 const field=new NoiseField(),reader=field.add(cue('case',6,6));field.add(cue('stone',6,2));
 const eligible=(mode,floor)=>s=>canInvestigateNoise({mode,monsterFloor:floor,noiseFloor:s.floor,distance:5});
 assert.equal(field.choose(eligible('patrol',6)),reader);assert.equal(field.choose(eligible('patrol',5)),null);
 assert.equal(field.choose(eligible('hunt',6)),null);assert.equal(field.choose(eligible('search',6)),null);
 field.tick(2);assert.equal(field.has('case'),true);field.tick(4);assert.equal(field.has('case'),false);
});

test('lift noise attracts only on the same floor while not chasing and expires',()=>{
 const field=new NoiseField(),lift=field.add(cue('lift',4,5));
 const eligible=(mode,floor)=>s=>canInvestigateNoise({mode,monsterFloor:floor,noiseFloor:s.floor,distance:4});
 assert.equal(field.choose(eligible('patrol',4)),lift);assert.equal(field.choose(eligible('patrol',6)),null);assert.equal(field.choose(eligible('hunt',4)),null);
 field.tick(5);assert.equal(field.has('lift'),false);
});

test('electric shock has a distinct, floor-bound noise and cannot interrupt pursuit',()=>{
 const f=new NoiseField(),shock=f.add(cue('electric',2,4)),stone=f.add(cue('stone',2,1));
 const eligible=mode=>s=>canInvestigateNoise({mode,monsterFloor:2,noiseFloor:s.floor,distance:4});
 assert.equal(f.choose(eligible('patrol')),shock);assert.equal(f.choose(eligible('hunt')),null);f.tick(1);assert.equal(f.sources.includes(stone),false);f.tick(3);assert.equal(f.has('electric'),false);
});


test('water splash is floor-local and cannot replace an active chase',()=>{
 const f=new NoiseField(),s=f.add(cue('splash',2,3));
 const eligible=(mode,floor)=>v=>canInvestigateNoise({mode,monsterFloor:floor,noiseFloor:v.floor,distance:5});
 assert.equal(f.choose(eligible('patrol',2)),s);assert.equal(f.choose(eligible('patrol',3)),null);assert.equal(f.choose(eligible('hunt',2)),null);f.tick(3);assert.equal(f.has('splash'),false);
});
