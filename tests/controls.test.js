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

test('old eight-action bindings migrate without losing remapped keys',()=>{
 const {barricade,...old}=DEFAULT_BINDINGS;old.interact='KeyQ';old.map='KeyT';
 const migrated=normalizeBindings(old);assert.equal(migrated.interact,'KeyQ');assert.equal(migrated.map,'KeyT');
 assert.notEqual(migrated.barricade,'KeyT');assert.ok(validBindings(migrated));
});

test('nine-action settings migrate when the new flash key is already in use',()=>{
 const {flash,...old}=DEFAULT_BINDINGS;old.map='KeyG';old.interact='KeyQ';
 const migrated=normalizeBindings(old);assert.equal(migrated.interact,'KeyQ');assert.equal(migrated.map,'KeyG');
 assert.notEqual(migrated.flash,'KeyG');assert.ok(validBindings(migrated));
});

test('detector key migrates existing ten-action bindings without overwriting user keys',()=>{
 const {detector,...old}=DEFAULT_BINDINGS;old.map='KeyH';old.interact='KeyQ';
 const migrated=normalizeBindings(old);assert.equal(migrated.map,'KeyH');assert.equal(migrated.interact,'KeyQ');
 assert.notEqual(migrated.detector,'KeyH');assert.ok(validBindings(migrated));
});

test('peek key migrates old bindings without overwriting a player remap',()=>{
 const {peek,...old}=DEFAULT_BINDINGS;old.map='KeyV';old.interact='KeyQ';
 const migrated=normalizeBindings(old);assert.equal(migrated.map,'KeyV');assert.equal(migrated.interact,'KeyQ');
 assert.notEqual(migrated.peek,'KeyV');assert.ok(validBindings(migrated));
});

test('chalk binding migrates old settings without overwriting a remap',()=>{
 const {chalk,...old}=DEFAULT_BINDINGS;old.map='KeyX';old.interact='KeyQ';
 const migrated=normalizeBindings(old);assert.equal(migrated.map,'KeyX');assert.equal(migrated.interact,'KeyQ');
 assert.notEqual(migrated.chalk,'KeyX');assert.ok(validBindings(migrated));
});


test('marker type binding preserves existing key assignments on migration',()=>{
 const {chalkType,...old}=DEFAULT_BINDINGS;old.map='KeyZ';
 const migrated=normalizeBindings(old);assert.equal(migrated.map,'KeyZ');assert.notEqual(migrated.chalkType,'KeyZ');assert.ok(validBindings(migrated));
});

test('clock binding migrates old settings when its default is already taken',()=>{
 const {clock,...old}=DEFAULT_BINDINGS;old.map='KeyU';
 const migrated=normalizeBindings(old);assert.equal(migrated.map,'KeyU');assert.notEqual(migrated.clock,'KeyU');assert.ok(validBindings(migrated));
});

test('grounding key migrates a previous mapping without overwriting KeyN',()=>{
 const {grounding,...previous}=DEFAULT_BINDINGS;previous.map='KeyN';
 const migrated=normalizeBindings(previous);assert.equal(migrated.map,'KeyN');assert.notEqual(migrated.grounding,'KeyN');assert.ok(validBindings(migrated));
});

test('new wedge and signal keys migrate old bindings without conflicts',()=>{
 const {wedge,motionAlarm,...old}=DEFAULT_BINDINGS;old.map='KeyP';old.journal='KeyO';
 const migrated=normalizeBindings(old);assert.equal(migrated.map,'KeyP');assert.equal(migrated.journal,'KeyO');assert.ok(validBindings(migrated));
});

test('old remapped controls migrate the listening action without collisions',()=>{
 const old={...DEFAULT_BINDINGS};delete old.listen;old.interact='KeyL';
 const migrated=normalizeBindings(old);assert.equal(migrated.interact,'KeyL');assert.notEqual(migrated.listen,'KeyL');assert.ok(validBindings(migrated));
});

test('two medical bindings migrate without replacing an existing digit remap',()=>{
 const old={...DEFAULT_BINDINGS};delete old.aidCalm;delete old.aidStamina;old.map='Digit1';old.journal='Digit2';
 const migrated=normalizeBindings(old);assert.equal(migrated.map,'Digit1');assert.equal(migrated.journal,'Digit2');assert.ok(validBindings(migrated));
 assert.notEqual(migrated.aidCalm,'Digit1');assert.notEqual(migrated.aidStamina,'Digit2');
});
