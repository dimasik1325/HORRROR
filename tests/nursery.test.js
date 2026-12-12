import {test} from 'node:test';import assert from 'node:assert/strict';
import {NURSERY_NOTES,newNursery,validNursery,readNurseryNote,unlockNursery,batteryCapacity} from '../src/nursery.js';
test('nursery code requires three distinct clues and the correct order',()=>{
 let s=newNursery();assert.equal(unlockNursery(s,[3,1,4]).event,'missing');
 for(const n of [...NURSERY_NOTES].reverse())s=readNurseryNote(s,n.id);
 assert.equal(readNurseryNote(s,NURSERY_NOTES[0].id).notes.length,3);
 assert.equal(unlockNursery(s,[4,1,3]).event,'wrong');assert.equal(batteryCapacity(s),3);
 s=unlockNursery(s,[3,1,4]).state;assert.equal(batteryCapacity(s),4);assert.equal(unlockNursery(s,[3,1,4]).event,'opened');assert.ok(validNursery(s));
 assert.equal(validNursery({notes:[],opened:true}),false);assert.equal(validNursery({notes:['bad'],opened:false}),false);
});
