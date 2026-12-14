import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newPlayerNotes, setPlayerNote, validPlayerNotes, NOTE_LIMIT} from '../src/player-notes.js';

test('notes are separate per area, immutable and bounded',()=>{
 const initial=newPlayerNotes();
 const first=setPlayerNote(initial,0,'синяя дверь — ванная');
 const second=setPlayerNote(first,3,'чердак');
 assert.equal(initial[0],''); assert.equal(second[0],'синяя дверь — ванная');
 assert.equal(second[3],'чердак'); assert.ok(validPlayerNotes(second));
 assert.equal(setPlayerNote(second,3,'x'.repeat(NOTE_LIMIT+5))[3].length,NOTE_LIMIT);
 assert.equal(setPlayerNote(second,-1,'x'),second);
 assert.equal(validPlayerNotes(['short']),false);
 assert.equal(validPlayerNotes([...initial.slice(0,5), 'x'.repeat(NOTE_LIMIT+1)]),false);
 assert.equal(validPlayerNotes([...initial.slice(0,5), 3]),false);
});

test('six-area notes migrate without losing text and add a seventh private note',async()=>{
 const {normalizePlayerNotes}=await import('../src/player-notes.js');
 const old=['первый','','','чердак','','старый ход'];assert.ok(validPlayerNotes(old));
 const upgraded=normalizePlayerNotes(old);assert.equal(upgraded.length,7);assert.deepEqual(upgraded.slice(0,6),old);
 assert.equal(setPlayerNote(upgraded,6,'лечебница')[6],'лечебница');assert.equal(old.length,6);
});
