import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newRunStats,validRunStats,visitFloor,formatDuration,formatRunStats} from '../src/run-stats.js';
test('run statistics validate, track unique floors and display elapsed play time',()=>{
 const s=newRunStats(); visitFloor(s,2); visitFloor(s,2); s.seconds=3661.9;s.distance=42.4;s.hides=3;
 assert.deepEqual(s.visited,[0,2]); assert.ok(validRunStats(s));
 assert.equal(formatDuration(s.seconds),'1:01:01'); assert.match(formatRunStats(s),/42 м/);
 for(const change of [{visited:[2]},{visited:[0,0]},{visited:[0,6]},{seconds:-1},{distance:Infinity},{hides:.5},{throws:-1}]) assert.equal(validRunStats({...s,...change}),false);
});
