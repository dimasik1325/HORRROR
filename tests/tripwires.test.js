import {test} from 'node:test';import assert from 'node:assert/strict';
import {WIRES,newWires,validWires,disarmWire,tripWire} from '../src/tripwires.js';
test('visible alarm wires can be disarmed and only trip once when moving nearby',()=>{
 let state=newWires(),w=WIRES[0],input={floor:5,position:w,moving:true};
 assert.equal(tripWire(state,{...input,moving:false}).wire,null);assert.equal(tripWire(state,{...input,floor:2}).wire,null);
 state=disarmWire(state,w.id);assert.equal(tripWire(state,input).wire,null);
 const next=WIRES[1],result=tripWire(state,{floor:5,position:next,moving:true});assert.equal(result.wire.id,next.id);
 state=result.state;assert.ok(validWires(state));assert.equal(tripWire(state,{floor:5,position:next,moving:true}).wire,null);
 assert.equal(validWires({disabled:[w.id],tripped:[w.id]}),false);assert.equal(validWires({disabled:['unknown'],tripped:[]}),false);
});
