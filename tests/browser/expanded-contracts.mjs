// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5201','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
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
 await page.goto('http://127.0.0.1:5201/',{waitUntil:'domcontentloaded'});
 await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-settings').click();await page.locator('#setting-quality').selectOption('low');
 await page.locator('#setting-renderScale').fill('0.5');await page.locator('#setting-difficulty').selectOption('easy');
 await page.locator('#setting-scareLevel').selectOption('off');await page.locator('#btn-settings-back').click();
 await page.locator('#contracts-panel summary').click();await page.locator('#contract-choice').selectOption('noLight');
 await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 async function save(){await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();return JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));}
 async function resumeAt(s){await page.evaluate(data=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(data)),s);await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null);}
 async function newRun(id){await page.locator('#btn-quit').click();await page.locator('#contract-choice').selectOption(id);await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null);}
 let s=await save();assert.equal(s.contract.id,'noLight');assert.equal(s.player.flashlightOn,false);assert.equal(s.contract.violations,0);
 await page.locator('#btn-resume').click();await page.waitForFunction(()=>document.pointerLockElement!==null);await page.keyboard.press('KeyF');await page.locator('#contract-status').filter({hasText:'нарушено'}).waitFor();s=await save();assert.equal(s.contract.violations,1);assert.equal(s.player.flashlightOn,true);
 await resumeAt(s);await page.locator('#contract-status').filter({hasText:'нарушено'}).waitFor();s=await save();
 await newRun('noSprint');let initial=await page.evaluate(()=>window.__horrrorWalk.snapshot());await page.keyboard.down('KeyW');await page.waitForFunction(z=>window.__horrrorWalk.snapshot().z<z-.3,initial.z,{timeout:30000});await page.keyboard.up('KeyW');
 await page.locator('#contract-status').filter({hasText:'активно'}).waitFor();await page.keyboard.down('ShiftLeft');await page.keyboard.down('KeyW');await page.locator('#contract-status').filter({hasText:'нарушено'}).waitFor();await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft');s=await save();assert.equal(s.contract.violations,1);
 await newRun('noAid');s=await save();Object.assign(s.player,{floor:2,x:5,z:-4,sanity:40});s.monster.active=false;s.awakenTimer=600;
 await resumeAt(s);await page.locator('#prompt').filter({hasText:'фото'}).waitFor();await page.keyboard.press('KeyE');await page.locator('#contract-status').filter({hasText:'нарушено'}).waitFor();s=await save();assert.equal(s.contract.violations,1);
 // A legal checkpoint resets the attempt to test an interrupted ampoule and a
 // completed use independently; the latter counts, the former does not.
 s.contract.violations=0;s.player.sanity=40;s.medicalKit={collected:['aid-calm-cellar'],calm:1,stamina:0,nextUse:0};
 await resumeAt(s);await page.keyboard.press('Digit1');await page.locator('#aid-status').filter({hasText:'используй неподвижно'}).waitFor();await page.keyboard.down('KeyW');await page.locator('#toast').filter({hasText:'прервано'}).waitFor();await page.keyboard.up('KeyW');s=await save();assert.equal(s.contract.violations,0);
 await resumeAt(s);await page.keyboard.press('Digit1');await page.locator('#contract-status').filter({hasText:'нарушено'}).waitFor({timeout:90000});
 await page.locator('#aid-status').filter({hasText:'упаковка шумит'}).waitFor({state:'hidden',timeout:90000});s=await save();assert.equal(s.contract.violations,1);assert.equal(s.medicalKit.calm,0);
 s.contract.violations=0;s.player.sanity=35;s.player.flashlightOn=false;s.grounding={cooldown:0};
 await resumeAt(s);await page.keyboard.press('KeyN');await page.locator('#grounding-status').filter({hasText:'стой с выключенным фонарём'}).waitFor();
 await page.locator('#contract-status').filter({hasText:'нарушено'}).waitFor({timeout:90000});s=await save();assert.equal(s.contract.violations,1);assert.ok(s.grounding.cooldown>0);
 assert.deepEqual(errors,[]);console.log('Additional challenges: dark start, running, photo, cancelled and completed treatment passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
