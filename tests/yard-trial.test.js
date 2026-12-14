import {test} from 'node:test';import assert from 'node:assert/strict';
import {newYardTrial,validYardTrial,updateYardTrial,yardTrialGoal,yardTrialRecovery,YARD_POINTS} from '../src/yard-trial.js';
test('timed route requires ordered three points and a return to the start',()=>{
 let s=newYardTrial();const act=(action,id,seconds,floor=4)=>{const r=updateYardTrial(s,{action,id,seconds,floor});s=r.state;return r.event;};
 assert.equal(act('point',YARD_POINTS[0].id,1),'inactive');assert.equal(act('start',null,10),'started');assert.equal(s.deadline,100);
 assert.equal(act('point',YARD_POINTS[1].id,11),'wrong');assert.equal(act('start',null,12),'unfinished');
 for(const p of YARD_POINTS)assert.equal(act('point',p.id,20+p.index),'point');assert.equal(yardTrialGoal(s).id,'yard-trial-start');
 assert.equal(act('start',null,99.9),'won');assert.equal(yardTrialRecovery(14,s),15.400000000000002);assert.ok(validYardTrial(s));
});
test('timeouts and leaving the yard cancel without reward and can be retried',()=>{
 let s=updateYardTrial(newYardTrial(),{action:'start',seconds:10,floor:4}).state;
 assert.equal(updateYardTrial(s,{action:'point',id:'yard-trial-1',seconds:100,floor:4}).event,'expired');
 const r=updateYardTrial(s,{action:'tick',seconds:11,floor:0});assert.equal(r.event,'left');assert.deepEqual(r.state,newYardTrial());assert.equal(yardTrialRecovery(14,r.state),14);
 assert.equal(updateYardTrial(r.state,{action:'start',seconds:12,floor:4}).event,'started');
});
test('strict state validation rejects malformed, inconsistent and unbounded values',()=>{
 for(const s of [null,{status:'complete',stage:2,deadline:0},{status:'idle',stage:1,deadline:0},{status:'active',stage:1,deadline:0},{status:'active',stage:2,deadline:Infinity},{...newYardTrial(),extra:1}])assert.equal(validYardTrial(s),false);
});
