import {test} from 'node:test';import assert from 'node:assert/strict';
import {MASK_PARTS,MASK_SPARE,MASK_CAPACITY,newGasMask,validGasMask,collectMaskItem,useMaskBench,toggleGasMask,tickGasMask} from '../src/gas-mask.js';
test('parts assemble a finite mask, spare is optional and unique',()=>{
 let s=newGasMask();assert.ok(validGasMask(s));assert.equal(useMaskBench(s,{monsterNear:false}).event,'missing');
 for(const p of MASK_PARTS)s=collectMaskItem(s,p.id);assert.equal(useMaskBench(s,{monsterNear:true}).event,'danger');
 s=useMaskBench(s,{monsterNear:false}).state;assert.equal(s.charge,MASK_CAPACITY);assert.equal(toggleGasMask(s,{hidden:true}).event,'hidden');
 s=collectMaskItem(s,MASK_SPARE.id);s=collectMaskItem(s,MASK_SPARE.id);assert.ok(s.spareAvailable);assert.ok(validGasMask(s));
});
test('filter protects only while active and in gas, including partial final frame',()=>{
 let s=newGasMask();for(const p of MASK_PARTS)s=collectMaskItem(s,p.id);s=useMaskBench(s,{monsterNear:false}).state;s=toggleGasMask(s,{hidden:false}).state;
 let r=tickGasMask(s,false,4);assert.equal(r.state.charge,MASK_CAPACITY);assert.equal(r.unprotected,0);
 r=tickGasMask({...s,charge:.2},true,.5);assert.equal(r.state.charge,0);assert.equal(r.state.active,false);assert.ok(Math.abs(r.unprotected-.3)<1e-9);assert.equal(r.exhausted,true);
 r=tickGasMask(r.state,true,1);assert.equal(r.unprotected,1);assert.equal(toggleGasMask(r.state,{hidden:false}).event,'empty');
});
test('replacement consumes the one spare and never refills a usable filter',()=>{
 let s=newGasMask();for(const p of MASK_PARTS)s=collectMaskItem(s,p.id);s=collectMaskItem(s,MASK_SPARE.id);s=useMaskBench(s,{monsterNear:false}).state;
 assert.equal(useMaskBench(s,{monsterNear:false}).event,'ready');s={...s,charge:0};const r=useMaskBench(s,{monsterNear:false});assert.equal(r.event,'refilled');assert.equal(r.state.spareAvailable,false);assert.ok(validGasMask(r.state));
 assert.equal(useMaskBench({...r.state,charge:0},{monsterNear:false}).event,'empty');
});
test('mask checkpoint validation rejects inconsistent or forged state',()=>{
 const base=newGasMask();for(const v of [null,{...base,built:true},{...base,charge:1},{...base,active:true},{...base,spareAvailable:true},{...base,spareFound:true,spareAvailable:false},{...base,parts:['bad']},{...base,parts:['mask-shell','mask-shell']},{...base,charge:NaN}])assert.equal(validGasMask(v),false);
});
