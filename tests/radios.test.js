import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RADIOS,RADIO_DURATION,activateRadio,validUsedRadios} from '../src/radios.js';
import {canInvestigateNoise} from '../src/distraction.js';

test('radios are single-use same-floor distractions without interrupting pursuit',()=>{
  assert.equal(RADIOS.length,3); const used=new Set();
  const signal=activateRadio(used,RADIOS[0].id); assert.equal(signal.life,RADIO_DURATION); assert.equal(signal.kind,'radio');
  used.add(signal.id); assert.equal(activateRadio(used,signal.id),null); assert.equal(activateRadio(used,'invalid'),null);
  assert.equal(canInvestigateNoise({mode:'hunt',monsterFloor:signal.floor,noiseFloor:signal.floor,distance:3}),false);
  assert.equal(canInvestigateNoise({mode:'patrol',monsterFloor:signal.floor,noiseFloor:signal.floor,distance:3}),true);
  assert.equal(canInvestigateNoise({mode:'patrol',monsterFloor:0,noiseFloor:signal.floor,distance:3}),false);
  assert.ok(validUsedRadios([...used])); assert.ok(!validUsedRadios([signal.id,signal.id])); assert.ok(!validUsedRadios(['bad']));
});
