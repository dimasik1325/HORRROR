import {test} from 'node:test';import assert from 'node:assert/strict';
import {newListening,validListening,startListening,tickListening,oppositeDoorSides,LISTEN_SECONDS,LISTEN_COOLDOWN,LISTEN_RANGE} from '../src/door-listening.js';
const start={hidden:false,moving:false,doorIndex:0,floor:0,closed:true,distance:1,visible:true};
const tick={held:true,moving:false,hidden:false,floor:0,closed:true,distance:1,visible:true,monsterActive:true,sameFloor:true,monsterMoving:true,monsterDistance:3,opposite:true,clearPath:true};
test('listen takes three active seconds and only reports moving guardian past an unobstructed door',()=>{
 let s=newListening(),a=startListening(s,null,start).active,r=tickListening(s,a,LISTEN_SECONDS,tick);
 assert.equal(r.event,'heard');assert.equal(r.state.cooldown,LISTEN_COOLDOWN);assert.ok(validListening(r.state));
 for(const change of [{monsterActive:false},{sameFloor:false},{monsterMoving:false},{monsterDistance:LISTEN_RANGE},{opposite:false},{clearPath:false}])assert.equal(tickListening(s,a,LISTEN_SECONDS,{...tick,...change}).event,'quiet');
});
test('release, movement, door, floor or line of sight cancel without a cooldown',()=>{
 let s=newListening(),a=startListening(s,null,start).active;
 for(const change of [{held:false},{moving:true},{hidden:true},{floor:1},{closed:false},{distance:2},{visible:false}]){const r=tickListening(s,a,1,{...tick,...change});assert.equal(r.event,'cancel');assert.equal(r.state.cooldown,0);}
 assert.equal(startListening({cooldown:1},null,start).event,'cooldown');assert.equal(startListening(s,null,{...start,closed:false}).event,'door');
});
test('door side checks work for both slab orientations',()=>{
 const vertical={minX:-.1,maxX:.1,minZ:-1,maxZ:1},horizontal={minX:-1,maxX:1,minZ:-.1,maxZ:.1};
 assert.ok(oppositeDoorSides(vertical,{x:-1,z:0},{x:1,z:0}));assert.equal(oppositeDoorSides(vertical,{x:1,z:0},{x:2,z:0}),false);
 assert.ok(oppositeDoorSides(horizontal,{x:0,z:-1},{x:0,z:1}));assert.equal(oppositeDoorSides(horizontal,{x:0,z:1},{x:0,z:2}),false);
 for(const bad of [null,{cooldown:-1},{cooldown:21},{cooldown:NaN},{cooldown:0,other:1}])assert.equal(validListening(bad),false);
});
