import {test} from 'node:test';import assert from 'node:assert/strict';
import {sprintRequested,toggleSprint} from '../src/sprint.js';
test('hold and toggle sprint modes remain independent',()=>{
 assert.equal(sprintRequested(false,false,true),true);assert.equal(sprintRequested(false,true,false),false);
 let state=toggleSprint(false);assert.equal(sprintRequested(true,state,false),true);
 state=toggleSprint(state);assert.equal(sprintRequested(true,state,true),false);
});
