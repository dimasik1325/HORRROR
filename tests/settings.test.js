import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_SETTINGS,normalizeSettings} from '../src/settings.js';
test('valid settings and old installations retain supported preferences',()=>{
 const s=normalizeSettings({...DEFAULT_SETTINGS,quality:'high',renderScale:1.1,music:0,bob:false});
 assert.equal(s.quality,'high');assert.equal(s.renderScale,1.1);assert.equal(s.music,0);assert.equal(s.bob,false);
 assert.equal(normalizeSettings({quality:'high'}).quality,'medium');
 assert.deepEqual(normalizeSettings(null),DEFAULT_SETTINGS);
});
test('corrupt settings are repaired before reaching renderer or audio',()=>{
 const s=normalizeSettings({renderScale:Infinity,fov:1000,volume:-3,brightness:'bright',music:NaN,quality:'bogus',difficulty:'impossible',bob:'false',fpsCap:45,unknown:'ignored'});
 assert.equal(s.renderScale,DEFAULT_SETTINGS.renderScale);assert.equal(s.fov,95);assert.equal(s.volume,0);
 assert.equal(s.brightness,DEFAULT_SETTINGS.brightness);assert.equal(s.music,DEFAULT_SETTINGS.music);
 assert.equal(s.quality,'medium');assert.equal(s.difficulty,'normal');assert.equal(s.bob,true);assert.equal(s.fpsCap,0);assert.equal('unknown' in s,false);
});

test('antialias preference is boolean and backward compatible',()=>{
 assert.equal(normalizeSettings({}).antialias,true);
 assert.equal(normalizeSettings({antialias:false}).antialias,false);
 assert.equal(normalizeSettings({antialias:'false'}).antialias,true);
});

test('timed autosaves are opt-in, use validated intervals, and preserve legacy settings',()=>{
 assert.equal(normalizeSettings({}).autosaveInterval,0);
 for(const value of [0,180,300,600]) assert.equal(normalizeSettings({autosaveInterval:value}).autosaveInterval,value);
 for(const value of [-1,1,NaN,'180',null]) assert.equal(normalizeSettings({autosaveInterval:value}).autosaveInterval,0);
});

test('gameplay text scale has safe presets and migrates old settings',()=>{
 assert.equal(normalizeSettings({}).hudTextScale,1);
 for(const size of [1,1.25,1.5])assert.equal(normalizeSettings({hudTextScale:size}).hudTextScale,size);
 for(const bad of [-2,100,NaN,'1.5',null])assert.equal(normalizeSettings({hudTextScale:bad}).hudTextScale,1);
});

test('guardian traces can be disabled and legacy settings default safely',()=>{
 assert.equal(normalizeSettings({}).guardianTracks,true);assert.equal(normalizeSettings({guardianTracks:false}).guardianTracks,false);
 assert.equal(normalizeSettings({guardianTracks:'false'}).guardianTracks,true);
});

test('rain particles can be disabled without changing weather rules',()=>{
 assert.equal(normalizeSettings({}).rainVisual,true);assert.equal(normalizeSettings({rainVisual:false}).rainVisual,false);
 assert.equal(normalizeSettings({rainVisual:'no'}).rainVisual,true);
});
