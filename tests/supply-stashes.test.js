import {test} from 'node:test';import assert from 'node:assert/strict';
import {STASHES,STASH_CAPACITY,newStashes,validStashes,transferStash} from '../src/supply-stashes.js';
test('independent caches preserve resources through deposits and withdrawals',()=>{
 let s=newStashes();const a=STASHES[0].id,b=STASHES[1].id;
 let r=transferStash(s,a,'stones','deposit',3,3);s=r.stashes;assert.equal(r.carried,2);assert.equal(s[a].stones,1);assert.equal(s[b].stones,0);
 r=transferStash(s,a,'stones','withdraw',2,3);assert.equal(r.carried,3);assert.equal(r.stashes[a].stones,0);assert.ok(validStashes(r.stashes));
});
test('limits prevent loss, duplication and overfilling under both battery capacities',()=>{
 let s=newStashes();const id=STASHES[0].id;
 assert.equal(transferStash(s,id,'stones','deposit',0,3).event,'empty-player');
 assert.equal(transferStash(s,id,'stones','withdraw',0,3).event,'empty-stash');
 s[id].batteries=STASH_CAPACITY.batteries;assert.equal(transferStash(s,id,'batteries','deposit',1,3).event,'full-stash');
 assert.equal(transferStash(s,id,'batteries','withdraw',3,3).event,'full-player');
 assert.equal(transferStash(s,id,'batteries','withdraw',3,4).event,'withdraw');
 assert.equal(transferStash(s,'unknown','stones','withdraw',0,3).event,'invalid');
 assert.equal(transferStash(s,id,'__proto__','deposit',1,3).event,'invalid');
});
test('rejects malformed or forged cache states',()=>{
 for(const invalid of [null,[],{}, {...newStashes(),extra:{}}, {...newStashes(),[STASHES[0].id]:{stones:-1,batteries:0}}, {...newStashes(),[STASHES[0].id]:{stones:2.5,batteries:0}}])assert.equal(validStashes(invalid),false);
 assert.ok(validStashes(newStashes()));
});
