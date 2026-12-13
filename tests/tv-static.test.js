import {test} from 'node:test';import assert from 'node:assert/strict';
import {updateTV} from '../src/tv-static.js';
function fixture(){
 const log={alloc:0,put:0,rect:0},context={createImageData(w,h){log.alloc++;return {data:new Uint8ClampedArray(w*h*4)};},putImageData(){log.put++;},fillRect(){log.rect++;}};
 return {log,screen:{screenCanvas:{width:4,height:2,getContext(){return context;}},screenTex:{needsUpdate:false}}};
}
test('television reuses its frame buffer and does not traverse the scene',()=>{
 const {screen,log}=fixture();updateTV([screen],false,()=>.5);updateTV([screen],false,()=>.5);
 assert.equal(log.alloc,1);assert.equal(log.put,2);assert.equal(log.rect,0);assert.equal(screen.screenTex.needsUpdate,true);
});
test('scares off keeps a steady screen without face or random flashing and resumes when enabled',()=>{
 const {screen,log}=fixture();updateTV([screen],true,()=>{throw Error('random in reduced mode');});
 updateTV([screen],true,()=>{throw Error('random in reduced mode');});assert.equal(log.rect,1);assert.equal(log.alloc,0);assert.equal(log.put,0);
 updateTV([screen],false,()=>0);assert.equal(log.alloc,1);assert.equal(log.put,1);assert.equal(log.rect,4);
 updateTV([screen],true,()=>0);assert.equal(log.rect,5);
});
