import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AdaptiveScale} from '../src/adaptive-scale.js';
test('adaptive scale uses hysteresis and respects minimum and user maximum',()=>{
 const a=new AdaptiveScale(); a.configure(.85,true,0);
 a.sample(40);a.sample(40);assert.equal(a.scale,.85);a.sample(40);assert.equal(a.scale,.8);
 for(let n=0;n<7;n++)a.sample(60); assert.equal(a.scale,.8);a.sample(60);assert.equal(a.scale,.85);
 for(let n=0;n<80;n++)a.sample(10);assert.equal(a.scale,.5);
 for(let n=0;n<100;n++)a.sample(60);assert.equal(a.scale,.85);
 a.configure(.65,false,0); for(let n=0;n<10;n++)a.sample(10); assert.equal(a.scale,.65);
});
test('30 FPS cap does not cause continuous resolution reduction and new settings reset sampling',()=>{
 const a=new AdaptiveScale();a.configure(1,true,30);for(let n=0;n<20;n++)a.sample(30);assert.equal(a.scale,1);
 a.sample(10);a.sample(10);a.clearSamples();a.sample(10);assert.equal(a.scale,1);
 a.configure(.7,true,60);assert.equal(a.scale,.7);
});
