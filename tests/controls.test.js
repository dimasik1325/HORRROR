import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_BINDINGS,validBindings,normalizeBindings,bindAction,keyLabel} from '../src/controls.js';
test('action bindings reject conflicts, corrupted values and movement keys',()=>{
 assert.ok(validBindings(DEFAULT_BINDINGS));
 assert.equal(validBindings({...DEFAULT_BINDINGS,interact:'KeyW'}),false);
 assert.equal(validBindings({...DEFAULT_BINDINGS,interact:'KeyF'}),false);
 assert.equal(validBindings({...DEFAULT_BINDINGS,map:'Escape'}),false);
 assert.deepEqual(normalizeBindings(null),DEFAULT_BINDINGS);
 assert.deepEqual(normalizeBindings({...DEFAULT_BINDINGS,interact:'KeyQ'}).interact,'KeyQ');
});
test('binding an occupied key swaps the two actions without conflicts',()=>{
 const next=bindAction(DEFAULT_BINDINGS,'interact','KeyF');
 assert.equal(next.interact,'KeyF'); assert.equal(next.flashlight,'KeyE'); assert.ok(validBindings(next));
 assert.deepEqual(bindAction(next,'interact','KeyW'),next);
 assert.equal(keyLabel('Digit1'),'1'); assert.equal(keyLabel('KeyQ'),'Q');
});
