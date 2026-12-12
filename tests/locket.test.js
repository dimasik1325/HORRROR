import {test} from 'node:test';import assert from 'node:assert/strict';
import {LOCKET_PIECES,newLocket,validLocket,collectLocketPiece,assembleLocket,locketSanityDrain} from '../src/locket.js';
test('family keepsake can be found in either order, then restored once',()=>{
 let s=newLocket();assert.ok(validLocket(s));assert.equal(assembleLocket(s).event,'missing');
 s=collectLocketPiece(s,LOCKET_PIECES[1].id);s=collectLocketPiece(s,LOCKET_PIECES[1].id);assert.equal(s.pieces.length,1);
 assert.equal(assembleLocket(s).event,'missing');s=collectLocketPiece(s,LOCKET_PIECES[0].id);
 const result=assembleLocket(s);assert.equal(result.event,'restored');assert.equal(assembleLocket(result.state).event,'assembled');assert.ok(validLocket(result.state));
 assert.equal(validLocket({pieces:[s.pieces[0]],assembled:true}),false);
 assert.equal(validLocket({pieces:[s.pieces[0],s.pieces[0]],assembled:false}),false);
 assert.equal(validLocket({pieces:['unknown'],assembled:false}),false);
});
test('restored keepsake reduces sanity loss by 25%, not recovery or visibility',()=>{
 assert.equal(locketSanityDrain(10,newLocket()),10);assert.equal(locketSanityDrain(10,{assembled:true}),7.5);
 assert.equal(locketSanityDrain(-1,{assembled:true}),0);assert.equal(locketSanityDrain(NaN,{assembled:true}),0);
});
