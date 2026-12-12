import {test} from 'node:test';import assert from 'node:assert/strict';
import {newBarricades,validBarricades,collectBoard,toggleBarricade,breakBarricade,MAX_BOARDS} from '../src/barricades.js';
test('boards are limited and barricades consume or return a board',()=>{
 let s=newBarricades();for(const id of ['board-basement','board-attic'])s=collectBoard(s,id).state;
 assert.equal(s.boards,MAX_BOARDS);assert.equal(collectBoard(s,'board-yard').event,'full');
 assert.equal(toggleBarricade(s,0,{open:false}).event,'locked');
 assert.equal(toggleBarricade(s,3,{open:true}).event,'open');
 assert.equal(toggleBarricade(s,3,{open:false,monsterNear:true}).event,'danger');
 s=toggleBarricade(s,3,{open:false,monsterNear:false}).state;assert.equal(s.boards,1);assert.ok(validBarricades(s));
 s=toggleBarricade(s,3,{open:false,monsterNear:false}).state;assert.equal(s.boards,2);assert.deepEqual(s.doors,[]);
 s=toggleBarricade(s,3,{open:false,monsterNear:false}).state;s=breakBarricade(s,3);assert.equal(s.boards,1);assert.ok(validBarricades(s));
 assert.equal(validBarricades({...s,doors:[3,3]}),false);assert.equal(validBarricades({...s,boards:3}),false);
});
