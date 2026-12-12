import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DYNAMOS,DYNAMO_CHARGE,newDynamos,useDynamo,validDynamos} from '../src/dynamos.js';
test('hand generators consume once, provide a fixed charge, and never waste a charge',()=>{
 let used=newDynamos();const id=DYNAMOS[0].id;
 for(const battery of [66,99,100]) assert.equal(useDynamo(used,id,battery).event,'full');
 assert.equal(useDynamo(used,id,20,true).event,'busy');assert.equal(useDynamo(used,'unknown',20).event,'invalid');
 for(const battery of [-1,101,NaN]) assert.equal(useDynamo(used,id,battery).event,'invalid');
 const r=useDynamo(used,id,65);assert.equal(r.event,'charged');assert.equal(r.battery,65+DYNAMO_CHARGE);assert.deepEqual(used,[]);
 used=r.used;assert.ok(validDynamos(used));assert.equal(useDynamo(used,id,0).event,'spent');
 assert.equal(validDynamos([id,id]),false);assert.equal(validDynamos(['unknown']),false);assert.equal(validDynamos({}),false);
});
