import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newTrapState,validTrapState,armTrap,tripTrap,SNARE_STUN_SECONDS} from '../src/traps.js';
test('snare is one-use, must be armed safely, and only triggers on its floor',()=>{
 let s=newTrapState(); const near={monsterActive:true,sameFloor:true,distance:2.9};
 assert.equal(armTrap(s,'snare-basement',near).event,'danger');
 assert.equal(armTrap(s,'nope',near).event,'invalid');
 s=armTrap(s,'snare-basement',{...near,distance:4}).state;
 assert.equal(armTrap(s,'snare-basement',near).event,'armed');
 assert.equal(tripTrap(s,{floor:3,x:2,z:-1}).trap,null);
 assert.equal(tripTrap(s,{floor:2,x:5,z:-1}).trap,null);
 const trip=tripTrap(s,{floor:2,x:2,z:-1}); s=trip.state;
 assert.equal(trip.trap.id,'snare-basement'); assert.equal(armTrap(s,'snare-basement',near).event,'spent');
 assert.equal(tripTrap(s,{floor:2,x:2,z:-1}).trap,null); assert.ok(validTrapState(s)); assert.ok(SNARE_STUN_SECONDS>0);
 assert.equal(validTrapState({armed:['snare-yard'],spent:['snare-yard']}),false);
 assert.equal(validTrapState({armed:['bad'],spent:[]}),false);
});
