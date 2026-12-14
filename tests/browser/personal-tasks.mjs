// Legal checkpoint fixtures move between floors; pickups, assembly, gas,
// controls and saving use the same interaction handlers as normal play.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5198','--strictPort','--mode','browser-test'],{stdio:['ignore','pipe','pipe']});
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
 await page.goto('http://127.0.0.1:5198/',{waitUntil:'domcontentloaded'});
 await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.locator('#btn-settings').click();await page.locator('#setting-quality').selectOption('low');
 await page.locator('#setting-renderScale').fill('0.5');await page.locator('#setting-difficulty').selectOption('easy');
 await page.locator('#setting-scareLevel').selectOption('off');await page.locator('#btn-settings-back').click();
 await page.locator('#btn-play').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 await page.keyboard.press('KeyM');await page.locator('#map-screen:not(.hidden)').waitFor();await page.locator('#btn-pin-here').click();
 await page.locator('#btn-map-back').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 await page.keyboard.press('KeyJ');await page.locator('#journal:not(.hidden)').waitFor();await page.locator('#personal-task-panel summary').click();
 await page.locator('#personal-task-title').fill('<img src=x> проверить дверь');await page.locator('#personal-task-use-pin').check();await page.locator('#personal-task-add').click();
 const row=page.locator('#personal-task-list article');await row.filter({hasText:'проверить дверь'}).waitFor();assert.equal(await row.locator('img').count(),0);
 await row.getByRole('button',{name:'Закрепить на экране'}).click();await page.locator('#personal-task-hud').filter({hasText:'проверить дверь'}).waitFor({state:'attached'});
 await row.locator('input').fill('Проверить замок');await row.getByRole('button',{name:'Переименовать'}).click();await row.filter({hasText:'Проверить замок'}).waitFor();
 await page.locator('#personal-task-search').fill('не существует');await page.locator('#personal-task-count').filter({hasText:'Показано 0'}).waitFor();await page.locator('#personal-task-search').fill('');
 await row.getByRole('button',{name:'Открыть маршрут к отметке'}).click();await page.locator('#map-screen:not(.hidden)').waitFor();assert.equal(await page.locator('#map-goal').inputValue(),'personal');
 await page.locator('#btn-map-back').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 await page.evaluate(()=>document.exitPointerLock());await page.locator('#pause:not(.hidden)').waitFor();await page.locator('#btn-save').click();await page.getByText('Игра сохранена на этом устройстве.').waitFor();
 const saved=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));assert.equal(saved.personalTasks.items[0].title,'Проверить замок');assert.equal(saved.personalTasks.tracked,1);assert.ok(saved.personalTasks.items[0].point);
 await page.locator('#btn-quit').click();await page.locator('#btn-continue').click();await page.waitForFunction(()=>document.pointerLockElement!==null);
 await page.locator('#personal-task-hud:not(.hidden)').filter({hasText:'Проверить замок'}).waitFor();
 await page.keyboard.press('KeyJ');await page.locator('#journal:not(.hidden)').waitFor();if(!await page.locator('#personal-task-panel').evaluate(e=>e.open))await page.locator('#personal-task-panel summary').click();
 await row.getByRole('button',{name:'Отметить выполненной'}).click();assert.equal(await page.locator('#personal-task-hud').isHidden(),true);
 await page.locator('#personal-task-filter').selectOption('open');await page.locator('#personal-task-count').filter({hasText:'Показано 0'}).waitFor();await page.locator('#personal-task-filter').selectOption('done');
 await row.getByRole('button',{name:'Вернуть в работу'}).click();await page.locator('#personal-task-filter').selectOption('all');
 await row.getByRole('button',{name:'Удалить',exact:true}).click();await row.getByRole('button',{name:'Отмена'}).click();await row.getByRole('button',{name:'Удалить',exact:true}).click();await row.getByRole('button',{name:'Подтвердить удаление'}).click();await page.locator('#personal-task-count').filter({hasText:'задач 0/12'}).waitFor();
 assert.deepEqual(errors,[]);console.log('Personal tasks: creation, tracking, map, save, filters and confirmed deletion passed.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
