import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FramePacer } from '../src/frame-pacer.js';

function count(refresh, cap, seconds = 10) {
  const pacer = new FramePacer(); let rendered = 0;
  for (let i=0; i<refresh*seconds; i++) {
    // A repeating jitter pattern, as occurs with real requestAnimationFrame.
    const jitter = [0,-.35,.25,-.15,.15][i%5];
    if (pacer.shouldRender(i*1000/refresh+jitter,cap)) rendered++;
  }
  return rendered / seconds;
}
test('60 FPS cap does not halve on a 60 Hz display', () => assert.ok(count(60,60) >= 59));
test('caps 144 Hz rendering to approximately 60 and 30 FPS', () => {
  assert.ok(Math.abs(count(144,60)-60)<1);
  assert.ok(Math.abs(count(144,30)-30)<1);
});
test('uncapped mode renders every frame and cap changes reset deadline', () => {
  const p=new FramePacer(); assert.equal(p.shouldRender(0,30),true);
  assert.equal(p.shouldRender(5,30),false); assert.equal(p.shouldRender(6,0),true);
  assert.equal(p.shouldRender(7,60),true);
});

test('background pacing can limit paused rendering and immediately restore active rendering',()=>{
 const bg=new FramePacer();let paused=0;
 for(let t=0;t<1000;t+=1000/60)if(bg.shouldRender(t,10))paused++;
 assert.ok(paused>=9&&paused<=11,`background frames: ${paused}`);
 assert.equal(bg.shouldRender(1001,0),true);assert.equal(bg.shouldRender(1017,0),true);
});
