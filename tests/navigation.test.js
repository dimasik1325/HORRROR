import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NavigationGrid} from '../src/navigation.js';
test('safe spawn and paths do not intersect expanded furniture', () => {
  const colliders=[{minX:-2,maxX:2,minZ:-2,maxZ:2}, {minX:3,maxX:4,minZ:-8,maxZ:6}];
  const nav=new NavigationGrid(colliders,0);
  for(let i=0;i<30;i++) {
    const spawn=nav.spawnAwayFrom({x:0,z:5},5);
    assert.ok(spawn); assert.ok(Math.hypot(spawn.x,spawn.z-5)>=5);
    assert.ok(!colliders.some(c=>spawn.x>=c.minX-.34&&spawn.x<=c.maxX+.34&&spawn.z>=c.minZ-.34&&spawn.z<=c.maxZ+.34));
    const result=nav.search(spawn,{x:0,z:5}); assert.ok(result.path.length>0); assert.ok(result.reached);
  }
});
test('closed doors block navigation until opened',()=>{
  const barrier={minX:-11,maxX:11,minZ:-.15,maxZ:.15};
  const closed=new NavigationGrid([barrier],0);
  assert.equal(closed.search({x:0,z:3},{x:0,z:-3}).reached,false);
  barrier.disabled=true;
  const open=new NavigationGrid([barrier],0);
  assert.equal(open.search({x:0,z:3},{x:0,z:-3}).reached,true);
});
