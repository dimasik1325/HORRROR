import {test} from 'node:test';
import assert from 'node:assert/strict';
import {autosaveSafe,AUTO_SAVE_KEY} from '../src/autosave.js';
import {slotKey} from '../src/save.js';
test('autosave uses an independent key and waits for a safe state',()=>{
  for(let slot=1;slot<=3;slot++) assert.notEqual(AUTO_SAVE_KEY,slotKey(slot));
  const safe={playing:true,hidden:false,projectile:false,radio:false,monsterActive:false,sameFloor:true,monsterMode:'patrol',distance:10};
  assert.equal(autosaveSafe(safe),true);
  for(const change of [{playing:false},{hidden:true},{projectile:true},{radio:true},{monsterActive:true,monsterMode:'hunt'},{monsterActive:true,distance:5}])
    assert.equal(autosaveSafe({...safe,...change}),false);
  assert.equal(autosaveSafe({...safe,monsterActive:true,sameFloor:false,monsterMode:'hunt',distance:1}),true);
});
