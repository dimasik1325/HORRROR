import {test} from 'node:test';import assert from 'node:assert/strict';
import {endingFrame,ENDING_DURATION} from '../src/ending-scene.js';
import {normalizeSettings} from '../src/settings.js';
test('each ending has a bounded deterministic view, captions and automatic completion',()=>{
 for(const ending of ['front','garage','secret','rescue','quarantine']){
  const first=endingFrame(ending,0),middle=endingFrame(ending,3),last=endingFrame(ending,99);
  assert.equal(first.type,ending);assert.equal(first.done,false);assert.equal(last.done,true);
  assert.equal(first.camera.length,3);assert.equal(first.target.length,3);assert.ok(first.caption);assert.notEqual(first.caption,last.caption);
  assert.deepEqual(endingFrame(ending,-100),first);assert.ok([...middle.camera,...middle.target].every(Number.isFinite));
 }
 assert.equal(endingFrame('invalid',0).type,'front');assert.equal(endingFrame('front',ENDING_DURATION).done,true);
});
test('garage vehicle moves; door openings stay in their own ending',()=>{
 const start=endingFrame('garage',0),end=endingFrame('garage',ENDING_DURATION);
 assert.notDeepEqual(start.car,end.car);assert.equal(start.door,0);
 assert.ok(Math.abs(endingFrame('front',0).door)<1e-12);assert.notEqual(endingFrame('front',3).door,0);
 assert.notEqual(endingFrame('secret',3).door,0);
});
test('ending scenes can be disabled and old preferences remain compatible',()=>{
 assert.equal(normalizeSettings({}).endingScenes,true);assert.equal(normalizeSettings({endingScenes:false}).endingScenes,false);
 assert.equal(normalizeSettings({endingScenes:'false'}).endingScenes,true);
});
