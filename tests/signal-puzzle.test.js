import {test} from 'node:test';import assert from 'node:assert/strict';
import {SIGNAL_CLUES,SIGNAL_ANSWER,newSignalPuzzle,validSignalPuzzle,collectSignalClue,tuneSignalRelay,checkSignalPuzzle,signalStaminaRecovery} from '../src/signal-puzzle.js';
test('signal fragments may be collected in any order; receiver needs all three',()=>{
 let s=newSignalPuzzle();assert.ok(validSignalPuzzle(s));assert.equal(checkSignalPuzzle(s).event,'clues');
 s=collectSignalClue(s,SIGNAL_CLUES[2].id);s=collectSignalClue(s,SIGNAL_CLUES[2].id);assert.equal(s.clues.length,1);
 s=collectSignalClue(s,SIGNAL_CLUES[0].id);s=collectSignalClue(s,SIGNAL_CLUES[1].id);
 assert.equal(checkSignalPuzzle(s).event,'wrong');assert.deepEqual(s.relays,[0,0,0]);
 s=tuneSignalRelay(s,0);s=tuneSignalRelay(s,0);s=tuneSignalRelay(s,2);
 assert.deepEqual(s.relays,SIGNAL_ANSWER);let result=checkSignalPuzzle(s);assert.equal(result.event,'restored');s=result.state;
 assert.ok(validSignalPuzzle(s));assert.equal(checkSignalPuzzle(s).event,'solved');assert.equal(tuneSignalRelay(s,0),s);
 assert.equal(signalStaminaRecovery(20,s),23);assert.equal(signalStaminaRecovery(20,newSignalPuzzle()),20);
});
test('invalid states and impossible solved snapshots are rejected',()=>{
 const s=newSignalPuzzle();
 for(const invalid of [{...s,clues:['bogus']},{...s,clues:[SIGNAL_CLUES[0].id,SIGNAL_CLUES[0].id]},{...s,relays:[0,4,0]},{...s,relays:[0,0]},{...s,solved:true}])assert.equal(validSignalPuzzle(invalid),false);
 assert.equal(tuneSignalRelay(s,-1),s);assert.equal(tuneSignalRelay(s,3),s);assert.equal(collectSignalClue(s,'bogus'),s);
});
