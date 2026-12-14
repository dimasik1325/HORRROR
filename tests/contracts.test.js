import {test} from 'node:test';import assert from 'node:assert/strict';
import {CONTRACT_ARCHIVE_KEY,newContract,validContract,contractAction,contractResult,parseContractArchive,recordContract,clearContractArchive} from '../src/contracts.js';
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('contracts track actual prohibited actions and preserve failure through serialized checkpoints',()=>{
 for(const [id,event] of [['noHiding','hide'],['noStones','stone'],['noCells','cell']]){
  let s=newContract(id);assert.equal(contractResult(s),'success');assert.equal(contractAction(s,'other'),s);
  s=contractAction(s,event);assert.equal(s.violations,1);assert.equal(contractResult(JSON.parse(JSON.stringify(s))),'failed');
  s=contractAction(s,event);assert.equal(s.violations,2);assert.equal(validContract(s),true);
 }
 assert.equal(contractResult(newContract()),'none');assert.equal(newContract('evil').id,'none');
});
test('record only successful contracts, validate data and keep personal best',()=>{
 const st=store(),s=newContract('noHiding');assert.equal(recordContract(st,s,30,'front','normal').recorded,true);
 assert.equal(recordContract(st,s,35,'garage','hard').entries[0].seconds,30);
 const best=recordContract(st,s,25.5,'garage','easy').entries[0];assert.deepEqual(best,{id:'noHiding',seconds:25,ending:'garage',difficulty:'easy'});
 assert.equal(recordContract(st,contractAction(s,'hide'),1,'front','normal').recorded,false);
 assert.equal(parseContractArchive(st.getItem(CONTRACT_ARCHIVE_KEY)).length,1);
 for(const bad of ['x',JSON.stringify({version:1,entries:[{...best,seconds:-1}]}),JSON.stringify({version:1,entries:[best,best]})])assert.deepEqual(parseContractArchive(bad),[]);
 assert.equal(recordContract(null,s,10,'front','normal').persisted,false);
});
test('reject malformed saved attempts',()=>{
 for(const s of [null,{id:'none',violations:1},{id:'noHiding',violations:-1},{id:'noCells',violations:1.5},{id:'x',violations:0},{id:'noStones',violations:0,extra:true}])assert.equal(validContract(s),false);
});

test('archive clearing requires unchanged data and never clears anything else',()=>{
 const m=new Map([['save','keep']]),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const s=newContract('noCells');recordContract(st,s,12,'front','easy');const old=st.getItem(CONTRACT_ARCHIVE_KEY);
 recordContract(st,newContract('noStones'),15,'garage','hard');assert.equal(clearContractArchive(st,old),'changed');
 assert.equal(clearContractArchive(st,st.getItem(CONTRACT_ARCHIVE_KEY)),'cleared');assert.equal(st.getItem('save'),'keep');
 assert.equal(clearContractArchive(null,null),'unavailable');
});

test('three new challenge rules track their own actions and archive separately',()=>{
 const st=store();for(const [id,event] of [['noLight','light'],['noSprint','sprint'],['noAid','aid']]){
  const s=newContract(id);assert.equal(contractAction(s,'hide'),s);assert.equal(contractResult(s),'success');assert.equal(contractResult(contractAction(s,event)),'failed');assert.ok(recordContract(st,s,20,'front','normal').recorded);
 }
 assert.deepEqual(parseContractArchive(st.getItem(CONTRACT_ARCHIVE_KEY)).map(e=>e.id),['noLight','noSprint','noAid']);
});
