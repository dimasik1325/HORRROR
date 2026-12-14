import {test} from 'node:test';import assert from 'node:assert/strict';
import {CASE_ANSWER,CASE_FRAGMENTS,newMedicalCase,validMedicalCase,collectCaseFragment,enterCaseReader,chooseCaseFragment,caseCoughDelay} from '../src/medical-case.js';
test('reconstruction requires all fragments and chronological choices, not discovery order',()=>{
 let s=newMedicalCase();assert.ok(validMedicalCase(s));assert.equal(enterCaseReader(s,{monsterNear:false}),'missing');
 for(const id of [...CASE_ANSWER].reverse())s=collectCaseFragment(s,id);
 assert.equal(enterCaseReader(s,{monsterNear:true}),'danger');assert.equal(enterCaseReader(s,{monsterNear:false}),'open');
 let result=chooseCaseFragment(s,CASE_ANSWER[1]);assert.equal(result.event,'wrong');assert.deepEqual(result.state.sequence,[]);
 for(const id of CASE_ANSWER){result=chooseCaseFragment(result.state,id);assert.ok(validMedicalCase(result.state));}
 assert.equal(result.event,'solved');assert.equal(caseCoughDelay(4,result.state),6);assert.equal(chooseCaseFragment(result.state,CASE_ANSWER[0]).event,'solved');
 assert.equal(new Set(CASE_FRAGMENTS.map(f=>f.floor)).size,3);
});
test('rejects impossible and forged progress, preserves state on invalid input',()=>{
 const s=newMedicalCase();for(const bad of [null,{...s,extra:1},{...s,fragments:['bad']},{...s,fragments:[CASE_ANSWER[0],CASE_ANSWER[0]]},{...s,solved:true},{...s,sequence:[CASE_ANSWER[1]]}])assert.equal(validMedicalCase(bad),false);
 assert.equal(caseCoughDelay(4,s),4);assert.equal(collectCaseFragment(s,'bad'),s);assert.equal(chooseCaseFragment(s,CASE_ANSWER[0]).event,'missing');
});
