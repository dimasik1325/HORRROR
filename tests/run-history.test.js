import {test} from 'node:test';import assert from 'node:assert/strict';
import {RUN_HISTORY_KEY,RUN_HISTORY_LIMIT,makeHistoryEntry,validHistoryEntry,parseRunHistory,recordRunHistory,filterRunHistory,clearRunHistory} from '../src/run-history.js';
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
const snapshot=()=>({ending:'front',difficulty:'normal',stats:{seconds:20.9,distance:12.8,visited:[0,2],hides:1,throws:2},contract:{id:'noStones'},outcome:'failed'});
test('only completed validated summaries are recorded, newest first and capped',()=>{
 const s=storage(),e=makeHistoryEntry(snapshot());assert.equal(e.seconds,20);assert.equal(e.distance,13);assert.ok(validHistoryEntry(e));
 let entries=[];for(let i=0;i<RUN_HISTORY_LIMIT+4;i++){const r=recordRunHistory(s,entries,{...e,seconds:i});assert.ok(r.persisted);entries=r.entries;}
 assert.equal(entries.length,RUN_HISTORY_LIMIT);assert.equal(entries[0].seconds,RUN_HISTORY_LIMIT+3);assert.deepEqual(parseRunHistory(s.getItem(RUN_HISTORY_KEY)),entries);
});
test('invalid records and corrupt archives fail safely; unavailable storage preserves in-memory result',()=>{
 const e=makeHistoryEntry(snapshot());for(const bad of [{...e,ending:'bad'},{...e,seconds:-1},{...e,visited:8},{...e,contract:'none',outcome:'success'},{...e,extra:1}])assert.equal(validHistoryEntry(bad),false);
 assert.equal(makeHistoryEntry({...snapshot(),difficulty:'bad'}),null);assert.deepEqual(parseRunHistory('{'),[]);
 assert.deepEqual(recordRunHistory(null,[],e),{entries:[e],pending:[e],persisted:false});
 const s=storage();s.setItem(RUN_HISTORY_KEY,JSON.stringify({version:1,entries:[{...e,seconds:2}]}));const pending=recordRunHistory(null,[],e);const recovered=recordRunHistory(s,pending.entries,{...e,seconds:3},pending.pending);assert.deepEqual(recovered.entries.map(v=>v.seconds),[3,20,2]);assert.deepEqual(recovered.pending,[]);
});
test('filters and confirmed reset affect only exact history data',()=>{
 const s=storage(),e=makeHistoryEntry(snapshot());s.setItem('save','unchanged');let r=recordRunHistory(s,[],e),old=s.getItem(RUN_HISTORY_KEY);
 r=recordRunHistory(s,r.entries,{...e,ending:'secret',difficulty:'hard'});assert.equal(filterRunHistory(r.entries,{ending:'secret',difficulty:'hard'}).length,1);
 assert.equal(clearRunHistory(s,old),'changed');assert.equal(clearRunHistory(s,s.getItem(RUN_HISTORY_KEY)),'cleared');assert.equal(s.getItem('save'),'unchanged');assert.equal(clearRunHistory(null,null),'unavailable');
});

test('write failures keep all session runs and retain identical completions when storage returns',()=>{
 const e=makeHistoryEntry(snapshot()),unwritable={getItem:()=>null,setItem:()=>{throw Error('quota');}};
 const first=recordRunHistory(unwritable,[],e),second=recordRunHistory(unwritable,first.entries,e,first.pending);
 assert.equal(second.entries.length,2);assert.equal(second.pending.length,2);
 const s=storage(),saved=recordRunHistory(s,second.entries,e,second.pending);
 assert.equal(saved.entries.length,3);assert.equal(saved.pending.length,0);assert.equal(parseRunHistory(s.getItem(RUN_HISTORY_KEY)).length,3);
});

test('history preserves resource seed, filters modes and retains legacy records',()=>{
 const legacy=makeHistoryEntry(snapshot()),normal=makeHistoryEntry({...snapshot(),resourceSeed:0}),shuffled=makeHistoryEntry({...snapshot(),resourceSeed:42});
 assert.ok(validHistoryEntry(legacy));assert.ok(validHistoryEntry(normal));assert.ok(validHistoryEntry(shuffled));assert.equal(validHistoryEntry({...legacy,resourceSeed:-1}),false);
 const all=[legacy,normal,shuffled];assert.deepEqual(filterRunHistory(all,{resources:'legacy'}),[legacy]);assert.deepEqual(filterRunHistory(all,{resources:'normal'}),[normal]);assert.deepEqual(filterRunHistory(all,{resources:'shuffled'}),[shuffled]);
 assert.deepEqual(parseRunHistory(JSON.stringify({version:1,entries:all})),all);
});

test('history accepts the expanded challenge set without changing legacy records',()=>{
 for(const id of ['noLight','noSprint','noAid']){const e=makeHistoryEntry({...snapshot(),contract:{id},outcome:'success'});assert.ok(validHistoryEntry(e));assert.deepEqual(parseRunHistory(JSON.stringify({version:1,entries:[e]})),[e]);}
});
