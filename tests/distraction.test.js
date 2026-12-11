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

test('projectile arc starts and ends precisely, rising mid-flight', async () => {
  const {projectilePosition}=await import('../src/distraction.js');
  const from={x:0,y:1.3,z:0}, to={x:2,y:.1,z:-4};
  assert.deepEqual(projectilePosition(from,to,0),from);
  const end=projectilePosition(from,to,1);
  assert.ok(Math.abs(end.x-to.x)<1e-9 && Math.abs(end.y-to.y)<1e-9 && Math.abs(end.z-to.z)<1e-9);
  assert.ok(projectilePosition(from,to,.5).y > .7);
});
test('stereo impact direction follows the player view', async () => {
  const {stereoPan}=await import('../src/distraction.js');
  const listener={x:0,z:0};
  assert.equal(stereoPan({x:1,z:0},listener,0),1);
  assert.equal(stereoPan({x:-1,z:0},listener,0),-1);
  assert.equal(stereoPan({x:0,z:-1},listener,0),0);
  assert.ok(stereoPan({x:0,z:-1},listener,Math.PI/2)>.99);
});
