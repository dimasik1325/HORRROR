import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseCheckpoint} from '../src/save.js';
const sample = () => ({version:1, player:{x:0,z:6.2,floor:0,yaw:0,pitch:0,stamina:90,sanity:85,battery:50,flashlightOn:true,crouch:false},monster:{x:8,z:6.5,floor:0,active:false,enraged:false},inventory:[],powerOn:false,doors:[false,false],pages:[false,true],scared:[],awakenTimer:20,upperTimer:-1});
const parse = d=>parseCheckpoint(JSON.stringify(d),2,2);
test('checkpoint round trips progress without modifying it',()=>{
  const d=sample(); d.inventory=['blueKey','fuse']; d.powerOn=true; d.doors[1]=true; d.scared=['shadow'];
  assert.deepEqual(parse(d),d);
});
test('rejects corrupted, incompatible, and inconsistent saves',()=>{
  assert.equal(parseCheckpoint('{',2,2),null);
  for (const mutate of [d=>d.version=2,d=>d.player.x=100,d=>d.player.battery=NaN,d=>d.doors.pop(),d=>d.inventory=['other'],d=>d.powerOn=true,d=>d.inventory=['exitKey'],d=>d.scared=['x'],d=>d.distractions=4,d=>d.distractions=-1]) {
    const d=sample(); mutate(d); assert.equal(parse(d),null);
  }
});

test('older checkpoints without distraction count are still accepted',()=>{
  assert.ok(parse(sample()));
  const d=sample(); d.distractions=1; assert.equal(parse(d).distractions,1);
});
