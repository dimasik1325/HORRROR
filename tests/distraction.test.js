import {test} from 'node:test';
import assert from 'node:assert/strict';
import {distractionTarget,canInvestigateNoise} from '../src/distraction.js';
test('a distraction lands before a wall, not through it',()=>{
  const p=distractionTarget({x:0,z:0},0,(x,z)=>z<=-2);
  assert.ok(p.z>-2 && p.z<-1.5); assert.equal(p.x,0);
  assert.ok(distractionTarget({x:0,z:0},0,()=>false).z < -3.9);
});
test('only same-floor nearby monsters not already hunting investigate',()=>{
  const v={mode:'patrol',monsterFloor:0,noiseFloor:0,distance:10};
  assert.equal(canInvestigateNoise(v),true);
  assert.equal(canInvestigateNoise({...v,mode:'hunt'}),false);
  assert.equal(canInvestigateNoise({...v,noiseFloor:1}),false);
  assert.equal(canInvestigateNoise({...v,distance:14}),false);
});
