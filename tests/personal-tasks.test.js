import {test} from 'node:test';import assert from 'node:assert/strict';
import {newPersonalTasks,validPersonalTasks,addPersonalTask,updatePersonalTask,filterPersonalTasks,TASK_LIMIT} from '../src/personal-tasks.js';
test('personal tasks support locations, tracking, editing, completion, reopening and deletion',()=>{
 let s=newPersonalTasks();const point={x:1,z:-2};let r=addPersonalTask(s,'  Вернуться\n к двери  ',2,point);s=r.state;point.x=9;assert.equal(s.items[0].title,'Вернуться к двери');assert.equal(s.items[0].point.x,1);
 s=updatePersonalTask(s,1,'track').state;assert.equal(s.tracked,1);s=updatePersonalTask(s,1,'rename',' Новый план ').state;assert.equal(s.items[0].title,'Новый план');
 s=updatePersonalTask(s,1,'toggle').state;assert.equal(s.tracked,null);assert.equal(s.items[0].done,true);assert.equal(updatePersonalTask(s,1,'track').event,'invalid');
 s=updatePersonalTask(s,1,'toggle').state;s=updatePersonalTask(s,1,'track').state;s=updatePersonalTask(s,1,'remove').state;assert.equal(s.tracked,null);assert.deepEqual(s.items,[]);assert.ok(validPersonalTasks(s));
});
test('validation rejects malformed and inconsistent task data and enforces bounds',()=>{
 let s=newPersonalTasks();for(let i=0;i<TASK_LIMIT;i++)s=addPersonalTask(s,'задача '+i,i%7).state;assert.equal(addPersonalTask(s,'лишняя',0).event,'full');
 for(const bad of [{...s,tracked:99},{...s,nextId:1},{...s,items:[s.items[0],s.items[0]]},{...s,items:[{...s.items[0],title:'\n'}]},{...s,items:[{...s.items[0],point:{x:999,z:0}}]},{...s,extra:1}])assert.equal(validPersonalTasks(bad),false);
 assert.equal(addPersonalTask(newPersonalTasks(),' ',0).event,'invalid');assert.equal(addPersonalTask(newPersonalTasks(),'a'.repeat(81),0).event,'invalid');
});
test('status, location and search filters compose',()=>{
 let s=addPersonalTask(newPersonalTasks(),'Открыть дверь',1).state;s=addPersonalTask(s,'Найти дверь',2).state;s=updatePersonalTask(s,2,'toggle').state;
 assert.deepEqual(filterPersonalTasks(s,{status:'open',floor:'1',query:'ДВЕРЬ'}).map(t=>t.id),[1]);assert.deepEqual(filterPersonalTasks(s,{status:'done'}).map(t=>t.id),[2]);assert.deepEqual(filterPersonalTasks(s,{floor:'0'}),[]);
});
