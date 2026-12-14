import {test} from 'node:test';import assert from 'node:assert/strict';
import {inFlood,stepFloodNoise,SPLASH_WALK_DELAY,SPLASH_RUN_DELAY} from '../src/flood-noise.js';
const context={floor:2,position:{x:-2,z:-8},pump:{drained:false},moving:true,running:false,crouch:false,hidden:false,dt:1};
test('only audible movement in visible flooded water generates bounded noise',()=>{
 assert.ok(inFlood(2,context.position,context.pump));assert.equal(stepFloodNoise(0,context).splash,false);
 assert.equal(stepFloodNoise(1,{...context,dt:SPLASH_WALK_DELAY-1}).splash,true);
 assert.equal(stepFloodNoise(0,{...context,running:true,dt:SPLASH_RUN_DELAY}).splash,true);
 for(const change of [{floor:0},{position:{x:2,z:-8}},{position:{x:-2,z:0}},{pump:{drained:true}},{moving:false},{crouch:true},{hidden:true}])assert.deepEqual(stepFloodNoise(1,{...context,...change}),{elapsed:0,splash:false});
});
