import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hearsRunning,stepFootstepMemory,FOOTSTEP_MEMORY_SECONDS} from '../src/hearing.js';
import {canInvestigateNoise} from '../src/distraction.js';
test('running is audible through walls at reduced range; hiding or standing still is quiet',()=>{
 const x={active:true,sameFloor:true,hidden:false,running:true,moving:true,distance:4,range:6,occluded:false};
 assert.equal(hearsRunning(x),true); assert.equal(hearsRunning({...x,occluded:true}),false);
 assert.equal(hearsRunning({...x,occluded:true,distance:3}),true);
 for(const change of [{hidden:true},{running:false},{moving:false},{sameFloor:false},{active:false}]) assert.equal(hearsRunning({...x,...change}),false);
});
test('sound memory is a timed snapshot, never live tracking, and chase/search are not overridden',()=>{
 let m=stepFootstepMemory({cue:null,cooldown:0},{audible:true,position:{x:1,z:2},floor:2,dt:.1});
 assert.equal(m.sampled,true); assert.deepEqual([m.cue.x,m.cue.z],[1,2]);
 m=stepFootstepMemory(m,{audible:false,position:{x:9,z:9},floor:2,dt:1});
 assert.deepEqual([m.cue.x,m.cue.z],[1,2]);
 m=stepFootstepMemory(m,{audible:false,position:{x:9,z:9},floor:2,dt:FOOTSTEP_MEMORY_SECONDS}); assert.equal(m.cue,null);
 for(const mode of ['hunt','search']) assert.equal(canInvestigateNoise({mode,monsterFloor:2,noiseFloor:2,distance:1}),false);
});
