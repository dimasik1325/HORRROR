import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NavigationGrid} from '../src/navigation.js';
import {buildPatrolRoute,patrolCacheValid} from '../src/patrol.js';
test('patrol points remain in connected space and avoid walls',()=>{
  const walls=[{floor:0,minX:-.5,maxX:.5,minZ:-15.5,maxZ:7.5}];
  const grid=new NavigationGrid(walls,0),start={x:-5,z:0};
  const route=buildPatrolRoute(grid,start);
  assert.ok(route.points.length>=3);
  for(const point of route.points) {
    assert.ok(point.x<-.5); assert.ok(grid.search(start,point).reached);
    const [x,z]=grid.toCell(point); assert.equal(grid.cells[grid.id(x,z)],0);
  }
  assert.ok(patrolCacheValid({grid,...route},grid,start));
  assert.ok(!patrolCacheValid({grid,...route},grid,{x:5,z:0}));
  assert.ok(!patrolCacheValid({grid,...route},new NavigationGrid([],0),start));
});
