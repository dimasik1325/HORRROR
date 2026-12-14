import {test} from 'node:test';import assert from 'node:assert/strict';
import {GuardianTracks,canObserveGuardian,TRACK_LIMIT,TRACK_LIFETIME} from '../src/guardian-tracks.js';
const input={sameFloor:true,active:true,moving:true,hidden:false,peeking:false,flashlightOn:true,battery:50,visible:true,player:{x:0,z:0},monster:{x:0,z:-4},yaw:0,pitch:0};
test('traces never reveal unlit, occluded, out-of-cone or different-floor movement',()=>{
 assert.equal(canObserveGuardian(input),true);
 for(const change of [{sameFloor:false},{active:false},{moving:false},{hidden:true},{flashlightOn:false},{battery:0},{visible:false},{monster:{x:0,z:4}},{monster:{x:0,z:-9}},{pitch:.5}])assert.equal(canObserveGuardian({...input,...change}),false);
 assert.equal(canObserveGuardian({...input,hidden:true,peeking:true}),true);
});
test('marks are bounded, spaced, age only with active time, and cannot follow unobserved movement',()=>{
 const t=new GuardianTracks();assert.equal(t.sample({observed:false,floor:0,x:0,z:0,yaw:0}),false);assert.equal(t.marks.length,0);
 assert.equal(t.sample({observed:true,floor:0,x:0,z:0,yaw:0}),true);assert.equal(t.sample({observed:true,floor:0,x:.1,z:0,yaw:0}),false);
 for(let i=1;i<20;i++)t.sample({observed:true,floor:0,x:i,z:0,yaw:0});assert.equal(t.marks.length,TRACK_LIMIT);
 t.sample({observed:false,floor:0,x:100,z:0,yaw:0});assert.ok(t.marks.every(m=>m.x<100));
 t.tick(0);assert.equal(t.marks.length,TRACK_LIMIT);t.tick(TRACK_LIFETIME);assert.equal(t.marks.length,0);t.clear();assert.equal(t.last,null);
});
