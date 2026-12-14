// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5196','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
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
 await page.goto('http://127.0.0.1:5196/',{waitUntil:'domcontentloaded'});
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
 s.inventory=['fuse'];s.powerOn=true;s.pump={valve:true,drained:true};s.attic={clue:true,discs:[1,2,3],solved:true};s.secret={clue:true,open:true};s.monster.active=false;s.awakenTimer=600;
 s.player.sanity=40;s.player.flashlightOn=true;s.player.battery=100;
 await resumeAt(s,2,-3,-11);await act('Взять: Успокаивающая ампула');
 await page.locator('#aid-status:not(.hidden)').filter({hasText:'1 спокойствие'}).waitFor();
 await page.keyboard.press('Digit1');await page.locator('#aid-status').filter({hasText:'используй неподвижно'}).waitFor();
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.locator('#save-status').filter({hasText:'применение ампулы'}).waitFor();
 await page.locator('#btn-resume').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.keyboard.down('KeyW');await page.locator('#toast').filter({hasText:'прервано'}).waitFor();await page.keyboard.up('KeyW');s=await save();
 assert.equal(s.medicalKit.calm,1);assert.equal(s.medicalKit.nextUse,0);
 await resumeAt(s,2,-3,-11);await page.keyboard.press('Digit1');
 await page.locator('#aid-status').filter({hasText:'упаковка шумит'}).waitFor({timeout:60000});
 await page.keyboard.press('Digit2');await page.locator('#toast').filter({hasText:'отдохни'}).waitFor();
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.locator('#save-status').filter({hasText:'дождись тишины'}).waitFor();
 await page.locator('#btn-resume').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#aid-status').filter({hasText:'упаковка шумит'}).waitFor({state:'hidden',timeout:90000});s=await save();
 assert.equal(s.medicalKit.calm,0);assert.ok(s.medicalKit.nextUse>s.stats.seconds);assert.ok(s.player.sanity>40);
 await resumeAt(s,3,-2,-6);await act('Взять: Стимулирующая ампула');s=await save();assert.equal(s.medicalKit.stamina,1);
 // Advance only the valid checkpoint's active-game clock to the existing
 // cooldown boundary, then exercise the real second treatment and persistence.
 s.stats.seconds=s.medicalKit.nextUse;s.player.stamina=10;
 await resumeAt(s,3,-2,-6);await page.keyboard.press('Digit2');
 await page.locator('#aid-status').filter({hasText:'упаковка шумит'}).waitFor({timeout:60000});
 await page.locator('#aid-status').filter({hasText:'упаковка шумит'}).waitFor({state:'hidden',timeout:90000});s=await save();
 assert.equal(s.medicalKit.stamina,0);assert.ok(s.player.stamina>10);
 await resumeAt(s,5,-3,-7);await act('Взять: Успокаивающая ампула');s=await save();assert.equal(s.medicalKit.calm,1);
 await resumeAt(s,6,9,-8);await act('Взять: Стимулирующая ампула');s=await save();
 assert.equal(s.medicalKit.stamina,1);assert.equal(s.medicalKit.collected.length,4);
 assert.deepEqual(errors,[]);console.log('Medical kit: collection, interruption, treatment, cooldown and saves passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
