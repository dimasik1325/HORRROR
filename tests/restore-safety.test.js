import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NavigationGrid} from '../src/navigation.js';
import {repairPoint,safeRestoreMonster} from '../src/restore-safety.js';
const obstacles=[{floor:0,minX:-1,maxX:1,minZ:-1,maxZ:1}];
test('blocked imported positions are repaired, clear positions are preserved',()=>{
 const grid=new NavigationGrid(obstacles,0);
 const moved=repairPoint(grid,{x:0,z:0});assert.equal(moved.moved,true);
 const [x,z]=grid.toCell(moved.position);assert.equal(grid.cells[grid.id(x,z)],0);
 assert.deepEqual(repairPoint(grid,{x:5,z:5}).position,{x:5,z:5});
});
test('active nearby monster is moved to a reachable position away from player on resume',()=>{
 const grid=new NavigationGrid(obstacles,0), clear=new NavigationGrid(obstacles,0,1.2);
 const p={x:5,z:5},m={x:5.5,z:5};
 const result=safeRestoreMonster({grid,clearanceGrid:clear,monster:m,player:p,sameFloor:true,active:true});
 assert.equal(result.moved,true);assert.ok(Math.hypot(result.position.x-p.x,result.position.z-p.z)>=6);
 const other=safeRestoreMonster({grid,clearanceGrid:clear,monster:m,player:p,sameFloor:false,active:true});
 assert.deepEqual(other.position,m);
});
