// A denied browser pointer lock must pause safely and offer a real retry.
import {chromium} from 'playwright';import {spawn} from 'node:child_process';import assert from 'node:assert/strict';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','0.0.0.0','--port','5194','--strictPort'],{stdio:['ignore','pipe','pipe']});server.stdout.pipe(process.stdout);server.stderr.pipe(process.stderr);
let browser;
try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Vite startup timed out')),30000);server.stdout.on('data',d=>{if(String(d).replace(/\x1b\[[0-9;]*m/g,'').includes('Local:')){clearTimeout(timer);resolve();}});server.on('exit',code=>reject(Error(`Vite exited ${code}`)));});
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:800,height:600}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5194/',{waitUntil:'domcontentloaded'});await page.locator('#menu:not(.hidden)').waitFor({timeout:45000});
 await page.evaluate(()=>{const canvas=document.querySelector('#game-canvas');canvas.__originalLock=canvas.requestPointerLock;canvas.requestPointerLock=()=>Promise.reject(new Error('test denial'));});
 await page.locator('#btn-play').click();await page.locator('#pause:not(.hidden)').waitFor();
 await page.locator('#save-status').filter({hasText:'Не удалось захватить указатель'}).waitFor();
 await page.evaluate(()=>{const canvas=document.querySelector('#game-canvas');canvas.requestPointerLock=canvas.__originalLock;});
 await page.locator('#btn-resume').click();await page.waitForFunction(()=>document.pointerLockElement!==null,null,{timeout:10000});
 assert.deepEqual(errors,[]);console.log('Denied pointer lock pauses cleanly and retry succeeds.');
}catch(error){console.error('::error::'+String(error.stack||error).replaceAll('\n','%0A'));process.exitCode=1;}
finally{if(browser)await browser.close();server.kill('SIGTERM');}
