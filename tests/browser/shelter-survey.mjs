// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5199','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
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
 await page.goto('http://127.0.0.1:5199/',{waitUntil:'domcontentloaded'});
 await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-settings').click();await page.locator('#setting-quality').selectOption('low');
 await page.locator('#setting-renderScale').fill('0.5');await page.locator('#setting-difficulty').selectOption('easy');
 await page.locator('#setting-scareLevel').selectOption('off');await page.locator('#btn-settings-back').click();
 await page.locator('#contracts-panel summary').click();await page.locator('#contract-choice').selectOption('noHiding');
 await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 async function save(){await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();return JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));}
 let checkpoint=await save();assert.deepEqual(checkpoint.shelterSurvey,[]);
 for(const [floor,x,z] of [[2,-6.25,3.25],[3,8.25,-3.75],[4,7.25,-0.75]]){
  Object.assign(checkpoint.player,{floor,x,z});checkpoint.monster.active=false;checkpoint.awakenTimer=600;
  await page.evaluate(s=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(s)),checkpoint);
  await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
  await page.locator('#prompt').filter({hasText:'Спрятаться в шкафу'}).waitFor();await page.keyboard.press('KeyE');await page.locator('#hiding-status:not(.hidden)').waitFor();
  if(floor===2){
   await page.locator('#shelter-survey-status:not(.hidden)').waitFor();await page.keyboard.down('KeyV');await page.locator('#shelter-survey-status').waitFor({state:'hidden'});await page.keyboard.up('KeyV');
  }
  await page.waitForFunction(floor=>window.__horrrorWalk.shelter().survey.includes(floor),floor,{timeout:90000});
  await page.keyboard.press('KeyE');await page.locator('#hiding-status').waitFor({state:'hidden'});checkpoint=await save();assert.ok(checkpoint.shelterSurvey.includes(floor));
 }
 assert.equal(checkpoint.shelterSurvey.length,3);assert.equal(checkpoint.contract.violations,3);assert.equal(checkpoint.stats.hides,3);
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 const study=await page.evaluate(()=>window.__horrrorWalk.shelter());assert.equal(study.max,24);assert.deepEqual(study.survey,[2,3,4]);
 await page.keyboard.press('KeyJ');await page.locator('#shelter-survey-journal').filter({hasText:'Исследовано укрытий: 3/3'}).waitFor();await page.locator('#shelter-survey-journal').filter({hasText:'+4 секунды'}).waitFor();
 assert.deepEqual(errors,[]);console.log('Shelter survey: real cabinets, peeking interruption, challenge and saved bonus passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
