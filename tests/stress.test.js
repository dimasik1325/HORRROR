import {test} from 'node:test';import assert from 'node:assert/strict';
import {staminaRecoveryRate,stressMessage} from '../src/stress.js';
test('stress smoothly affects recovery only when enabled and displays an explanation',()=>{
 assert.equal(staminaRecoveryRate(100),14); assert.equal(staminaRecoveryRate(65),14);
 assert.ok(staminaRecoveryRate(45)<14); assert.ok(staminaRecoveryRate(30)<staminaRecoveryRate(45));
 assert.equal(staminaRecoveryRate(0),staminaRecoveryRate(30));
 assert.equal(staminaRecoveryRate(0,false),14); assert.equal(stressMessage(0,false),'');
 assert.match(stressMessage(20),/35%/);assert.equal(stressMessage(80),'');
});
