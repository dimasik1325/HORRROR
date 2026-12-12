import {test} from 'node:test';import assert from 'node:assert/strict';
import {exposureHint} from '../src/exposure.js';
import {normalizeSettings} from '../src/settings.js';
test('optional action guidance matches the actual sensory rules without promising safety',()=>{
 const base={hidden:false,running:true,moving:true,flashlightOn:true,battery:30};
 assert.match(exposureHint(base),/Бег слышен.*сквозь стены/);assert.match(exposureHint(base),/прямой видимости/);
 assert.match(exposureHint({...base,moving:false}),/обычные шаги/);
 assert.match(exposureHint({...base,flashlightOn:false}),/всё равно видит вблизи/);
 assert.match(exposureHint({...base,battery:0}),/всё равно видит вблизи/);
 assert.match(exposureHint({...base,hidden:true}),/дыханием/);
});
test('action guidance defaults off for old saves and can be enabled',()=>{
 assert.equal(normalizeSettings({}).exposureHints,false);assert.equal(normalizeSettings({exposureHints:true}).exposureHints,true);
 assert.equal(normalizeSettings({exposureHints:'true'}).exposureHints,false);
});
