// Browser QA with an isolated Chrome profile; no npm packages required.
// Start local server on 4173 and Chrome --remote-debugging-port=9228 first.
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
const pages=await(await fetch('http://127.0.0.1:9228/json/list')).json();
const page=pages.find(x=>x.type==='page');
if(!page)throw new Error('No isolated browser page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
let id=0;const pending=new Map(),errors=[],checks=[];
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result);}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);});
function send(method,params={}){return new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>{pending.delete(n);reject(new Error(`Timeout: ${method}`));},10000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}));});}
async function evaluate(expression){if(expression.startsWith('const '))expression=`(()=>{${expression}})()`;const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
async function waitFor(expression){for(let n=0;n<70;n++){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,100));}throw new Error(`Condition not met: ${expression}`);}
async function screenshot(name){await evaluate('window.scrollTo(0,0)');const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(`test-results/${name}.png`,Buffer.from(r.data,'base64'));}
async function hash(value,condition){await evaluate(`location.hash=${JSON.stringify(value)}`);await waitFor(condition);}
try{
 await mkdir('test-results',{recursive:true});await send('Runtime.discardConsoleEntries');await send('Runtime.enable');await send('Page.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'}]});
 await send('Page.navigate',{url:'http://127.0.0.1:4173/?v=dark-qa#lesson/3'});await waitFor('!!document.querySelector("#theme") && !!document.querySelector("[data-grid]")');
 await evaluate('localStorage.removeItem("foundations-mathematics-theme");location.reload()');await waitFor('!!document.querySelector("[data-grid]")');
 assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');
 await evaluate('document.querySelector("#notes").value="My preserved theme test notes";document.querySelector("#notes").dispatchEvent(new Event("input",{bubbles:true}))');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]});await waitFor('document.documentElement.dataset.theme==="dark"');
 assert.equal(await evaluate('document.querySelector("#theme").getAttribute("aria-pressed")'),'true');
 await evaluate('document.querySelector("#theme").click()');assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'light'}]});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]});
 assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');
 await evaluate('document.querySelector("#theme").click()');await evaluate('location.reload()');await waitFor('!!document.querySelector("[data-grid]")');
 assert.equal(await evaluate('document.documentElement.dataset.theme'),'dark');assert.equal(await evaluate('document.querySelector("#notes").value'),'My preserved theme test notes');
 checks.push('System theme applies before an explicit choice; saved toggle choice overrides system changes, survives reload, and leaves study notes intact');
 const contrast=await evaluate(`(()=>{const rgb=s=>s.match(/[\\d.]+/g).slice(0,3).map(Number);const l=s=>rgb(s).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);const ratios=[];for(const selector of ['.article','.visual-note','.meta','.page-toc','#notes']){const el=document.querySelector(selector);const fg=getComputedStyle(el).color,bg=selector==='#notes'?getComputedStyle(el).backgroundColor:getComputedStyle(document.documentElement).backgroundColor;const x=l(fg),y=l(bg);ratios.push((Math.max(x,y)+.05)/(Math.min(x,y)+.05));}return ratios;})()`);
 assert.ok(contrast.every(x=>x>=4.5));
 await evaluate('document.querySelector("[data-proof-visual]").scrollIntoView()');let shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('test-results/dark-quantifiers-desktop.png',Buffer.from(shot.data,'base64'));
 await hash('#lesson/1','!!document.querySelector("[data-visual=construction] [data-play]")');
 await evaluate('const slider=document.querySelector("[data-visual=construction] [data-step]");slider.value=4;slider.dispatchEvent(new Event("input",{bubbles:true}));document.querySelector("[data-visual=construction]").scrollIntoView()');
 shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('test-results/dark-geometry-desktop.png',Buffer.from(shot.data,'base64'));
 checks.push('Dark reading text, secondary text and notebook meet 4.5:1 contrast; lesson geometry and controls render in the dark palette');
 await hash('#lesson/12','!!document.querySelector("[data-set]")');assert.equal(await evaluate('document.documentElement.dataset.theme'),'dark');
 for(const width of [390,320]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:true});assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
  await evaluate('document.querySelector("[data-proof-visual]").scrollIntoView()');shot=await send('Page.captureScreenshot',{format:'png'});await writeFile(`test-results/dark-sets-${width}.png`,Buffer.from(shot.data,'base64'));
 }
 await evaluate('window.scrollTo(0,0)');shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('test-results/dark-header-320.png',Buffer.from(shot.data,'base64'));
 await evaluate('document.querySelector("#theme").focus()');await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');
 await evaluate('document.querySelector("#theme").click()');
 checks.push('Theme survives lesson navigation; 320px/390px header and set diagram have no page overflow; the toggle works from the keyboard');
 await send('Emulation.setEmulatedMedia',{media:'print',features:[]});assert.equal(await evaluate('getComputedStyle(document.documentElement).backgroundColor'),'rgb(255, 255, 255)');assert.equal(await evaluate('getComputedStyle(document.documentElement).color'),'rgb(36, 36, 36)');
 await send('Emulation.setEmulatedMedia',{media:'',features:[{name:'prefers-color-scheme',value:'light'}]});assert.equal(await evaluate('document.documentElement.dataset.theme'),'dark');
 await evaluate('window.__themeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error("theme storage fixture")};document.querySelector("#theme").click();Storage.prototype.setItem=window.__themeSet');assert.equal(await evaluate('document.documentElement.dataset.theme'),'light');
 checks.push('Print remains light without changing the screen preference; a storage failure still permits the current-visit toggle');
 await evaluate('localStorage.clear()');assert.deepEqual(errors,[]);await writeFile('test-results/theme-browser-report.json',JSON.stringify({passed:true,checks,contrast,errors},null,2));console.log(JSON.stringify({passed:true,checks,contrast,errors},null,2));
}finally{ws.close();}
