// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5195','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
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
 await page.goto('http://127.0.0.1:5195/',{waitUntil:'domcontentloaded'});
 await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-settings').click();await page.locator('#setting-quality').selectOption('low');
 await page.locator('#setting-renderScale').fill('0.5');await page.locator('#setting-difficulty').selectOption('easy');
 await page.locator('#setting-scareLevel').selectOption('off');await page.locator('#btn-settings-back').click();
 await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 async function save(){
  await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
  await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();
  return JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
 }
 async function resumeAt(snapshot,floor,x,z){
  Object.assign(snapshot.player,{floor,x,z,yaw:0,pitch:0});
  await page.evaluate(s=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(s)),snapshot);
  await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();
  await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 }
 async function act(label){await page.locator('#prompt').filter({hasText:label}).waitFor({timeout:20000});await page.keyboard.press('KeyE');}
 let s=await save();
 s.inventory=['fuse'];s.powerOn=true;s.pump={valve:true,drained:true};s.attic={clue:true,discs:[1,2,3],solved:true};s.secret={clue:true,open:true};
 s.monster.active=false;s.awakenTimer=600;s.stats.seconds=0;
 await resumeAt(s,4,-6,0);await page.locator('#watch-status:not(.hidden)').filter({hasText:'крадись'}).waitFor();
 // Even while the sweep crosses the player, crouching motion does not ring.
 await page.keyboard.press('KeyC');await page.keyboard.down('KeyW');
 await page.waitForFunction(()=>window.__horrrorWalk.snapshot().z<-.35,null,{timeout:30000});await page.keyboard.up('KeyW');
 assert.equal(await page.locator('#watch-status').filter({hasText:'сигнал шумит'}).isVisible(),false);
 s=await save();s.player.crouch=false;s.stats.seconds=0;
 await resumeAt(s,4,-6,0);
 // Synchronize with the actual, read-only game clock, not wall time; the
 // sweep points along +Z in the first part of each 12-second cycle.
 await page.waitForFunction(()=>{const p=window.__horrrorWalk.snapshot();return p.seconds%12<.2;},null,{timeout:90000});
 await page.keyboard.down('KeyW');await page.locator('#watch-status').filter({hasText:'сигнал шумит'}).waitFor({timeout:30000});await page.keyboard.up('KeyW');
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.locator('#save-status').filter({hasText:'сигнал датчика'}).waitFor();
 await page.locator('#btn-resume').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#watch-status').filter({hasText:'сигнал шумит'}).waitFor({state:'hidden',timeout:90000});s=await save();
 assert.ok(s.watchlights.nextAlarm>s.stats.seconds);assert.equal(s.watchlights.disabled.length,0);
 await resumeAt(s,4,-6,-2);await act('Отключить датчик: Двор');s=await save();assert.deepEqual(s.watchlights.disabled,['watch-yard']);
 await resumeAt(s,5,5,-11);await act('Отключить датчик: Старый ход');s=await save();assert.equal(s.watchlights.disabled.length,2);
 await resumeAt(s,6,4,-6);await act('Отключить датчик: Лечебница');s=await save();
 assert.deepEqual(s.watchlights.disabled,['watch-yard','watch-tunnel','watch-clinic']);assert.ok(s.chronicle.some(e=>e.id==='watchlights'));
 assert.deepEqual(errors,[]);console.log('Motion detectors: crouch, alarm, save guard, cooldown and disabling passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
