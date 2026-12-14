import {test} from 'node:test';import assert from 'node:assert/strict';
import {SMOKE_PARTS,SMOKE_DURATION,newSmokeDevice,validSmokeDevice,collectSmokePart,craftSmokeDevice,releaseSmoke,tickSmoke,smokeObscures} from '../src/smoke-device.js';
test('obscurant needs three distinct parts, a safe workbench and permits only one release',()=>{
 let s=newSmokeDevice();assert.ok(validSmokeDevice(s));assert.equal(craftSmokeDevice(s,{monsterNear:false}).event,'missing');
 for(const p of SMOKE_PARTS)s=collectSmokePart(s,p.id);s=collectSmokePart(s,SMOKE_PARTS[0].id);assert.equal(s.parts.length,3);
 assert.equal(craftSmokeDevice(s,{monsterNear:true}).event,'danger');s=craftSmokeDevice(s,{monsterNear:false}).state;
 assert.equal(releaseSmoke(s,{hidden:true}).event,'hidden');s=releaseSmoke(s,{hidden:false,floor:2,x:0,z:0}).state;
 assert.ok(validSmokeDevice(s));assert.equal(releaseSmoke(s,{hidden:false,floor:2,x:0,z:0}).event,'spent');
});
test('smoke affects only intersecting sight lines on its floor and expires in active time',()=>{
 let s=newSmokeDevice();for(const p of SMOKE_PARTS)s=collectSmokePart(s,p.id);s=craftSmokeDevice(s,{monsterNear:false}).state;s=releaseSmoke(s,{hidden:false,floor:2,x:0,z:0}).state;
 assert.equal(smokeObscures(s,2,{x:-4,z:0},{x:4,z:0}),true);assert.equal(smokeObscures(s,3,{x:-4,z:0},{x:4,z:0}),false);
 assert.equal(smokeObscures(s,2,{x:3,z:0},{x:4,z:0}),false);assert.equal(smokeObscures(s,2,{x:0,z:0},{x:0,z:0}),true);
 s=tickSmoke(s,SMOKE_DURATION-.1);assert.ok(validSmokeDevice(s));s=tickSmoke(s,.2);assert.equal(s.cloud,null);assert.equal(smokeObscures(s,2,{x:-4,z:0},{x:4,z:0}),false);
});
test('saved obscurant state rejects impossible or malformed progress',()=>{
 const s=newSmokeDevice();for(const v of [{...s,used:true},{...s,crafted:true},{...s,parts:['bad']},{...s,cloud:{floor:2,x:0,z:0,remaining:1}},{...s,parts:['smoke-powder','smoke-powder']}])assert.equal(validSmokeDevice(v),false);
});
