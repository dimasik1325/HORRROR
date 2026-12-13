import {test} from 'node:test';import assert from 'node:assert/strict';
import {MAX_CHALK_MARKS,newChalkMarks,validChalkMarks,toggleChalkMark} from '../src/chalk.js';
const at=(x,z,floor=0,yaw=0)=>({x,z,floor,yaw});
test('directional marks can be placed, retrieved nearby and isolated per floor',()=>{
 let marks=newChalkMarks(),r=toggleChalkMark(marks,at(0,0,0,Math.PI*2));
 assert.equal(r.event,'placed');assert.equal(marks.length,0);marks=r.marks;
 assert.ok(Math.abs(marks[0].yaw)<1e-10);assert.ok(validChalkMarks(marks));
 r=toggleChalkMark(marks,at(0,0,1));assert.equal(r.event,'placed');marks=r.marks;
 r=toggleChalkMark(marks,at(.5,0,0));assert.equal(r.event,'removed');assert.equal(r.marks.length,1);assert.equal(r.marks[0].floor,1);
 assert.equal(toggleChalkMark(r.marks,{...at(3,3),hidden:true}).event,'hidden');
});
test('capacity, malformed marks and bad positions are rejected',()=>{
 let marks=[];for(let i=0;i<MAX_CHALK_MARKS;i++){const r=toggleChalkMark(marks,at(-9+i*1.5,0));assert.equal(r.event,'placed');marks=r.marks;}
 assert.equal(toggleChalkMark(marks,at(0,4)).event,'full');
 assert.equal(toggleChalkMark(marks,at(-9,0)).event,'removed');
 assert.equal(toggleChalkMark(marks,at(99,0)).event,'invalid');
 assert.equal(validChalkMarks([...marks,marks[0]]),false);
 assert.equal(validChalkMarks([{...marks[0],yaw:Infinity}]),false);
 assert.equal(validChalkMarks([{...marks[0],floor:6}]),false);
});
