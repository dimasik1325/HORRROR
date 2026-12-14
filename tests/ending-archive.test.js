import {test} from 'node:test';import assert from 'node:assert/strict';
import {ENDING_ARCHIVE_KEY,parseEndingArchive,recordEnding,clearEndingArchive} from '../src/ending-archive.js';
const fake=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
test('archive tracks unique paths, merges tabs and rejects malformed data',()=>{
 const s=fake();let r=recordEnding(s,[],'garage');assert.deepEqual(r.unlocked,['garage']);assert.equal(r.persisted,true);
 r=recordEnding(s,[],'front');assert.deepEqual(r.unlocked,['front','garage']);
 r=recordEnding(s,r.unlocked,'front');assert.deepEqual(r.unlocked,['front','garage']);
 assert.deepEqual(parseEndingArchive(s.getItem(ENDING_ARCHIVE_KEY)),r.unlocked);
 for(const raw of [null,'bad','{}','{"version":2,"unlocked":["garage"]}','{"version":1,"unlocked":["garage","garage"]}','{"version":1,"unlocked":["unknown"]}'])assert.deepEqual(parseEndingArchive(raw),[]);
});
test('storage failures do not lose session unlocks; reset detects concurrent changes',()=>{
 const broken={getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}};
 const r=recordEnding(broken,['front'],'secret');assert.deepEqual(r.unlocked,['front','secret']);assert.equal(r.persisted,false);
 assert.equal(clearEndingArchive(broken,null),'unavailable');
 const s=fake();recordEnding(s,[],'front');const prior=s.getItem(ENDING_ARCHIVE_KEY);recordEnding(s,[],'garage');
 assert.equal(clearEndingArchive(s,prior),'changed');assert.deepEqual(parseEndingArchive(s.getItem(ENDING_ARCHIVE_KEY)),['front','garage']);
 assert.equal(clearEndingArchive(s,s.getItem(ENDING_ARCHIVE_KEY)),'cleared');assert.equal(s.getItem(ENDING_ARCHIVE_KEY),null);
});

test('old four-ending archives migrate without losing entries and quarantine is distinct',()=>{
 const s=fake();s.setItem(ENDING_ARCHIVE_KEY,JSON.stringify({version:1,unlocked:['front','garage','secret','rescue']}));
 const old=parseEndingArchive(s.getItem(ENDING_ARCHIVE_KEY));assert.equal(old.length,4);const result=recordEnding(s,old,'quarantine');
 assert.equal(result.unlocked.length,5);assert.equal(result.unlocked[4],'quarantine');assert.equal(result.persisted,true);
});
