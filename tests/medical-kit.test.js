import {test} from 'node:test';import assert from 'node:assert/strict';
import {MEDICAL_SUPPLIES,AID_DURATION,AID_COOLDOWN,newMedicalKit,validMedicalKit,collectMedicalSupply,startMedicalUse,tickMedicalUse} from '../src/medical-kit.js';
const ctx={floor:2,seconds:0,sanity:60,stamina:30,hidden:false,moving:false,monsterActive:false,sameFloor:false,distance:Infinity,monsterMode:'patrol'};
test('finite supplies are unique and saved counts cannot exceed discovered doses',()=>{
 let s=newMedicalKit();assert.ok(validMedicalKit(s));for(const item of MEDICAL_SUPPLIES)s=collectMedicalSupply(s,item.id);s=collectMedicalSupply(s,MEDICAL_SUPPLIES[0].id);assert.equal(s.collected.length,4);assert.equal(s.calm,2);assert.equal(s.stamina,2);assert.ok(validMedicalKit(s));
 for(const bad of [{...s,calm:3},{...s,collected:[]},{...s,nextUse:-1},{...s,collected:['bad']},{...s,stamina:1.5}])assert.equal(validMedicalKit(bad),false);
});
test('timed aid cancels without consuming a dose and cannot start near danger or at full value',()=>{
 let s=collectMedicalSupply(newMedicalKit(),'aid-calm-cellar');assert.equal(startMedicalUse(s,null,{...ctx,type:'calm',monsterActive:true,sameFloor:true,distance:3}).event,'danger');assert.equal(startMedicalUse(s,null,{...ctx,type:'calm',sanity:100}).event,'full');
 const started=startMedicalUse(s,null,{...ctx,type:'calm'});assert.equal(started.event,'start');const interrupted=tickMedicalUse(s,started.active,1,{...ctx,moving:true});assert.equal(interrupted.event,'cancel');assert.equal(interrupted.state.calm,1);
});
test('completion restores selected stat once and enforces saved cooldown',()=>{
 let s=collectMedicalSupply(newMedicalKit(),'aid-stamina-attic');const a=startMedicalUse(s,null,{...ctx,type:'stamina'}).active;
 const r=tickMedicalUse(s,a,AID_DURATION,{...ctx,seconds:3});assert.equal(r.stamina,70);assert.equal(r.sanity,60);assert.equal(r.state.stamina,0);assert.equal(r.state.nextUse,3+AID_COOLDOWN);assert.ok(validMedicalKit(r.state));
 assert.equal(startMedicalUse(r.state,null,{...ctx,type:'stamina',seconds:4}).event,'cooldown');
});

test('if the stat recovers during use, no dose or cooldown is wasted',()=>{
 const s=collectMedicalSupply(newMedicalKit(),'aid-stamina-attic'),a=startMedicalUse(s,null,{...ctx,type:'stamina'}).active;
 const result=tickMedicalUse(s,a,AID_DURATION,{...ctx,stamina:100,seconds:3});assert.equal(result.event,'full');assert.deepEqual(result.state,s);
});
