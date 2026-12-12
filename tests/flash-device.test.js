import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FLASH_PARTS,newFlashDevice,validFlashDevice,collectFlashPart,craftFlash,useFlash} from '../src/flash-device.js';
test('flash requires all distinct parts and can be crafted only once',()=>{
 let s=newFlashDevice(); assert.ok(validFlashDevice(s)); assert.equal(craftFlash(s).event,'missing');
 for(const p of FLASH_PARTS)s=collectFlashPart(s,p.id);
 assert.equal(collectFlashPart(s,FLASH_PARTS[0].id).parts.length,3);
 s=craftFlash(s).state;assert.equal(craftFlash(s).event,'ready');assert.ok(validFlashDevice(s));
 assert.equal(validFlashDevice({...s,parts:[]}),false);assert.equal(validFlashDevice({...newFlashDevice(),used:true}),false);
});
test('flash cannot be wasted on a hidden or unreachable monster and is consumed once',()=>{
 let s={parts:FLASH_PARTS.map(p=>p.id),crafted:true,used:false};
 const target={hidden:false,active:true,sameFloor:true,distance:4,visible:true};
 for(const override of [{hidden:true},{active:false},{sameFloor:false},{distance:5.01},{visible:false}]){
  const result=useFlash(s,{...target,...override});assert.notEqual(result.event,'flashed');assert.equal(result.state,s);
 }
 s=useFlash(s,target).state;assert.equal(useFlash(s,target).event,'empty'); assert.equal(craftFlash(s).event,'spent');
});
