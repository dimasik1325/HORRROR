import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5189','--strictPort'], {stdio:['ignore','pipe','pipe']});
server.stdout.pipe(process.stdout); server.stderr.pipe(process.stderr);
let browser;
try {
  await new Promise((resolve,reject) => {
    const timer=setTimeout(()=>reject(new Error('Vite startup timed out')),30000);
    server.stdout.on('data',data=>{ if (String(data).replace(/\x1b\[[0-9;]*m/g,'').includes('Local:')) { clearTimeout(timer); resolve(); } });
    server.on('exit',code=>reject(new Error(`Vite exited: ${code}`)));
  });
  browser = await chromium.launch({headless:true, args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page = await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[]; page.on('pageerror',error=>{ errors.push(error.message); console.error('::error::Browser exception: ' + error.message); });
  await page.goto('http://127.0.0.1:5189/',{waitUntil:'domcontentloaded'});
  await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
  await page.locator('#btn-settings').click();
  await page.locator('#setting-quality').selectOption('low');
  assert.equal(await page.locator('#setting-renderScale').inputValue(),'0.65');
  await page.locator('#setting-showFPS').check();
  await page.locator('#setting-difficulty').selectOption('easy');
  await page.locator('#setting-scareLevel').selectOption('off');
  await page.locator('#btn-settings-back').click();
  await page.locator('#btn-play').click();
  await page.locator('#hud:not(.hidden)').waitFor();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  await page.keyboard.press('KeyR');
  await page.locator('#distraction-count').filter({hasText:'2'}).waitFor();
  await page.getByText('Камень упал. Монстр может проверить звук.').waitFor({timeout:20000});
  await page.keyboard.down('KeyW'); await page.waitForTimeout(750); await page.keyboard.up('KeyW');
  await page.evaluate(() => document.exitPointerLock());
  await page.locator('#pause:not(.hidden)').waitFor();
  await page.locator('#btn-save').click();
  await page.getByText('Игра сохранена на этом устройстве.').waitFor();
  const saved = JSON.parse(await page.evaluate(() => localStorage.getItem('horrror-checkpoint-v1')));
  assert.equal(saved.distractions, 2);
  assert.ok(saved.player.z < 6.0, `W did not move the player: ${saved.player.z}`);
  // A second slot must not overwrite the legacy first slot.
  await page.locator('#pause-slot').selectOption('2');
  await page.locator('#pause-slot-summary').filter({hasText:'Слот пуст'}).waitFor();
  await page.locator('#btn-save').click();
  await page.getByText('Игра сохранена на этом устройстве.').waitFor();
  const slotTwo = JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1-slot-2')));
  assert.equal(slotTwo.distractions,2);
  assert.deepEqual(JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1'))),saved);
  await page.locator('#pause-slot').selectOption('1');
  await page.locator('#btn-quit').click();
  await page.locator('#btn-continue:not(.hidden)').click();
  await page.locator('#hud:not(.hidden)').waitFor();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  await page.evaluate(() => document.exitPointerLock());
  await page.locator('#pause:not(.hidden)').waitFor();
  await page.locator('#btn-save').click();
  const loaded = JSON.parse(await page.evaluate(() => localStorage.getItem('horrror-checkpoint-v1')));
  assert.equal(loaded.distractions, 2);
  assert.ok(Math.abs(loaded.player.z-saved.player.z)<0.05, 'checkpoint position was not restored');
  // Continue from a valid checkpoint next to the hallway wardrobe to exercise
  // real interaction and UI, without adding a debug teleport API to the game.
  loaded.player.x = -3.25; loaded.player.z = 6.5;
  await page.evaluate(snapshot => localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(snapshot)), loaded);
  await page.locator('#btn-quit').click();
  await page.locator('#btn-continue').click();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  await page.getByText('[E] Спрятаться в шкафу').waitFor({timeout:10000});
  await page.keyboard.press('KeyE');
  await page.locator('#hiding-status:not(.hidden)').waitFor();
  await page.evaluate(() => document.exitPointerLock());
  await page.locator('#pause:not(.hidden)').waitFor();
  await page.locator('#btn-save').click();
  await page.getByText('Перед сохранением выйди из укрытия.').waitFor();
  await page.locator('#btn-resume').click();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  await page.keyboard.press('KeyE');
  await page.locator('#hiding-status').waitFor({state:'hidden'});
  // Exercise each real quest interaction in the browser. Reposition only by
  // editing a valid checkpoint between actions; the inventory, locks and power
  // are never fabricated, so every stage depends on the previous one.
  async function checkpointAt(x,z,overrides={}) {
    await page.evaluate(() => document.exitPointerLock());
    await page.locator('#pause:not(.hidden)').waitFor();
    await page.locator('#btn-save').click();
    await page.getByText('Игра сохранена на этом устройстве.').waitFor();
    const snapshot=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
    snapshot.player.x=x; snapshot.player.z=z; Object.assign(snapshot.player,overrides);
    await page.evaluate(data=>localStorage.setItem('horrror-checkpoint-v1',JSON.stringify(data)),snapshot);
    await page.locator('#btn-quit').click();
    await page.locator('#btn-continue').click();
    await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  }
  async function interactWith(x,z,label,overrides={}) {
    await checkpointAt(x,z,overrides);
    await page.locator('#prompt').filter({hasText:label}).waitFor({timeout:15000});
    await page.keyboard.press('KeyE');
  }
  // Map can track optional quests without altering the main quest.
  await page.keyboard.press('KeyM');
  await page.locator('#map-screen:not(.hidden)').waitFor();
  await page.locator('#map-goal').selectOption('workshop');
  await page.locator('#map-goal-status').filter({hasText:'Спуститься в подвал'}).waitFor();
  await page.locator('#map-goal').selectOption('garage');
  await page.locator('#map-goal-status').filter({hasText:'Свеча зажигания'}).waitFor();
  await page.locator('#map-goal').selectOption('main');
  await page.locator('#btn-map-back').click();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  // Visit the new optional spaces using their actual transition interactions.
  await interactWith(3.6,2.1,'Спуститься в подвал');
  await page.locator('#pages-count').filter({hasText:'Подвал и мастерская'}).waitFor();
  // Follow the side quest through the real interactions; checkpointAt also
  // exercises reloading partial and completed progress between actions.
  await interactWith(7,-14,'Прочитать записку отца');
  await page.getByText(/Сначала рассвет, потом вода/).waitFor();
  await interactWith(7,-6,'Красный рычаг');
  await page.getByText(/Неверный порядок/).waitFor();
  await interactWith(9,-12,'Жёлтый рычаг');
  await page.getByText(/Включено: 1 \/ 3/).waitFor();
  await interactWith(9,-8,'Синий рычаг');
  await page.getByText(/Включено: 2 \/ 3/).waitFor();
  await interactWith(7,-6,'Красный рычаг');
  await page.getByText(/Тайник мастерской открыт/).waitFor();
  await interactWith(5,0,'Открыть тайник мастерской');
  await page.getByText(/заряд расходуется на 30% медленнее/).waitFor();
  await interactWith(-7,-14,'Осмотреть: Сломанный манометр');
  const puzzleSave=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
  assert.deepEqual(puzzleSave.workshop,{clue:true,progress:3,claimed:true});
  await page.getByText(/Стрелка застыла за красной чертой/).waitFor();
  await page.keyboard.press('KeyJ');
  await page.locator('#journal:not(.hidden)').waitFor();
  await page.locator('#memories-count').filter({hasText:'1 / 50'}).waitFor();
  await page.locator('#memories-list').filter({hasText:'Сломанный манометр'}).waitFor();
  await page.locator('#memory-search').fill('неизвестная находка');
  await page.locator('#memory-results').filter({hasText:'Показано: 0'}).waitFor();
  await page.locator('#memory-search').fill('манометр');
  await page.locator('#memory-results').filter({hasText:'Показано: 1'}).waitFor();
  await page.locator('#memory-area').selectOption('3');
  await page.locator('#memory-results').filter({hasText:'Показано: 0'}).waitFor();
  await page.locator('#memory-area').selectOption('2');
  await page.locator('#memory-results').filter({hasText:'Показано: 1'}).waitFor();
  await page.locator('#memory-search').fill('');
  await page.locator('#memory-area').selectOption('');
  await page.locator('#btn-journal-back').click();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  await interactWith(-5,-4,'Взять: Свеча зажигания');
  await interactWith(3,-10,'Подобрать камень');
  await page.locator('#distraction-count').filter({hasText:'3'}).waitFor();
  await interactWith(5,-4,'Взглянуть на семейное фото',{sanity:55});
  await page.getByText('Семейное фото помогло собраться: рассудок +25.').waitFor();
  await interactWith(-6,-9.3,'Взять запись');
  // checkpointAt saved and reloaded after the inspection.
  const memorySave=JSON.parse(await page.evaluate(()=>localStorage.getItem('horrror-checkpoint-v1')));
  assert.deepEqual(memorySave.seenMemories,['memory-2-1']);
  assert.ok(memorySave.collectedExtras.includes('stone-basement'));
  assert.ok(memorySave.collectedExtras.includes('photo-basement'));
  assert.ok(memorySave.player.sanity>=79 && memorySave.player.sanity<=100);
  await page.keyboard.press('KeyJ');
  await page.locator('#journal:not(.hidden)').waitFor();
  await page.getByRole('heading',{name:'Запись 1: Подвал'}).waitFor();
  await page.evaluate(() => {
    window.__narrated=[];
    window.speechSynthesis.speak = utterance => window.__narrated.push(utterance.text);
    window.speechSynthesis.cancel = () => {};
  });
  await page.getByRole('button',{name:'Слушать'}).click();
  assert.ok((await page.evaluate(()=>window.__narrated[0])).includes('Если ты слышишь'));
  await page.locator('#btn-journal-back').click();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  await interactWith(6,-9.8,'Взять батарейку',{battery:20});
  await page.keyboard.press('KeyI');
  await page.locator('#inventory-screen:not(.hidden)').waitFor();
  await page.locator('#inventory-content').filter({hasText:'1 / 3'}).waitFor();
  await page.locator('#btn-use-battery').click();
  await page.locator('#inventory-content').filter({hasText:'0 / 3'}).waitFor();
  await page.locator('#btn-inventory-back').click();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  await interactWith(0,5.8,'Вернуться в прихожую');
  await page.locator('#pages-count').filter({hasText:'Этаж 1'}).waitFor();
  await interactWith(-2.3,7,'Открыть заднюю дверь');
  await page.locator('#prompt').filter({hasText:'Выйти во двор'}).waitFor();
  await page.keyboard.press('KeyE');
  await page.locator('#pages-count').filter({hasText:'Двор и гараж'}).waitFor();
  await interactWith(5,-4,'Осмотреть гараж и машину');
  await page.getByText(/Для побега через гараж нужны/).waitFor();
  await interactWith(-9,-8,'Взять: Канистра топлива');
  await interactWith(6,-9.1,'Взять запись');
  await interactWith(0,5.8,'Вернуться в дом');
  await page.locator('#pages-count').filter({hasText:'Этаж 1'}).waitFor();
  await interactWith(7,-3.55,'Взять синий ключ');
  await page.locator('#objective-text').filter({hasText:'синюю дверь'}).waitFor();
  await interactWith(0,-7,'Синяя дверь');
  await page.locator('#objective-text').filter({hasText:'предохранитель'}).waitFor();
  await interactWith(-7,-13,'Взять предохранитель');
  await page.locator('#objective-text').filter({hasText:'щит'}).waitFor();
  await interactWith(-3.3,4.8,'Электрощит');
  await page.locator('#objective-text').filter({hasText:'второй этаж'}).waitFor();
  await interactWith(1.1,6,'Подняться по лестнице');
  await page.locator('#pages-count').filter({hasText:'Этаж 2'}).waitFor();
  await interactWith(0,6.5,'Подняться на чердак');
  await page.locator('#pages-count').filter({hasText:'Чердак'}).waitFor();
  await interactWith(3,-8,'Взять: Ключ от машины');
  await interactWith(6,-9,'Взять запись');
  await interactWith(0,5.8,'Спуститься на второй этаж');
  await page.locator('#pages-count').filter({hasText:'Этаж 2'}).waitFor();
  await interactWith(-7,-5,'Взять красный ключ');
  await page.locator('#objective-text').filter({hasText:'красным ключом'}).waitFor();
  await interactWith(1,-11,'Кабинет');
  await interactWith(7,-13,'Взять ключ от выхода');
  await page.locator('#objective-text').filter({hasText:'первый этаж'}).waitFor();
  await interactWith(1.1,1.3,'Спуститься по лестнице');
  await page.locator('#pages-count').filter({hasText:'Этаж 1'}).waitFor();
  await interactWith(0,7,'Парадная дверь');
  await page.locator('#win:not(.hidden)').waitFor();
  await page.locator('#win-text').filter({hasText:'Рассвет'}).waitFor();
  // Resume the last real checkpoint and choose the independent garage ending.
  await page.locator('#btn-win-menu').click();
  await page.locator('#btn-continue').click();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  await interactWith(-2.3,7,'Выйти во двор');
  await interactWith(5,-4,'Осмотреть гараж и машину');
  await page.getByText(/Машина подготовлена/).waitFor();
  await page.locator('#prompt').filter({hasText:'Уехать на машине'}).waitFor();
  await page.keyboard.press('KeyE');
  await page.locator('#win:not(.hidden)').waitFor();
  await page.locator('#win-text').filter({hasText:'выехал через гараж'}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('Browser smoke test passed: menu, settings, movement, saving, difficulty, inventory, extras, narration controls and quest interactions.');
} catch (error) {
  console.error('::error::' + String(error.stack || error).replaceAll('\n','%0A'));
  process.exitCode = 1;
} finally {
  await browser?.close(); server.kill();
}
