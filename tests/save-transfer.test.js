import {test} from 'node:test';
import assert from 'node:assert/strict';
import {encodeTransfer,decodeTransfer,TRANSFER_MAX_BYTES} from '../src/save-transfer.js';
import {parseCheckpoint} from '../src/save.js';
const sample={version:1,player:{x:0,z:6,floor:0,yaw:0,pitch:0,stamina:100,sanity:100,battery:100,flashlightOn:true,crouch:false},monster:{x:8,z:6,floor:0,active:false,enraged:false},inventory:[],powerOn:false,doors:[false],pages:[false],scared:[],awakenTimer:20,upperTimer:-1};
const validate=raw=>parseCheckpoint(raw,1,1);
test('portable save export and import round trip through checkpoint validation',()=>{
 const text=encodeTransfer(sample,validate); assert.deepEqual(JSON.parse(decodeTransfer(text,validate)),sample);
 assert.equal(decodeTransfer('{',validate),null);
 assert.equal(decodeTransfer(JSON.stringify({kind:'HORRROR-checkpoint',format:2,checkpoint:sample}),validate),null);
 assert.equal(decodeTransfer(JSON.stringify({kind:'HORRROR-checkpoint',format:1,checkpoint:{...sample,version:99}}),validate),null);
 assert.equal(decodeTransfer('x'.repeat(TRANSFER_MAX_BYTES+1),validate),null);
 assert.throws(()=>encodeTransfer({...sample,version:2},validate));
});

test('transfer byte limit is enforced for multibyte text on import and export',()=>{
 const validateAnything=()=>true;
 const text=JSON.stringify({kind:'HORRROR-checkpoint',format:1,checkpoint:{note:'я'.repeat(TRANSFER_MAX_BYTES/2)}});
 assert.ok(text.length<TRANSFER_MAX_BYTES);assert.ok(new TextEncoder().encode(text).byteLength>TRANSFER_MAX_BYTES);
 assert.equal(decodeTransfer(text,validateAnything),null);
 assert.throws(()=>encodeTransfer({note:'я'.repeat(TRANSFER_MAX_BYTES/2)},validateAnything),/limit/);
});
