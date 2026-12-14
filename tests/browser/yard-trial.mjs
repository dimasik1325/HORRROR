// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5200','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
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
 await page.goto('http://127.0.0.1:5200/',{waitUntil:'domcontentloaded'});
 await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-settings').click();await page.locator('#setting-quality').selectOption('low');
 await page.locator('#setting-renderScale').fill('0.5');await page.locator('#setting-difficulty').selectOption('easy');
 await page.locator('#setting-scareLevel').selectOption('off');await page.locator('#btn-settings-back').click();
 await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 async function save(){await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();return JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));}
 let s=await save();Object.assign(s.player,{floor:4,x:-10,z:4,yaw:0});s.monster.active=false;s.awakenTimer=600;
 await page.evaluate(data=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(data)),s);await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 await page.locator('#prompt').filter({hasText:'Начать тренировку обхода двора'}).waitFor();await page.keyboard.press('KeyE');await page.locator('#yard-trial-status:not(.hidden)').filter({hasText:'точка 1/3'}).waitFor();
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

 await walkTo('Отметиться: точка 1');await page.locator('#yard-trial-status').filter({hasText:'точка 2/3'}).waitFor();
 s=await save();assert.equal(s.yardTrial.stage,1);assert.ok(s.yardTrial.deadline>s.stats.seconds);
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null);await page.locator('#yard-trial-status').filter({hasText:'точка 2/3'}).waitFor();
 await walkTo('Отметиться: точка 2');await page.locator('#yard-trial-status').filter({hasText:'точка 3/3'}).waitFor();
 await walkTo('Отметиться: точка 3');await page.locator('#yard-trial-status').filter({hasText:'вернись к старту'}).waitFor();
 await walkTo('Завершить тренировку');await page.locator('#toast').filter({hasText:'восстановление выносливости увеличено'}).waitFor();s=await save();
 assert.equal(s.yardTrial.status,'complete');assert.ok(s.chronicle.some(e=>e.id==='yardTrial'));
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 await page.keyboard.press('KeyJ');await page.locator('#yard-trial-journal').filter({hasText:'увеличено на 10%'}).waitFor();assert.deepEqual(errors,[]);console.log('Yard course: actual traversal, saved timer, ordered points and reward passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
