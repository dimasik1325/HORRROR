// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5193','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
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
 await page.goto('http://127.0.0.1:5193/',{waitUntil:'domcontentloaded'});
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
 // Passage prerequisites are a legal fixture; each part and the bench use
 // genuine interactions, saving and restoring between positions.
 s.inventory=['fuse'];s.powerOn=true;s.pump={valve:true,drained:true};
 s.attic={clue:true,discs:[1,2,3],solved:true};s.secret={clue:true,open:true};s.monster.active=false;s.awakenTimer=600;
 await resumeAt(s,4,9,-9);await act('Взять: Пустой баллон');s=await save();assert.deepEqual(s.smokeDevice.parts,['smoke-canister']);
 await resumeAt(s,5,-3,-2);await act('Взять: Дымовой состав');s=await save();assert.equal(s.smokeDevice.parts.length,2);
 await resumeAt(s,6,9,-1);await act('Взять: Запал');s=await save();assert.equal(s.smokeDevice.parts.length,3);
 await resumeAt(s,6,-9,-14);await act('Собрать дымовую завесу');
 await page.locator('#smoke-status:not(.hidden)').filter({hasText:'готова'}).waitFor();s=await save();assert.equal(s.smokeDevice.crafted,true);
 await resumeAt(s,0,0,6.2);await page.keyboard.press('KeyK');await page.locator('#smoke-status').filter({hasText:'не скрывает звуки'}).waitFor();
 s=await save();assert.equal(s.smokeDevice.used,true);assert.ok(s.smokeDevice.cloud.remaining>0);
 await resumeAt(s,0,0,6.2);await page.locator('#smoke-status').filter({hasText:'не скрывает звуки'}).waitFor();
 await page.locator('#smoke-status').filter({hasText:'израсходована'}).waitFor({timeout:90000});
 await page.keyboard.press('KeyK');await page.locator('#toast').filter({hasText:'уже израсходована'}).waitFor();
 // A stationary player in the cloud must not be visually detected. Once the
 // same smoke expires, an active nearby Guardian may detect them normally.
 s=await save();Object.assign(s.player,{floor:0,x:0,z:6.2,yaw:0,pitch:0,flashlightOn:true,battery:100});
 Object.assign(s.monster,{floor:0,x:0,z:0,active:true,enraged:false});s.awakenTimer=-1;s.upperTimer=-1;s.difficulty='hard';
 s.smokeDevice.cloud={floor:0,x:0,z:6.2,remaining:8};
 await resumeAt(s,0,0,6.2);
 await page.waitForFunction(()=>{const el=document.querySelector('#smoke-status');return el&&/ЗАВЕСА: [1-5] с/.test(el.textContent);},null,{timeout:90000});
 const during=await page.evaluate(()=>window.__horrrorWalk.snapshot());assert.notEqual(during.guardian.mode,'hunt');
 await page.locator('#smoke-status').filter({hasText:'израсходована'}).waitFor({timeout:90000});
 // Reload the identical encounter without the cloud; patrol may have walked
 // away during those eight seconds, so comparing without reset is not valid.
 s.smokeDevice.cloud=null;
 await page.evaluate(data=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(data)),s);
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.waitForFunction(()=>window.__horrrorWalk.snapshot().guardian.mode==='hunt',null,{timeout:90000});
 assert.deepEqual(errors,[]);console.log('Obscurant: pickup, crafting, saving, expiry and Guardian sight passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
