import {test} from 'node:test';import assert from 'node:assert/strict';
import {newRecharger,validRecharger,retainEmptyCell,useRecharger,tickRecharger,MAX_EMPTY_CELLS,MAX_RECHARGE_CYCLES,RECHARGE_SECONDS} from '../src/battery-recharger.js';
const context={powerOn:true,monsterNear:false,batteries:0,capacity:3};
test('used cells are bounded; powered cycle makes exactly one retrievable battery',()=>{
 let s=newRecharger();assert.equal(useRecharger(s,null,context).event,'empty');
 for(let i=0;i<9;i++)s=retainEmptyCell(s);assert.equal(s.empty,MAX_EMPTY_CELLS);
 assert.equal(useRecharger(s,null,{...context,powerOn:false}).event,'power');assert.equal(useRecharger(s,null,{...context,monsterNear:true}).event,'danger');
 let r=useRecharger(s,null,context);assert.equal(r.event,'start');assert.equal(r.state.empty,2);assert.equal(r.state.cycles,1);
 assert.equal(useRecharger(r.state,r.active,context).event,'busy');
 let tick=tickRecharger(r.state,r.active,0);assert.equal(tick.active.remaining,RECHARGE_SECONDS);
 tick=tickRecharger(tick.state,tick.active,RECHARGE_SECONDS);assert.equal(tick.event,'ready');assert.ok(validRecharger(tick.state));
 assert.equal(useRecharger(tick.state,null,{...context,batteries:3}).event,'full');
 r=useRecharger(tick.state,null,context);assert.equal(r.batteries,1);assert.equal(r.state.ready,false);assert.equal(useRecharger(r.state,null,context).event,'start');
});
test('limited cycles and forged states',()=>{
 const s={empty:1,cycles:MAX_RECHARGE_CYCLES,ready:false};assert.equal(useRecharger(s,null,context).event,'spent');
 for(const bad of [null,{empty:4,cycles:0,ready:false},{empty:0,cycles:0,ready:true},{empty:0,cycles:4,ready:false},{empty:0,cycles:0,ready:'false'}])assert.equal(validRecharger(bad),false);
});
