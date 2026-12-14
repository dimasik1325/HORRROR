import {test} from 'node:test';
import assert from 'node:assert/strict';
import {autosaveSafe,AUTO_SAVE_KEY,autoSaveKey} from '../src/autosave.js';
import {slotKey} from '../src/save.js';
test('autosave uses an independent key and waits for a safe state',()=>{
  for(let slot=1;slot<=3;slot++) assert.notEqual(AUTO_SAVE_KEY,slotKey(slot));
  const safe={playing:true,hidden:false,projectile:false,radio:false,monsterActive:false,sameFloor:true,monsterMode:'patrol',distance:10};
  assert.equal(autosaveSafe(safe),true);
  for(const change of [{playing:false},{hidden:true},{projectile:true},{radio:true},{monsterActive:true,monsterMode:'hunt'},{monsterActive:true,distance:5}])
    assert.equal(autosaveSafe({...safe,...change}),false);
  assert.equal(autosaveSafe({...safe,monsterActive:true,sameFloor:false,monsterMode:'hunt',distance:1}),true);
});

test('autosaves are independent per slot, with the original key retained for slot one',()=>{
 assert.equal(autoSaveKey(1),AUTO_SAVE_KEY);
 assert.equal(new Set([1,2,3].map(autoSaveKey)).size,3);
 for(const slot of [0,4,1.1,'1']) assert.throws(()=>autoSaveKey(slot),RangeError);
});

test('optional timed autosaves count active time and coalesce with pending saves',async()=>{
  const {tickAutosaveInterval}=await import('../src/autosave.js');
  assert.deepEqual(tickAutosaveInterval(12,1,0,false),{elapsed:0,due:false});
  assert.deepEqual(tickAutosaveInterval(178,1,180,false),{elapsed:179,due:false});
  assert.deepEqual(tickAutosaveInterval(179,1,180,false),{elapsed:180,due:true});
  assert.deepEqual(tickAutosaveInterval(180,99,180,true),{elapsed:180,due:false});
  assert.deepEqual(tickAutosaveInterval(0,NaN,180,false),{elapsed:0,due:false});
  assert.deepEqual(tickAutosaveInterval(0,-5,180,false),{elapsed:0,due:false});
});

test('manual and automatic checkpoint danger rules reject active pursuit, search and proximity',async()=>{
 const {monsterSaveDanger}=await import('../src/autosave.js');
 const base={monsterActive:true,sameFloor:true,monsterMode:'patrol',distance:10};
 assert.equal(monsterSaveDanger(base),false);assert.equal(monsterSaveDanger({...base,distance:5.99}),true);
 assert.equal(monsterSaveDanger({...base,distance:6}),false);
 for(const mode of ['hunt','search']){
  assert.equal(monsterSaveDanger({...base,monsterMode:mode}),true);
  assert.equal(monsterSaveDanger({...base,monsterMode:mode,sameFloor:false}),false);
  assert.equal(monsterSaveDanger({...base,monsterMode:mode,monsterActive:false}),false);
 }
 assert.equal(autosaveSafe({playing:true,hidden:false,projectile:false,radio:false,...base,monsterMode:'search'}),false);
});
