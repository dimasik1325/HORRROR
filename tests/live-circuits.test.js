import {test} from 'node:test';import assert from 'node:assert/strict';
import {CIRCUITS,newCircuits,validCircuits,circuitPhase,circuitContact,disableCircuit,stepCircuits,CIRCUIT_SHOCK_COOLDOWN} from '../src/live-circuits.js';
test('clear safe, warning and live phases repeat using active play time',()=>{
 const c=CIRCUITS[0],s=newCircuits();assert.equal(circuitPhase(c,2,false,s.disabled).phase,'off');
 assert.equal(circuitPhase(c,4.99,true,s.disabled).phase,'safe');assert.equal(circuitPhase(c,5,true,s.disabled).phase,'warning');
 assert.equal(circuitPhase(c,7,true,s.disabled).phase,'live');assert.equal(circuitPhase(c,10,true,s.disabled).phase,'safe');assert.equal(circuitPhase(c,12,true,s.disabled).phase,'safe');
 assert.equal(disableCircuit(s,c.id,{powerOn:true,seconds:5}).event,'danger');assert.equal(disableCircuit(s,c.id,{powerOn:false,seconds:1}).event,'power');
 const r=disableCircuit(s,c.id,{powerOn:true,seconds:1});assert.equal(r.event,'disabled-now');assert.equal(circuitPhase(c,8,true,r.state.disabled).phase,'off');assert.ok(validCircuits(r.state));
});
test('shocks require contact on the same floor, are bounded, and cooldown survives serialization',()=>{
 let s=newCircuits(),c=CIRCUITS[0],input={floor:c.floor,position:c,seconds:7.1,powerOn:true,hidden:false};
 assert.equal(stepCircuits(s,{...input,floor:0}).hit,null);assert.equal(stepCircuits(s,{...input,hidden:true}).hit,null);
 let r=stepCircuits(s,input);assert.equal(r.hit,c);assert.equal(r.state.nextShock,7.1+CIRCUIT_SHOCK_COOLDOWN);assert.ok(validCircuits(r.state));
 s=JSON.parse(JSON.stringify(r.state));assert.equal(stepCircuits(s,{...input,seconds:8}).hit,null);
 s=disableCircuit(s,c.id,{powerOn:true,seconds:12}).state;assert.equal(stepCircuits(s,{...input,seconds:19.1}).hit,null);
});
test('rejects forged state and duplicate controls',()=>{
 for(const v of [null,{disabled:['bad'],nextShock:0},{disabled:['circuit-attic','circuit-attic'],nextShock:0},{disabled:[],nextShock:-1},{disabled:[],nextShock:Infinity},{disabled:[],nextShock:0,extra:1}])assert.equal(validCircuits(v),false);
});

test('unsafe contact is detected even in the temporarily safe phase for save guards',()=>{
 const s=newCircuits(),c=CIRCUITS[0];assert.equal(circuitContact(s,{floor:c.floor,position:c,powerOn:true}),c);
 assert.equal(circuitContact(s,{floor:c.floor,position:c,powerOn:false}),null);
 assert.equal(circuitContact({disabled:[c.id],nextShock:0},{floor:c.floor,position:c,powerOn:true}),null);
 assert.equal(circuitContact(s,{floor:4,position:c,powerOn:true}),null);
});
