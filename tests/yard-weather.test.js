import {test} from 'node:test';import assert from 'node:assert/strict';import * as THREE from 'three';
import {weatherAt,openYard,yardHearingRange,createYardRain,RAIN_PARTICLES} from '../src/yard-weather.js';
test('weather cycles deterministically in active time, including checkpoint reload boundaries',()=>{
 assert.equal(weatherAt(0),'clear');assert.equal(weatherAt(69.99),'clear');assert.equal(weatherAt(70),'rain');assert.equal(weatherAt(119.99),'rain');assert.equal(weatherAt(120),'clear');
 assert.equal(weatherAt(-1),'clear');assert.equal(weatherAt(NaN),'clear');assert.equal(weatherAt(190),'rain');
});
test('rain reduces running hearing only while both parties are outside on the yard layer',()=>{
 const p={x:-4,z:1},m={x:-3,z:1},context={seconds:80,playerFloor:4,monsterFloor:4,player:p,monster:m};
 assert.equal(yardHearingRange(10,context),8);assert.equal(yardHearingRange(10,{...context,seconds:40}),10);
 assert.equal(yardHearingRange(10,{...context,monsterFloor:2}),10);assert.equal(yardHearingRange(10,{...context,player:{x:4,z:-10}}),10);
 assert.equal(yardHearingRange(10,{...context,monster:{x:4,z:-10}}),10);assert.equal(openYard(0,p),false);
});
test('rain is bounded to a single reusable non-shadow geometry and can be hidden',()=>{
 const group=new THREE.Group(),rain=createYardRain(group,10000);assert.equal(group.children.length,1);
 assert.equal(rain.points.geometry.attributes.position.count,RAIN_PARTICLES);rain.update(80,true);assert.equal(rain.points.visible,true);
 assert.ok([...rain.points.geometry.attributes.position.array].every(Number.isFinite));rain.update(90,false);assert.equal(rain.points.visible,false);
 rain.dispose();assert.equal(group.children.length,0);
});
