import {test} from 'node:test';import assert from 'node:assert/strict';
import {QUEST_CATALOG,buildQuestBoard} from '../src/quest-board.js';import {validGoal} from '../src/goal-tracker.js';
const resolve=id=>id==='pump'?{complete:true,label:'Подвал осушен.'}:id==='secret'?null:{label:'Сначала найди путь.'};
test('board contains distinct, supported map goals, prioritizes selected and does not mutate state',()=>{
 assert.equal(new Set(QUEST_CATALOG.map(c=>c.id)).size,QUEST_CATALOG.length);assert.ok(QUEST_CATALOG.every(c=>validGoal(c.id)));
 const cards=buildQuestBoard({selected:'signal',resolve});assert.equal(cards[0].id,'signal');assert.ok(cards.find(c=>c.id==='pump').done);
 assert.equal(cards.find(c=>c.id==='secret').available,false);assert.equal(cards.length,QUEST_CATALOG.length);
});
test('search, category, completion and invalid filters work together',()=>{
 const completed=buildQuestBoard({resolve,state:'done'});assert.deepEqual(completed.map(c=>c.id),['pump']);
 assert.equal(buildQuestBoard({resolve,group:'story',query:'пациентки'})[0].id,'medicalCase');
 assert.equal(buildQuestBoard({resolve,query:'несуществующее'}).length,0);
 assert.equal(buildQuestBoard({resolve,group:'invalid',state:'invalid'}).length,QUEST_CATALOG.length);
 assert.ok(buildQuestBoard({resolve,state:'open'}).every(c=>!c.done));
});
