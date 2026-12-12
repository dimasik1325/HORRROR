import {test} from 'node:test';import assert from 'node:assert/strict';
import {validGoal,trackedGoalLabel} from '../src/goal-tracker.js';
test('tracked goals are validated and distinguish personal marks from optional goals',()=>{
 assert.equal(validGoal('secret'),true);assert.equal(validGoal('invalid'),false);
 assert.equal(trackedGoalLabel('main',null,null),null);
 assert.equal(trackedGoalLabel('pump',{label:'Запустить насос'},null),'Запустить насос');
 assert.match(trackedGoalLabel('personal',null,null),/нет личной отметки/);
 assert.match(trackedGoalLabel('personal',null,{x:0,z:0}),/Личная отметка/);
});
