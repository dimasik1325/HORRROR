// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5197','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
server.stdout.pipe(process.stdout);server.stderr.pipe(process.stderr);
let browser;
try {
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Vite startup timed out')),30000);
  server.stdout.on('data',data=>{if(String(data).replace(/\x1b\[[0-9;]*m/g,'').includes('Local:')){clearTimeout(timer);resolve();}});
  server.on('exit',code=>reject(Error(`Vite exited ${code}`)));
 });
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:800,height:600}}),errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error('::error::Browser exception: '+e.message);});
 await page.goto('http://127.0.0.1:5197/',{waitUntil:'domcontentloaded'});
 await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-settings').click();await page.locator('#setting-quality').selectOption('low');
 await page.locator('#setting-renderScale').fill('0.5');await page.locator('#setting-difficulty').selectOption('easy');
 await page.locator('#setting-scareLevel').selectOption('off');await page.locator('#btn-settings-back').click();
 await page.locator('#resource-shuffle-panel summary').click();await page.locator('#shuffle-enabled').check();
 await page.locator('#shuffle-seed').fill('0');await page.locator('#btn-play').click();
 await page.locator('#shuffle-status').filter({hasText:'Введи целый код'}).waitFor();assert.equal(await page.locator('#menu').isVisible(),true);
 await page.locator('#shuffle-seed').fill('42');await page.locator('#btn-play').click();
 await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#resource-mode:not(.hidden)').filter({hasText:'42'}).waitFor();
 const shuffled=await page.evaluate(()=>window.__horrrorWalk.resources());assert.equal(shuffled.length,9);
 async function save(){await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();return JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));}
 let s=await save();assert.equal(s.resourceSeed,42);const battery=shuffled.find(item=>item.id==='battery-basement');
 Object.assign(s.player,{floor:2,x:battery.x,z:battery.z});s.monster.active=false;s.awakenTimer=600;
 await page.evaluate(data=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(data)),s);
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#prompt').filter({hasText:'Взять батарейку'}).waitFor();await page.keyboard.press('KeyE');
 await page.locator('#battery-count').filter({hasText:'1'}).waitFor();s=await save();assert.equal(s.resourceSeed,42);assert.ok(s.collectedExtras.includes('battery-basement'));
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 const resumed=await page.evaluate(()=>window.__horrrorWalk.resources());assert.deepEqual(resumed.map(({taken,...rest})=>rest),shuffled.map(({taken,...rest})=>rest));assert.equal(resumed.find(x=>x.id==='battery-basement').taken,true);
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();await page.locator('#btn-quit').click();
 await page.locator('#shuffle-enabled').uncheck();await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 assert.equal(await page.locator('#resource-mode').isHidden(),true);const normal=await page.evaluate(()=>window.__horrrorWalk.resources());assert.notDeepEqual(normal.map(({taken,...rest})=>rest),shuffled.map(({taken,...rest})=>rest));
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();await page.locator('#btn-quit').click();
 await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#resource-mode:not(.hidden)').filter({hasText:'42'}).waitFor();
 assert.deepEqual((await page.evaluate(()=>window.__horrrorWalk.resources())).map(({taken,...rest})=>rest),shuffled.map(({taken,...rest})=>rest));
 assert.deepEqual(errors,[]);console.log('Resource shuffle: validation, deterministic pickup, slot restoration and normal mode passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
