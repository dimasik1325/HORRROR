import {test} from 'node:test';import assert from 'node:assert/strict';
import {newShelterSurvey,validShelterSurvey,advanceShelterSurvey,shelterBreathLimit} from '../src/shelter-survey.js';
test('practice requires sustained hidden safety and records each cabinet only once',()=>{
 let s=newShelterSurvey(),p=null;const tick=(floor,dt,overrides={})=>{const r=advanceShelterSurvey(s,p,{floor,hidden:true,peeking:false,unsafe:false,dt,...overrides});s=r.state;p=r.partial;return r;};
 tick(2,2);assert.equal(p.elapsed,2);tick(2,1,{unsafe:true});assert.equal(p,null);tick(2,2);tick(2,1,{peeking:true});assert.equal(p,null);tick(2,2);assert.equal(tick(2,1).event,2);assert.deepEqual(s,[2]);
 tick(2,5);assert.deepEqual(s,[2]);tick(3,2);tick(4,2);assert.equal(p.floor,4);tick(4,1);assert.deepEqual(s,[2,4]);tick(3,3);assert.deepEqual(s,[2,4,3]);assert.equal(shelterBreathLimit(20,s),24);assert.equal(shelterBreathLimit(30,s),34);
});
test('invalid saves, leaving, other floors and invalid delta fail safely',()=>{
 for(const s of [[2,2],[0],[2,3,4,5],['2'],null])assert.equal(validShelterSurvey(s),false);
 let r=advanceShelterSurvey([],null,{floor:2,hidden:true,peeking:false,unsafe:false,dt:NaN});assert.equal(r.partial.elapsed,0);
 r=advanceShelterSurvey([],r.partial,{floor:2,hidden:false,peeking:false,unsafe:false,dt:10});assert.equal(r.partial,null);
 assert.equal(advanceShelterSurvey([],null,{floor:6,hidden:true,dt:20}).event,null);assert.equal(shelterBreathLimit(20,[2,3]),20);
});
