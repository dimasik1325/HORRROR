import {test} from 'node:test';import assert from 'node:assert/strict';
import {checkpointOverview} from '../src/checkpoint-overview.js';
const names={0:'Первый этаж',2:'Подвал'},snapshot={player:{floor:2},pages:[true,false,true],stats:{seconds:65}};
const validate=raw=>{try{return JSON.parse(raw);}catch{return null;}};
test('overview distinguishes absent, corrupt and valid snapshots without mutation',()=>{
 assert.equal(checkpointOverview(null,validate,names),'Нет сохранения');assert.equal(checkpointOverview('broken',validate,names),'Повреждено или несовместимо');
 const raw=JSON.stringify(snapshot),text=checkpointOverview(raw,validate,names);
 assert.match(text,/Подвал · страниц 2 · игра 0:01:05 · дата неизвестна/);assert.equal(JSON.stringify(snapshot),raw);
});
test('overview handles legacy missing playtime and dates',()=>{
 const raw=JSON.stringify({player:{floor:0},pages:[]});assert.match(checkpointOverview(raw,validate,names),/время игры неизвестно · дата неизвестна/);
});
