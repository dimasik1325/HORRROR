import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5190','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
server.stdout.pipe(process.stdout); server.stderr.pipe(process.stderr);
let browser;
try {
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Vite startup timed out')),30000);
  server.stdout.on('data',data=>{if(String(data).replace(/\x1b\[[0-9;]*m/g,'').includes('Local:')){clearTimeout(timer);resolve();}});
  server.on('exit',code=>reject(Error(`Vite exited ${code}`)));
 });
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:800,height:600}}), errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5190/',{waitUntil:'domcontentloaded'});
 await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.waitForFunction(()=>window.__horrrorWalk?.garageModel(),{timeout:45000});
 await page.locator('#btn-settings').click();await page.locator('#setting-quality').selectOption('low');
 await page.locator('#setting-renderScale').fill('0.5');await page.locator('#setting-difficulty').selectOption('easy');
 await page.locator('#setting-scareLevel').selectOption('off');await page.locator('#btn-settings-back').click();
 await page.locator('#contracts-panel summary').click();await page.locator('#contract-choice').selectOption('noStones');
 await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 async function walkTo(label){
  console.log('Walking to:',label);
  const result=await page.evaluate(async label=>{
   const plan=window.__horrrorWalk.path(label);
   if(!plan)return {error:'target not found',snapshot:window.__horrrorWalk.snapshot()};
   const prompt=()=>document.querySelector('#prompt');
   const matches=()=>!prompt().classList.contains('hidden')&&prompt().textContent.includes(label);
   const keys=['KeyW','KeyA','KeyS','KeyD'];let held=null,idx=0,frames=0,last=performance.now();
   function release(){if(held)window.dispatchEvent(new KeyboardEvent('keyup',{code:held,bubbles:true}));held=null;}
   function setKey(code){if(code===held)return;release();if(code){held=code;window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));}}
   return await new Promise(resolve=>{
    function tick(){
     const p=window.__horrrorWalk.snapshot();
     if(matches()){release();resolve({ok:true,snapshot:p,frames});return;}
     if(p.state!=='playing'){release();resolve({error:'game stopped',snapshot:p});return;}
     if(performance.now()-last>100000){release();resolve({error:'path timeout',snapshot:p,idx,pathLength:plan.path.length,prompt:prompt().textContent});return;}
     while(idx<plan.path.length && Math.hypot(plan.path[idx].x-p.x,plan.path[idx].z-p.z)<.15)idx++;
     if(idx>=plan.path.length){release();resolve({error:'path exhausted before prompt',snapshot:p,target:plan.target,prompt:prompt().textContent});return;}
     const next=plan.path[idx],dx=next.x-p.x,dz=next.z-p.z;
     // WASD is relative to view; staircase transitions can rotate yaw by π.
     const forward=-Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz;
     const right=Math.cos(p.yaw)*dx-Math.sin(p.yaw)*dz;
     const code=Math.abs(right)>Math.abs(forward)?(right>0?'KeyD':'KeyA'):(forward>0?'KeyW':'KeyS');
     setKey(code);frames++;requestAnimationFrame(tick);
    }
    tick();
   });
  },label);
  assert.ok(result.ok,`${label}: ${JSON.stringify(result)}`);
  await page.keyboard.press('KeyE');
 }
 await walkTo('Взять синий ключ');
 await page.locator('#objective-text').filter({hasText:'синюю дверь'}).waitFor();
 await walkTo('Синяя дверь в северное крыло');
 await page.locator('#objective-text').filter({hasText:'предохранитель'}).waitFor();
 // The library door has the generic label and is the left one. Walking toward
 // the fuse first reaches it naturally; an explicit named path avoids teleporting.
 await walkTo('Открыть / закрыть дверь');
 await walkTo('Взять предохранитель');
 await walkTo('Электрощит: вставить предохранитель');
 await page.locator('#objective-text').filter({hasText:'второй этаж'}).waitFor();
 await walkTo('Подняться по лестнице на 2-й этаж');
 await page.locator('#pages-count').filter({hasText:'Этаж 2'}).waitFor();
 await walkTo('Взять красный ключ');
 await walkTo('Кабинет — красный замок');
 await walkTo('Взять ключ от выхода');
 await walkTo('Спуститься по лестнице на 1-й этаж');
 // Create a real checkpoint before finishing the main route.
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();
 await page.locator('#btn-resume').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await walkTo('Парадная дверь (заперта)');
 await page.locator('#ending-scene:not(.hidden)').waitFor();
 await page.locator('#btn-skip-ending').click();
 await page.locator('#win:not(.hidden)').waitFor();
 await page.locator('#win-contract').filter({hasText:'выполнено'}).waitFor();
 const contracts=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-contracts-v1')));
 assert.equal(contracts.entries[0].id,'noStones');assert.equal(contracts.entries[0].ending,'front');
 // Supply optional-route prerequisites in a valid checkpoint, then walk the
 // entire new tunnel with the same keyboard controls; no teleport inside it.
 await page.locator('#btn-win-menu').click();
 // Milestones and the completed challenge open device-local achievements;
 // filtering and confirmed cleanup must not touch saves or other archives.
 const badges=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-achievements-v1')));
 for(const id of ['firstKey','power','escape','contract'])assert.ok(badges.unlocked.includes(id),id);
 const beforeBadgeClear=await page.evaluate(()=>({save:localStorage.getItem('horrror-checkpoint-v1'),endings:localStorage.getItem('horrror-ending-archive-v1'),contracts:localStorage.getItem('horrror-contracts-v1')}));
 await page.locator('#btn-achievements').click();await page.locator('#achievement-screen:not(.hidden)').waitFor();
 await page.locator('#achievement-search').fill('ключ');await page.locator('#achievement-list').filter({hasText:'Первый замок'}).waitFor();
 await page.locator('#achievement-search').fill('');await page.locator('#achievement-category').selectOption('escape');
 await page.locator('#achievement-list').filter({hasText:'На своих условиях'}).waitFor();
 await page.locator('#achievement-clear').click();await page.locator('#achievement-confirm-clear').click();
 await page.locator('#achievement-count').filter({hasText:'Открыто: 0 / 16'}).waitFor();
 assert.deepEqual(await page.evaluate(()=>({save:localStorage.getItem('horrror-checkpoint-v1'),endings:localStorage.getItem('horrror-ending-archive-v1'),contracts:localStorage.getItem('horrror-contracts-v1')})),beforeBadgeClear);
 await page.locator('#achievement-back').click();
 const history=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-run-history-v1')));
 assert.equal(history.entries.length,1);assert.equal(history.entries[0].ending,'front');assert.equal(history.entries[0].contract,'noStones');assert.equal(history.entries[0].outcome,'success');assert.equal(history.entries[0].resourceSeed,0);
 const beforeHistoryClear=await page.evaluate(()=>({save:localStorage.getItem('horrror-checkpoint-v1'),endings:localStorage.getItem('horrror-ending-archive-v1'),contracts:localStorage.getItem('horrror-contracts-v1'),badges:localStorage.getItem('horrror-achievements-v1')}));
 await page.locator('#btn-run-history').click();await page.locator('#history-screen:not(.hidden)').waitFor();
 await page.locator('#history-ending').selectOption('front');await page.locator('#history-difficulty').selectOption('easy');
 await page.locator('#history-resources').selectOption('shuffled');await page.locator('#history-count').filter({hasText:'Показано 0 из 1'}).waitFor();
 await page.locator('#history-resources').selectOption('normal');await page.locator('#history-list').filter({hasText:'обычная раскладка'}).waitFor();
 await page.locator('#history-list').filter({hasText:'Парадная дверь'}).waitFor();await page.locator('#history-list').filter({hasText:'выполнено'}).waitFor();
 await page.locator('#history-clear').click();await page.locator('#history-confirm-clear').click();await page.locator('#history-count').filter({hasText:'Показано 0 из 0'}).waitFor();
 assert.deepEqual(await page.evaluate(()=>({save:localStorage.getItem('horrror-checkpoint-v1'),endings:localStorage.getItem('horrror-ending-archive-v1'),contracts:localStorage.getItem('horrror-contracts-v1'),badges:localStorage.getItem('horrror-achievements-v1')})),beforeHistoryClear);
 await page.locator('#history-back').click();
 const tunnelSave=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
 Object.assign(tunnelSave.player,{floor:2,x:-9,z:-8,yaw:0});
 Object.assign(tunnelSave.monster,{active:false,floor:0});tunnelSave.awakenTimer=-1;tunnelSave.upperTimer=-1;
 tunnelSave.secret={clue:true,open:true};tunnelSave.pump={valve:true,drained:true};tunnelSave.attic={clue:true,discs:[1,2,3],solved:true};
 await page.evaluate(s=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(s)),tunnelSave);
 await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.locator('#prompt').filter({hasText:'Спуститься в старый ход'}).waitFor();await page.keyboard.press('KeyE');
 await page.locator('#pages-count').filter({hasText:'Старый ход'}).waitFor();
 await walkTo('Повернуть колесо решётки');
 await page.locator('#alarm-status').waitFor({state:'hidden',timeout:90000});
 // Save and reload on the tunnel layer, then continue from the actual wheel.
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();
 const savedTunnel=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
 assert.equal(savedTunnel.player.floor,5);assert.equal(savedTunnel.secret.gate,true);
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();
 await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await walkTo('Выйти из старого хода');await page.locator('#win:not(.hidden)').waitFor();
 await page.locator('#win-text').filter({hasText:'старый ход'}).waitFor();
 // Start in the ward from a valid optional-quest checkpoint, then perform
 // every note on foot through normal interactions, including an error/replay.
 await page.locator('#btn-win-menu').click();
 const wardSave=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
 Object.assign(wardSave.player,{floor:6,x:0,z:5.5,yaw:0});
 Object.assign(wardSave.monster,{active:false,floor:0});wardSave.awakenTimer=-1;wardSave.upperTimer=-1;
 wardSave.clinic={notes:[],closed:['clinic-valve-1','clinic-valve-2','clinic-valve-3'],dials:[0,0,0],solved:false};
 await page.evaluate(s=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(s)),wardSave);
 await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 const patterns=[['низкий','средний','высокий'],['высокий','низкий','средний','высокий'],['средний','высокий','низкий','высокий','средний']];
 for(let round=0;round<patterns.length;round++){
  await walkTo('Запустить музыкальный код');
  await page.locator('#echo-status').filter({hasText:'ПОВТОРИ НОТЫ'}).waitFor({timeout:30000});
  if(round===0){
   await walkTo('Нота: высокий');await page.locator('#toast').filter({hasText:'Неверная нота шумит'}).waitFor();
   await page.locator('#echo-status').filter({hasText:'ПОВТОРИ НОТЫ'}).waitFor({timeout:30000});
  }
  for(const note of patterns[round])await walkTo('Нота: '+note);
  await page.locator('#toast').filter({hasText:round===2?'Музыкальный код восстановлен':'Раунд пройден'}).waitFor();
 }
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();
 const echoSave=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
 assert.deepEqual(echoSave.echo,{round:3,solved:true});assert.ok(echoSave.chronicle.some(e=>e.id==='echo'));
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();
 await page.waitForFunction(()=>document.pointerLockElement!==null,{timeout:10000});
 await page.keyboard.press('KeyJ');await page.locator('#echo-journal').filter({hasText:'сокращён на 25%'}).waitFor();
 assert.deepEqual(errors,[]);
 console.log('Main quest and the old tunnel were completed on foot; optional prerequisites used a checkpoint.');
} catch(e){console.error('::error::'+String(e.stack||e).replaceAll('\n','%0A'));process.exitCode=1;}
finally{await browser?.close();server.kill();}
