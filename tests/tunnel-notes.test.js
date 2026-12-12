import {test} from 'node:test';import assert from 'node:assert/strict';
import {TUNNEL_NOTES,validTunnelNotes,collectTunnelNote} from '../src/tunnel-notes.js';
test('tunnel notes are unique, persistent, and cannot be fabricated',()=>{
 let notes=[];for(const n of TUNNEL_NOTES)notes=collectTunnelNote(notes,n.id);
 assert.equal(notes.length,3);assert.ok(validTunnelNotes(notes));assert.equal(collectTunnelNote(notes,'bad'),notes);
 assert.equal(validTunnelNotes([notes[0],notes[0]]),false);assert.equal(validTunnelNotes(['bad']),false);
});
