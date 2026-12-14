import {test} from 'node:test';import assert from 'node:assert/strict';
import {STUDY_SECONDS,STUDY_REGIONS,studyRegion,newGuardianStudy,validGuardianStudy,advanceGuardianStudy} from '../src/guardian-study.js';
test('study samples three separate regions only from uninterrupted observation',()=>{
 let s=newGuardianStudy(),p=null,r=advanceGuardianStudy(s,p,{floor:0,observed:true,dt:1});assert.equal(r.event,null);p=r.partial;
 r=advanceGuardianStudy(s,p,{floor:0,observed:false,dt:1});assert.equal(r.partial,null);
 r=advanceGuardianStudy(s,p,{floor:2,observed:true,dt:.7});assert.equal(r.partial.region,'grounds');assert.equal(r.partial.elapsed,.7);
 for(const [floor,id] of [[0,'house'],[4,'grounds'],[6,'depths']]){r=advanceGuardianStudy(s,null,{floor,observed:true,dt:STUDY_SECONDS});assert.equal(r.event,id);s=r.study;assert.ok(STUDY_REGIONS[id].text);}
 assert.ok(validGuardianStudy(s));assert.equal(advanceGuardianStudy(s,null,{floor:1,observed:true,dt:10}).event,null);
});
test('malformed study states and impossible floors are rejected',()=>{
 for(const value of [null,{},['house','house'],['unknown'],['house','grounds','depths','other']])assert.equal(validGuardianStudy(value),false);
 for(const floor of [-1,7,1.1,NaN,undefined])assert.equal(studyRegion(floor),null);
 assert.equal(advanceGuardianStudy([],null,{floor:0,observed:true,dt:NaN}).partial.elapsed,0);
});

test('real observation rules prevent notebook progress through walls or behind the player',async()=>{
 const {canObserveGuardian}=await import('../src/guardian-tracks.js');
 const sight={sameFloor:true,active:true,moving:true,hidden:false,peeking:false,flashlightOn:true,battery:50,visible:true,player:{x:0,z:0},monster:{x:0,z:-4},yaw:0,pitch:0};
 for(const change of [{visible:false},{sameFloor:false},{flashlightOn:false},{battery:0},{hidden:true},{monster:{x:0,z:4}},{pitch:1}]){
  const observed=canObserveGuardian({...sight,...change});assert.equal(observed,false);
  assert.deepEqual(advanceGuardianStudy([],null,{floor:0,observed,dt:STUDY_SECONDS}).study,[]);
 }
 const observed=canObserveGuardian(sight);assert.equal(advanceGuardianStudy([],null,{floor:0,observed,dt:STUDY_SECONDS}).event,'house');
});
