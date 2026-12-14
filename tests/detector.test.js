import {test} from 'node:test';import assert from 'node:assert/strict';
import {DETECTOR_PARTS,newDetector,validDetector,collectDetectorPart,assembleDetector,activateDetector,tickDetector,detectorReading} from '../src/detector.js';
test('detector requires both components and workshop reward',()=>{
 let s=newDetector();assert.ok(validDetector(s));assert.equal(assembleDetector(s,true).event,'missing');
 for(const p of DETECTOR_PARTS)s=collectDetectorPart(s,p.id);
 assert.equal(assembleDetector(s,false).event,'workshop');s=assembleDetector(s,true).state;assert.ok(validDetector(s));
 assert.equal(validDetector({...s,parts:[]}),false);assert.equal(validDetector({...s,cooldown:0,remaining:1}),false);
});
test('detector consumes charge once, cools in game time and does not claim absence on other floors',()=>{
 let s={...newDetector(),parts:DETECTOR_PARTS.map(p=>p.id),built:true};
 assert.equal(activateDetector(s,{battery:7,hidden:false}).event,'battery');
 assert.equal(activateDetector(s,{battery:100,hidden:true}).event,'hidden');
 let result=activateDetector(s,{battery:25,hidden:false});assert.equal(result.battery,17);s=result.state;
 assert.equal(activateDetector(s,{battery:17,hidden:false}).event,'cooldown');s=tickDetector(s,6);
 assert.equal(s.remaining,0);assert.equal(s.cooldown,14);assert.ok(validDetector(s));
 assert.equal(tickDetector(s,50).cooldown,0);
 assert.match(detectorReading({active:true,sameFloor:true,distance:3}),/ближе 5/);
 assert.match(detectorReading({active:true,sameFloor:true,distance:7}),/5–10/);
 assert.match(detectorReading({active:true,sameFloor:false,distance:2}),/не гарантия/);
});


test('completed field study shortens only subsequent detector cooldowns',()=>{
 let s=newDetector();for(const p of DETECTOR_PARTS)s=collectDetectorPart(s,p.id);s=assembleDetector(s,true).state;
 const base=activateDetector(s,{battery:100,hidden:false}),trained=activateDetector(s,{battery:100,hidden:false,studied:true});
 assert.equal(base.state.cooldown,20);assert.equal(trained.state.cooldown,15);assert.equal(trained.state.remaining,6);assert.equal(trained.battery,92);assert.ok(validDetector(trained.state));
 assert.equal(activateDetector(trained.state,{battery:92,hidden:false,studied:true}).event,'cooldown');
});
