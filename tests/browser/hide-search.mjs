// Observed hiding uses a normal checkpoint and real keyboard interactions.
// Diagnostics are read-only and exist exclusively in browser-test mode.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5191','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
server.stdout.pipe(process.stdout);server.stderr.pipe(process.stderr);
let browser;
try{
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Vite startup timed out')),30000);
  server.stdout.on('data',data=>{if(String(data).replace(/\x1b\[[0-9;]*m/g,'').includes('Local:')){clearTimeout(timer);resolve();}});
  server.on('exit',code=>reject(Error(`Vite exited ${code}`)));
 });
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:800,height:600}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5191/',{waitUntil:'domcontentloaded'});
 await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-settings').click();await page.locator('#setting-quality').selectOption('low');
 await page.locator('#setting-renderScale').fill('0.5');await page.locator('#setting-difficulty').selectOption('hard');
 await page.locator('#setting-scareLevel').selectOption('off');await page.locator('#btn-settings-back').click();
 await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();
 const checkpoint=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
 // The player can build and resume a multi-stop plan without exposing extra
 // world data. Entering the first stop advances only that floor's plan.
 await page.locator('#btn-resume').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.keyboard.press('KeyM');await page.locator('#map-screen:not(.hidden)').waitFor();
 await page.locator('#pin-x').fill('0');await page.locator('#pin-z').fill('2');await page.locator('#btn-pin-coordinates').click();
 await page.locator('#btn-itinerary-add').click();await page.locator('#itinerary-status').filter({hasText:'1/4'}).waitFor();
 await page.locator('#pin-x').fill('3');await page.locator('#pin-z').fill('2');await page.locator('#btn-pin-coordinates').click();
 await page.locator('#btn-itinerary-add').click();await page.locator('#itinerary-status').filter({hasText:'2/4'}).waitFor();
 await page.locator('#map-goal-status').filter({hasText:'точек осталось 2'}).waitFor();
 await page.locator('#map-route-details summary').click();await page.locator('#map-directions').filter({hasText:'Точка 1'}).waitFor();
 await page.locator('#btn-map-back').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();
 const planned=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
 assert.equal(planned.mapGoal,'itinerary');assert.equal(planned.itinerary[0].length,2);
 Object.assign(planned.player,planned.itinerary[0][0]);
 await page.evaluate(s=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(s)),planned);
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#toast').filter({hasText:'Точка достигнута'}).waitFor();
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();
 const advanced=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
 assert.deepEqual(advanced.itinerary[0],[planned.itinerary[0][1]]);
 // Earn a real achievement, inspect the collection and clear only its own
 // archive. A legal checkpoint places the player near the actual key.
 const badgeFixture=structuredClone(checkpoint);Object.assign(badgeFixture.player,{floor:0,x:7,z:-3.55});
 await page.evaluate(s=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(s)),badgeFixture);
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#prompt').filter({hasText:'Взять синий ключ'}).waitFor();await page.keyboard.press('KeyE');
 await page.locator('#achievement-notice:not(.hidden)').filter({hasText:'Первый замок'}).waitFor();
 assert.ok(JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-achievements-v1'))).unlocked.includes('firstKey'));
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();await page.locator('#btn-quit').click();
 const beforeClear=await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1'));
 await page.locator('#btn-achievements').click();await page.locator('#achievement-search').fill('ключ');
 await page.locator('#achievement-list').filter({hasText:'Первый замок'}).waitFor();
 await page.locator('#achievement-clear').click();await page.locator('#achievement-confirm-clear').click();
 await page.locator('#achievement-count').filter({hasText:'Открыто: 0 / 16'}).waitFor();
 assert.equal(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')),beforeClear);
 await page.locator('#achievement-back').click();
 // Direct view produces an observation without exposing hidden state or
 // teleporting: configure a legal checkpoint and keep the view facing north.
 const observation=structuredClone(checkpoint);
 Object.assign(observation.player,{floor:0,x:0,z:6.2,yaw:0,pitch:0,flashlightOn:true,battery:100});
 Object.assign(observation.monster,{floor:0,x:0,z:0,active:true,enraged:false});observation.awakenTimer=-1;observation.upperTimer=-1;
 await page.evaluate(s=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(s)),observation);
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#toast').filter({hasText:'Записано наблюдение: Дом'}).waitFor({timeout:60000});
 await page.keyboard.press('KeyJ');await page.locator('#guardian-study-journal').filter({hasText:'Полевые заметки: 1/3'}).waitFor();
 // Listen at a real closed door, including interruption, save protection,
 // completion and cooldown persistence without waiting for the full smoke run.
 const listeningFixture=structuredClone(checkpoint);
 Object.assign(listeningFixture.player,{floor:0,x:0,z:-2,yaw:0,pitch:0});
 listeningFixture.monster.active=false;listeningFixture.awakenTimer=90;
 await page.evaluate(s=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(s)),listeningFixture);
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#prompt').filter({hasText:'Открыть / закрыть дверь'}).waitFor();
 await page.keyboard.down('KeyL');await page.locator('#listen-status:not(.hidden)').filter({hasText:'держи'}).waitFor();
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.locator('#save-status').filter({hasText:'прерви прислушивание'}).waitFor();
 await page.keyboard.up('KeyL');await page.locator('#btn-resume').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#listen-status').waitFor({state:'hidden'});
 await page.keyboard.down('KeyL');await page.locator('#listen-status').filter({hasText:'отдых'}).waitFor({timeout:60000});await page.keyboard.up('KeyL');
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();
 const listened=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
 assert.ok(listened.listening.cooldown>0&&listened.listening.cooldown<=20);
 Object.assign(checkpoint.player,{floor:0,x:-3.25,z:6.5,yaw:0,pitch:0,flashlightOn:true,battery:100});
 Object.assign(checkpoint.monster,{floor:0,x:3,z:0.5,active:true,enraged:false});
 checkpoint.awakenTimer=-1;checkpoint.upperTimer=-1;checkpoint.difficulty='hard';
 async function enterObservedHide(){
  // Each retry restores the same legal checkpoint. Patrol points are chosen
  // dynamically; only proceed when sight and the six-metre entry rule agree.
  for(let attempt=0;attempt<3;attempt++){
   await page.evaluate(s=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(s)),checkpoint);
   await page.reload({waitUntil:'domcontentloaded'});await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
   await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
   try{
    await page.waitForFunction(()=>{
     const p=window.__horrrorWalk.snapshot(),g=p.guardian,d=Math.hypot(g.x-p.x,g.z-p.z);
     return p.state==='playing'&&g.active&&g.mode==='hunt'&&g.grace<=0&&g.visible&&d>=6.2&&d<10;
    },null,{timeout:35000});
    await page.locator('#prompt').filter({hasText:'Спрятаться в шкафу'}).waitFor({timeout:5000});
    await page.keyboard.press('KeyE');
    await page.locator('#hide-search-status:not(.hidden)').waitFor({timeout:5000});return;
   }catch(error){console.log('Retry observed hiding',attempt+1,await page.evaluate(()=>window.__horrrorWalk.snapshot()));if(attempt===2)throw error;}
  }
 }
 await enterObservedHide();
 await page.locator('#hide-search-status').filter({hasText:'ОСМАТРИВАЕТ УКРЫТИЕ'}).waitFor({timeout:90000});
 await page.keyboard.press('KeyE');await page.locator('#hiding-status').waitFor({state:'hidden'});
 await page.locator('#hide-search-status').waitFor({state:'hidden'});
 await enterObservedHide();
 await page.locator('#hide-search-status').filter({hasText:'ОСМАТРИВАЕТ УКРЫТИЕ'}).waitFor({timeout:90000});
 await page.locator('#hiding-status').waitFor({state:'hidden',timeout:90000});
 await page.locator('#toast').filter({hasText:'Хранитель открыл укрытие'}).waitFor({timeout:5000});
 assert.deepEqual(errors,[]);console.log('Observed hiding: warning, escape and discovery passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
