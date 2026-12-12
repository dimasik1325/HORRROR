import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GARAGE_PARTS,newGarageState,validGarageState,collectGaragePart,missingGarageParts,inspectGarage} from '../src/garage-quest.js';

test('garage escape requires all three unique parts and an inspection',()=>{
  let state=newGarageState(); assert.equal(missingGarageParts(state).length,3);
  let result=inspectGarage(state); assert.equal(result.event,'missing'); state=result.state;
  state=collectGaragePart(state,'garage-spark');
  state=collectGaragePart(state,'garage-spark'); assert.equal(state.parts.length,1);
  state=collectGaragePart(state,'invalid'); assert.equal(state.parts.length,1);
  assert.equal(inspectGarage(state).event,'missing');
  for(const part of GARAGE_PARTS) state=collectGaragePart(state,part.id);
  assert.equal(missingGarageParts(state).length,0);
  result=inspectGarage(state); assert.equal(result.event,'repaired'); assert.ok(validGarageState(result.state));
  assert.equal(inspectGarage(result.state).event,'escape');
});
test('invalid, duplicate or prematurely repaired state is rejected',()=>{
  for(const state of [null,{}, {parts:['bad'],inspected:true,repaired:false}, {parts:['garage-spark','garage-spark'],inspected:true,repaired:false}, {parts:[],inspected:true,repaired:true}, {parts:GARAGE_PARTS.map(v=>v.id),inspected:false,repaired:true}]) assert.ok(!validGarageState(state));
});
