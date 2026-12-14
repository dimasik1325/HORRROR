// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5202','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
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
 await page.goto('http://127.0.0.1:5202/',{waitUntil:'domcontentloaded'});
 await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-settings').click();await page.locator('#setting-quality').selectOption('low');
 await page.locator('#setting-renderScale').fill('0.5');await page.locator('#setting-difficulty').selectOption('easy');
 await page.locator('#setting-scareLevel').selectOption('off');await page.locator('#btn-settings-back').click();
 await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 async function save(){await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();return JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));}
 async function resumeAt(s,floor,x,z){Object.assign(s.player,{floor,x,z});await page.evaluate(data=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(data)),s);await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null);}
 let s=await save();s.inventory=['fuse'];s.powerOn=true;s.monster.active=false;s.awakenTimer=600;
 await resumeAt(s,4,-10,-2);await page.keyboard.press('KeyM');await page.locator('#map-screen:not(.hidden)').waitFor();
 await page.locator('#pin-x').fill('0');await page.locator('#pin-z').fill('-2');await page.locator('#btn-pin-coordinates').click();await page.locator('#map-safety-route').check();
 await page.locator('#map-safety-summary').filter({hasText:'Обозначено зон: 1'}).waitFor();await page.locator('#map-safety-zones').filter({hasText:'Зона вращения датчика'}).waitFor();
 let text=await page.locator('#map-safety-summary').textContent();const risk=text.match(/выбранный путь около ([\d.]+) м, обычный около ([\d.]+)/);assert.ok(risk,text);assert.ok(Number(risk[1])<Number(risk[2]),text);
 await page.locator('#btn-itinerary-add').click();await page.locator('#map-safety-summary').filter({hasText:'Обозначено зон: 1'}).waitFor();assert.match(await page.locator('#map-safety-summary').textContent(),/обычный около/);
 await page.locator('#btn-map-back').click();await page.waitForFunction(()=>document.pointerLockElement!==null);s=await save();
 await resumeAt(s,4,-6,-2);await page.locator('#prompt').filter({hasText:'Отключить датчик: Двор'}).waitFor();await page.keyboard.press('KeyE');s=await save();assert.ok(s.watchlights.disabled.includes('watch-yard'));
 await resumeAt(s,4,-10,-2);await page.keyboard.press('KeyM');await page.locator('#map-screen:not(.hidden)').waitFor();await page.locator('#map-safety-summary').filter({hasText:'Обозначено зон: 0'}).waitFor();
 await page.locator('#btn-map-back').click();await page.waitForFunction(()=>document.pointerLockElement!==null);s=await save();
 await resumeAt(s,2,0,5.5);await page.keyboard.press('KeyM');await page.locator('#map-screen:not(.hidden)').waitFor();await page.locator('#map-safety-summary').filter({hasText:'Обозначено зон: 2'}).waitFor();
 await page.locator('#map-safety-zones').filter({hasText:'Повреждённый кабель'}).waitFor();await page.locator('#map-safety-zones').filter({hasText:'Затопленный участок'}).waitFor();await page.locator('#map-safety-route').uncheck();await page.locator('#map-safety-summary').filter({hasText:'выключен'}).waitFor();
 assert.deepEqual(errors,[]);console.log('Risk-aware map: avoidance, itinerary, disabling hazards and flood snapshot passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
