import {test} from 'node:test';import assert from 'node:assert/strict';
import {PerformanceTrial,formatPerformanceTrial} from '../src/performance-trial.js';
test('measures actual frame intervals and reports average, percentile and slowest one percent',()=>{
 const t=new PerformanceTrial(1);t.start();t.frame(0,true,.85);let result;
 for(let i=1;i<=99;i++)result=t.frame(i*10,true,.85);
 result=t.frame(1090,true,.75);assert.ok(result);assert.equal(result.frames,100);
 assert.ok(Math.abs(result.averageFps-100000/1090)<1e-8);assert.equal(result.onePercentLow,10);
 assert.equal(result.p95Ms,10);assert.equal(result.slow60,1);assert.equal(result.slow30,1);assert.equal(result.worstMs,100);assert.deepEqual(result.scaleRange,[.75,.85]);assert.equal(t.running,false);
 assert.match(formatPerformanceTrial(result,{fpsCap:60,width:1280,height:720,adaptive:true}),/Лимит при завершении: 60 FPS/);
 assert.match(formatPerformanceTrial(result,{fpsCap:60,width:1280,height:720,adaptive:true}),/дольше 16,7 мс: 1 из 100/);
});
test('pause and hidden intervals are excluded, but genuine long frames remain measured',()=>{
 const t=new PerformanceTrial(.3);t.start();t.frame(0,true,1);t.frame(100,true,1);t.frame(200,false,1);
 t.frame(10000,true,1);assert.equal(t.elapsed,100);const r=t.frame(10200,true,1);assert.equal(r.seconds,.3);assert.equal(r.onePercentLow,5);
 t.start();t.frame(0,true,1);const freeze=t.frame(3000,true,1);assert.equal(freeze.seconds,3);assert.ok(freeze.onePercentLow<1);
 t.start();t.frame(0,true,1);t.cancel();assert.equal(t.frame(9000,true,1),null);assert.equal(t.running,false);
});
