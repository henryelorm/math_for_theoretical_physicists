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
try {
 await mkdir('test-results',{recursive:true});await send('Runtime.discardConsoleEntries');await send('Runtime.enable');await send('Page.enable');await send('Network.enable');
 await send('Network.setBlockedURLs',{urls:['*://*.wikimedia.org/*','*://*.cambridge.org/*']});
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'http://127.0.0.1:4173/#lesson/1'});
 await send('Page.reload',{ignoreCache:true});
 await waitFor('document.querySelectorAll("[data-visual]").length===4 && !!document.querySelector("[data-play]")');
 await waitFor('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)');
 assert.equal(await evaluate('Array.from(document.images).every(i=>new URL(i.src).origin===location.origin)'),true);
 assert.equal(await evaluate('!!document.querySelector(".is-playing")'),false);
 await evaluate('document.querySelector(".history-gallery").scrollIntoView()');
 let shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('test-results/visual-history-desktop.png',Buffer.from(shot.data,'base64'));
 checks.push('Historical pictures load from local assets with external image hosts blocked; no animation starts automatically');
 await evaluate('document.querySelector("[data-visual=construction] [data-play]").click()');
 await waitFor('document.querySelector("[data-visual=construction]").dataset.step==="1"');
 await evaluate('document.querySelector("[data-visual=construction] [data-play]").click()');
 assert.equal(await evaluate('document.querySelector("[data-visual=construction] [data-play]").textContent'),'Play explanation');
 const paused=await evaluate('document.querySelector("[data-visual=construction]").dataset.step');
 assert.equal(await evaluate('(()=>{const radius=document.querySelector("[data-visual=construction] svg g line");return radius.y1.baseVal.value===radius.y2.baseVal.value&&radius.x2.baseVal.value<radius.x1.baseVal.value})()'),true);
 assert.match(await evaluate('document.querySelector("[data-visual=construction] svg").getAttribute("aria-label")'),/circle centred at A/);
 await new Promise(r=>setTimeout(r,2800));
 assert.equal(await evaluate('document.querySelector("[data-visual=construction]").dataset.step'),paused);
 await evaluate('const slider=document.querySelector("[data-visual=construction] [data-step]");slider.value=4;slider.dispatchEvent(new Event("input",{bubbles:true}))');
 assert.equal(await evaluate('document.querySelectorAll("[data-visual=construction] .is-visible").length'),4);
 assert.equal(await evaluate('document.querySelector("[data-visual=construction] [data-play]").textContent'),'Replay explanation');
 await evaluate('document.querySelector("[data-visual=construction]").scrollIntoView()');
 shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('test-results/visual-construction-desktop.png',Buffer.from(shot.data,'base64'));
 await evaluate('document.querySelector("[data-visual=construction] [data-play]").click()');
 assert.equal(await evaluate('document.querySelector("[data-visual=construction]").dataset.step'),'0');
 await evaluate('document.querySelector("[data-visual=construction] [data-play]").click()');
 await evaluate('document.querySelector("[data-visual=construction] [data-step]").focus()');
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
 assert.equal(await evaluate('document.querySelector("[data-visual=construction]").dataset.step'),'1');
 checks.push('Construction play advances, pause remains paused, replay resets, final geometry appears, and keyboard slider advances');
 await evaluate('const slider=document.querySelector("[data-visual=pairs] [data-step]");slider.value=2;slider.dispatchEvent(new Event("input",{bubbles:true}))');
 for(let r=0;r<=4;r++)for(let s=0;s<=4;s++){
  await evaluate(`for(const [key,value] of Object.entries({r:${r},s:${s}})){const slider=document.querySelector('[data-pairs="'+key+'"]');slider.value=value;slider.dispatchEvent(new Event('input',{bubbles:true}));}`);
  assert.equal(await evaluate('document.querySelectorAll("[data-visual=pairs] [data-pair] circle").length'),2*(r+s));
  assert.equal(await evaluate('document.querySelector("[data-equation]").textContent'),`${2*r} + ${2*s} = 2 × (${r} + ${s}) = ${2*(r+s)}`);
 }
 await evaluate('for(const key of ["r","s"]){const slider=document.querySelector(`[data-pairs="${key}"]`);slider.value=key==="r"?3:2;slider.dispatchEvent(new Event("input",{bubbles:true}))}');
 await evaluate('document.querySelector("[data-visual=pairs]").scrollIntoView()');
 shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('test-results/visual-pairs-desktop.png',Buffer.from(shot.data,'base64'));
 checks.push('All 25 pair-slider combinations conserve dots and agree with the displayed algebra, including zero and maximum groups');
 await evaluate('document.querySelector("[data-visual=construction] [data-play]").click()');
 await hash('#lesson/2','!!document.querySelector("[data-visual=implication] [data-play]")');
 await waitFor('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)');
 for(const p of [true,false])for(const q of [true,false]){
  for(const [key,value] of [['p',p],['q',q]])if(await evaluate(`document.querySelector('[data-toggle="${key}"]').getAttribute('aria-pressed')`)!==String(value))await evaluate(`document.querySelector('[data-toggle="${key}"]').click()`);
  assert.deepEqual(await evaluate('Array.from(document.querySelectorAll("[data-rule]")).map(el=>el.dataset.value)'),[p&&q,p||q,!p||q].map(String));
 }
 for(let step=0;step<4;step++){
  await evaluate(`const slider=document.querySelector('[data-visual=implication] [data-step]');slider.value=${step};slider.dispatchEvent(new Event('input',{bubbles:true}))`);
  assert.equal(await evaluate('document.querySelector(".case-active").dataset.case'),String(step));
 }
 assert.equal(await evaluate('document.querySelectorAll(".case-tile[data-holds=false]").length'),1);
 await evaluate('document.querySelector(".logic-picture").scrollIntoView()');
 shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('test-results/visual-logic-desktop.png',Buffer.from(shot.data,'base64'));
 checks.push('All four P/Q assignments update AND, inclusive OR, and implication pictures consistently; four implication steps highlight exactly one failing tile');
 await evaluate('document.querySelector("[data-visual=implication] [data-play]").click()');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await waitFor('document.querySelector("[data-visual=implication] [data-play]").disabled');
 assert.equal(await evaluate('!!document.querySelector(".is-playing")'),false);
 await evaluate('document.querySelector("[data-visual=implication] [data-next]").click()');
 assert.equal(await evaluate('document.querySelector("[data-visual=implication]").dataset.step'),'1');
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".case-tile")).transitionDuration'),'0s');
 for(const width of [390,320]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:true});
  for(const lesson of [1,2]){
   await hash(`#lesson/${lesson}`,lesson===1?'!!document.querySelector("[data-visual=pairs] [data-play]")':'!!document.querySelector("[data-visual=implication] [data-play]")');
   await waitFor('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)');
   assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
   assert.equal(await evaluate('Array.from(document.querySelectorAll(".visual-controls button")).every(el=>el.getBoundingClientRect().height>=44)'),true);
   await evaluate(`document.querySelector('${lesson===1?'[data-visual=pairs]':'[data-visual=implication]'}').scrollIntoView()`);
   shot=await send('Page.captureScreenshot',{format:'png'});await writeFile(`test-results/visual-lesson-${lesson}-${width}.png`,Buffer.from(shot.data,'base64'));
  }
 }
 checks.push('Reduced motion stops playback, disables timed play, preserves step controls, and removes transitions; both lessons fit 390px and 320px with 44px buttons');
 await hash('#lesson/1','!!document.querySelector("[data-visual=construction] [data-play]")');
 await send('Emulation.setEmulatedMedia',{media:'print',features:[]});
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".visual-controls")).display'),'none');
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".visual-print-summary")).display'),'block');
 assert.equal(await evaluate('Array.from(document.querySelectorAll(".construction-reveal")).every(el=>getComputedStyle(el).opacity==="1")'),true);
 checks.push('Print media shows complete construction and static explanations, with playback controls hidden');
 await send('Emulation.setEmulatedMedia',{media:'',features:[]});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await hash('#lesson/1','!!document.querySelector("[data-visual=vectors] [data-play]")');
 assert.equal(await evaluate('document.querySelector("[data-visual=substitution]").dataset.assignment'),'open');
 for(const x of [-3,0,10,11,13]){
  await evaluate(`const slider=document.querySelector('[data-substitute]');slider.value=${x};slider.dispatchEvent(new Event('input',{bubbles:true}))`);
  assert.equal(await evaluate('document.querySelector("[data-sub-sum]").textContent'),String(x+6));
  assert.equal(await evaluate('document.querySelector("[data-sub-truth]").textContent'),x===11?'True statement':'False statement');
 }
 await evaluate('document.querySelector("[data-clear-x]").click()');
 assert.equal(await evaluate('document.querySelector("[data-sub-truth]").textContent'),'Open sentence');
 await evaluate('document.querySelector("[data-use-candidate]").click()');
 assert.equal(await evaluate('document.querySelector("[data-slot]").textContent'),'13');
 checks.push('Substitution moves between open, true, and false sentences, including zero/negative values and clearing an assignment');
 for(const example of ['axis','diagonal','zero']){
  await evaluate(`const select=document.querySelector('[data-vector-example]');select.value='${example}';select.dispatchEvent(new Event('change',{bubbles:true}));const slider=document.querySelector('[data-visual=vectors] [data-step]');slider.value=2;slider.dispatchEvent(new Event('input',{bubbles:true}))`);
  assert.match(await evaluate('document.querySelector("[data-visual=vectors] [data-caption]").textContent'),example==='axis'?/eigenvalue 2/:example==='diagonal'?/not an eigenvector/:/excludes the zero vector/);
  assert.equal(await evaluate('document.querySelector("[data-input-vector]").getAttribute("d")===""'),example==='zero');
 }
 await evaluate('document.querySelector("[data-visual=vectors]").scrollIntoView()');
 shot=await send('Page.captureScreenshot',{format:'png'});await writeFile('test-results/expanded-vector-desktop.png',Buffer.from(shot.data,'base64'));
 checks.push('All three vector inputs give the expected output and distinguish eigenvector, non-eigenvector, and zero');
 await hash('#lesson/2','!!document.querySelector("[data-visual=scope] [data-play]")');
 assert.equal(await evaluate('document.querySelector("[data-scope-left]").textContent'),'?');
 for(const p of [true,false])for(const q of [true,false]){
  for(const [key,value] of [['p',p],['q',q]])if(await evaluate(`document.querySelector('[data-scope-input="${key}"]').getAttribute('aria-pressed')`)!==String(value))await evaluate(`document.querySelector('[data-scope-input="${key}"]').click()`);
  await evaluate('const slider=document.querySelector("[data-visual=scope] [data-step]");slider.value=1;slider.dispatchEvent(new Event("input",{bubbles:true}))');
  assert.equal(await evaluate('document.querySelectorAll(".scope-highlight").length'),2);
  await evaluate('const slider=document.querySelector("[data-visual=scope] [data-step]");slider.value=2;slider.dispatchEvent(new Event("input",{bubbles:true}))');
  assert.equal(await evaluate('document.querySelector("[data-scope-left]").textContent'),!(p&&q)?'T':'F');
  assert.equal(await evaluate('document.querySelector("[data-scope-right]").textContent'),(!p&&q)?'T':'F');
 }
 checks.push('All four parenthesis assignments evaluate inner groups before outer connectives with correct distinct results');
 for(const width of [390,320]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:true});
  for(const lesson of [1,2]){
   await hash(`#lesson/${lesson}`,lesson===1?'!!document.querySelector("[data-visual=substitution]")':'!!document.querySelector("[data-visual=scope] [data-play]")');
   assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
   for(const visual of lesson===1?['substitution','vectors']:['scope']){
    await evaluate(`document.querySelector('[data-visual="${visual}"]').scrollIntoView()`);
    shot=await send('Page.captureScreenshot',{format:'png'});await writeFile(`test-results/expanded-${visual}-${width}.png`,Buffer.from(shot.data,'base64'));
   }
  }
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await waitFor('document.querySelector("[data-visual=scope] [data-play]").disabled');
 await evaluate('const slider=document.querySelector("[data-visual=scope] [data-step]");slider.value=2;slider.dispatchEvent(new Event("input",{bubbles:true}))');
 assert.equal(await evaluate('document.querySelectorAll(".scope-visible").length'),4);
 checks.push('Expanded lessons and new diagrams fit 320px/390px; new animated explanations retain manual steps under reduced motion');
 await send('Emulation.setEmulatedMedia',{media:'print',features:[]});
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".scope-stage")).visibility'),'visible');
 await send('Emulation.setEmulatedMedia',{media:'',features:[]});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 assert.deepEqual(errors,[]);checks.push('No uncaught browser exceptions, including after navigating away during playback');
 await writeFile('test-results/visual-browser-report.json',JSON.stringify({passed:true,checks,errors},null,2));
 console.log(JSON.stringify({passed:true,checks,errors},null,2));
}finally{ws.close();}
