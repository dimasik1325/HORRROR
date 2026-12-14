// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5192','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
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
 await page.goto('http://127.0.0.1:5192/',{waitUntil:'domcontentloaded'});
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
 // Establish unlocked passage prerequisites, not respirator progress.
 s.inventory=['fuse'];s.powerOn=true;s.pump={valve:true,drained:true};
 s.attic={clue:true,discs:[1,2,3],solved:true};s.secret={clue:true,open:true};
 s.monster.active=false;s.awakenTimer=600;
 await resumeAt(s,3,8,-7);await act('Взять: Корпус респиратора');s=await save();
 assert.deepEqual(s.gasMask.parts,['mask-shell']);
 await resumeAt(s,5,-8,-3);await act('Взять: Фильтр респиратора');s=await save();
 assert.deepEqual(s.gasMask.parts,['mask-shell','mask-filter']);
 await resumeAt(s,6,-8,-1);await act('Взять: Запасной фильтр');s=await save();
 assert.equal(s.gasMask.spareAvailable,true);
 await resumeAt(s,6,-4,-9);await act('Осмотреть стол респиратора');
 await page.locator('#mask-status:not(.hidden)').filter({hasText:'снят'}).waitFor();
 await page.keyboard.press('KeyY');await page.locator('#mask-status').filter({hasText:'надет'}).waitFor();s=await save();
 assert.equal(s.gasMask.built,true);assert.equal(s.gasMask.active,true);assert.equal(s.gasMask.charge,45);
 s.player.sanity=60;s.player.flashlightOn=true;s.player.battery=100;
 await resumeAt(s,6,6,3);await page.locator('#clinic-gas-status').filter({hasText:'респиратор защищает'}).waitFor();
 await page.waitForFunction(()=>{const m=document.querySelector('#mask-status').textContent.match(/фильтр (\d+) с/);return m&&Number(m[1])<=40;},null,{timeout:90000});
 assert.equal(await page.locator('#clinic-cough-status').isVisible(),false);
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.locator('#save-status').filter({hasText:'отойди от утечки'}).waitFor();
 await page.locator('#btn-resume').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await act('Перекрыть вентиль приёмной');await page.locator('#clinic-gas-status').waitFor({state:'hidden'});s=await save();
 assert.ok(s.gasMask.charge<45);assert.equal(s.gasMask.active,true);
 assert.ok(s.player.sanity>=60,`protected gas unexpectedly drained sanity: ${s.player.sanity}`);
 // A nearly exhausted valid saved filter exercises the transition during gas.
 s.gasMask.charge=.1;
 await resumeAt(s,6,-6,-4);await page.locator('#toast').filter({hasText:'Фильтр респиратора исчерпан'}).waitFor({timeout:30000});
 await page.locator('#mask-status').filter({hasText:'снят'}).waitFor();
 await page.locator('#clinic-cough-status:not(.hidden)').waitFor({timeout:90000});
 await act('Перекрыть вентиль палаты');await page.locator('#clinic-gas-status').waitFor({state:'hidden'});
 await page.locator('#clinic-cough-status').waitFor({state:'hidden',timeout:90000});s=await save();
 assert.equal(s.gasMask.charge,0);assert.equal(s.gasMask.spareAvailable,true);
 await resumeAt(s,6,-4,-9);await act('Осмотреть стол респиратора');
 await page.locator('#toast').filter({hasText:'Запасной фильтр установлен'}).waitFor();s=await save();
 assert.equal(s.gasMask.charge,45);assert.equal(s.gasMask.spareAvailable,false);
 assert.deepEqual(errors,[]);console.log('Respirator: pickup, assembly, gas, exhaustion, refill and saves passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
