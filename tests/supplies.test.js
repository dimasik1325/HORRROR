import {test} from 'node:test';
import assert from 'node:assert/strict';
import {applySupply,SUPPLIES} from '../src/supplies.js';
import {MAX_DISTRACTIONS} from '../src/distraction.js';

test('finite supplies respect capacity and only consume useful resources',()=>{
  assert.equal(SUPPLIES.length,6);
  assert.equal(new Set(SUPPLIES.map(s=>s.id)).size,6);
  assert.deepEqual(applySupply('stoneSupply',{stones:2,sanity:50},MAX_DISTRACTIONS),{stones:3,sanity:50,used:true});
  assert.equal(applySupply('stoneSupply',{stones:3,sanity:50},MAX_DISTRACTIONS).used,false);
  assert.deepEqual(applySupply('calmSupply',{stones:0,sanity:60},MAX_DISTRACTIONS),{stones:0,sanity:85,used:true});
  assert.deepEqual(applySupply('calmSupply',{stones:0,sanity:85},MAX_DISTRACTIONS),{stones:0,sanity:100,used:true});
  assert.equal(applySupply('calmSupply',{stones:0,sanity:86},MAX_DISTRACTIONS).used,false);
});
