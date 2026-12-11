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
  await page.locator('#btn-settings-back').click();
  await page.locator('#btn-play').click();
  await page.locator('#hud:not(.hidden)').waitFor();
  await page.waitForFunction(() => document.pointerLockElement !== null, {timeout:10000});
  await page.keyboard.press('KeyR');
  await page.locator('#distraction-count').filter({hasText:'2'}).waitFor();
  await page.keyboard.down('KeyW'); await page.waitForTimeout(750); await page.keyboard.up('KeyW');
  await page.evaluate(() => document.exitPointerLock());
  await page.locator('#pause:not(.hidden)').waitFor();
  await page.locator('#btn-save').click();
  await page.getByText('Игра сохранена на этом устройстве.').waitFor();
  const saved = JSON.parse(await page.evaluate(() => localStorage.getItem('horrror-checkpoint-v1')));
  assert.equal(saved.distractions, 2);
  assert.ok(saved.player.z < 6.0, `W did not move the player: ${saved.player.z}`);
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
  assert.deepEqual(errors,[]);
  console.log('Browser smoke test passed: menu, settings, movement, saving, continue, distractions and hiding.');
} catch (error) {
  console.error('::error::' + String(error.stack || error).replaceAll('\n','%0A'));
  process.exitCode = 1;
} finally {
  await browser?.close(); server.kill();
}
