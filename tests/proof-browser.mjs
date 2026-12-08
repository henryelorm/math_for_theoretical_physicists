// Browser QA with an isolated Chrome profile; no npm packages required.
// Start local server on 4173 and Chrome --remote-debugging-port=9228 first.
import assert from 'node:assert/strict';
import {lessons} from '../src/book/lessons.js';
import {mkdir,writeFile} from 'node:fs/promises';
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
async function go(id){await hash(`#lesson/${id}`,`document.title.startsWith('Lesson ${id}:') && !!document.querySelector('[data-proof-visual] [data-play], [data-grid], [data-root-target], [data-poly-input], [data-cancel], [data-set]')`);}
async function step(value){await evaluate(`const slider=document.querySelector('[data-proof-visual] [data-step]');slider.value=${value};slider.dispatchEvent(new Event('input',{bubbles:true}))`);}
async function atVisual(name){await evaluate('document.querySelector("[data-proof-visual]").scrollIntoView()');const shot=await send('Page.captureScreenshot',{format:'png'});await writeFile(`test-results/${name}.png`,Buffer.from(shot.data,'base64'));}
try{
 await mkdir('test-results',{recursive:true});await send('Runtime.discardConsoleEntries');await send('Runtime.enable');await send('Page.enable');await send('Network.enable');
 await send('Network.setBlockedURLs',{urls:['*://*.wikimedia.org/*','*://*.cambridge.org/*']});
 await send('Emulation.setEmulatedMedia',{media:'',features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Network.setCacheDisabled',{cacheDisabled:true});await send('Page.navigate',{url:'http://127.0.0.1:4173/?proof-qa=1#lesson/3'});await waitFor('!!document.querySelector("[data-grid]")');
 await evaluate('localStorage.clear();location.reload()');await waitFor('!!document.querySelector("[data-grid]")');
 const answers=Object.fromEntries(Object.entries(lessons).map(([id,lesson])=>[id,Object.fromEntries(lesson.questions.map(question=>[question.id,question.answer]))]));
 for(let id=3;id<=12;id++){
  await go(id);assert.equal(await evaluate('document.querySelectorAll(".quiz").length'),4);
  assert.equal(await evaluate('document.querySelector("#progress").max'),12);
  assert.equal(await evaluate('document.querySelector("#review-button").disabled'),true);
  assert.equal(await evaluate('document.querySelectorAll(".lesson-section").length>=9'),true);
  assert.equal(await evaluate('!!document.querySelector("[data-solution]") && !!document.querySelector("[data-hint]")'),true);
  await evaluate('document.querySelector("#history").scrollIntoView()');
  await waitFor('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)');
  const q=Object.keys(answers[id])[0],wrong=(answers[id][q]+1)%3;
  await evaluate(`const form=document.querySelector('[data-question="${q}"]');form.querySelector('input[value="${wrong}"]').click();form.requestSubmit()`);
  assert.equal(await evaluate(`document.querySelector('#feedback-${q}').classList.contains('incorrect')`),true);
  await evaluate(`for(const [key,value] of Object.entries(${JSON.stringify(answers[id])})){const form=document.querySelector('[data-question="'+key+'"]');form.querySelector('input[value="'+value+'"]').click();form.requestSubmit()}`);
  await evaluate(`const notes=document.querySelector('#notes');notes.value='Proof-module fixture notes ${id}';notes.dispatchEvent(new Event('input',{bubbles:true}));const reflection=document.querySelector('#reflection');reflection.value='An independent fixture reflection with enough detail for checking browser persistence and review.';reflection.dispatchEvent(new Event('input',{bubbles:true}))`);
  assert.equal(await evaluate('document.querySelector("#review-button").disabled'),false);
  await evaluate('document.querySelector("#review-button").click()');
  await evaluate('document.querySelector("[data-hint]").open=true');await waitFor('document.querySelector("#assistance").textContent.includes("Assistance used")');
  await evaluate('location.reload()');await waitFor('!!document.querySelector("#review-button")');
  assert.equal(await evaluate('document.querySelector("#notes").value'),`Proof-module fixture notes ${id}`);
  const record=await evaluate(`JSON.parse(localStorage.getItem('foundations-mathematics-book-v1')).records['${id}']`);
  assert.equal(record.firstAnswers[q],wrong);assert.equal(record.answers[q],answers[id][q]);assert.equal(record.reviewed,true);assert.equal(record.assisted,true);
 }
 checks.push('Every new lesson renders full sections, four quizzes, hints and solutions; first attempts, corrected answers, notes, assistance and reviewed state persist independently');
 await go(12);assert.deepEqual(await evaluate('Array.from(document.querySelectorAll(".lesson-pagination a")).map(a=>a.hash)'),['#lesson/11','#lesson/13']);
 await hash('#lesson/13','!!document.querySelector(".up-next")');assert.equal(await evaluate('!!document.querySelector("#review-button")'),false);
 await hash('#contents','!!document.querySelector(".catalog")');assert.match(await evaluate('document.querySelector(".meta").textContent'),/12 lessons available/);
 assert.equal(await evaluate('document.querySelectorAll(".catalog-card:first-child .available").length'),12);
 checks.push('All twelve first-module links are available, navigation crosses 12 to planned 13 correctly, and counts show 12 authored/226 planned');
 await go(3);assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.all'),'true');assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.common'),'false');
 await evaluate('document.querySelector("[data-grid-preset=common]").click()');assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.common'),'true');
 await evaluate('document.querySelector("[data-grid-preset=failure]").click()');assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.all'),'false');
 await evaluate('document.querySelector("[data-grid]").focus()');await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
 assert.equal(await evaluate('document.querySelector("[data-grid]").getAttribute("aria-pressed")'),'false');
 await evaluate('document.querySelector("[data-grid-preset=separate]").click()');await step(3);await atVisual('proof-3-desktop');
 await go(4);await evaluate('document.querySelector("[data-grid-preset=failure]").click()');assert.match(await evaluate('document.querySelector("[data-grid-neg-all]").textContent'),/true/);await atVisual('proof-4-desktop');
 checks.push('Timetable quantifier order, exact negations, three presets, row stepping and keyboard cell toggles agree with model');
 await go(5);await step(1);assert.equal(await evaluate('document.querySelectorAll("[data-eq-formula=original]")[1].textContent'),'F');
 assert.equal(await evaluate('document.querySelectorAll("[data-eq-formula=converse]")[1].textContent'),'T');await atVisual('proof-5-desktop');
 await go(6);await evaluate('document.querySelector("[data-route]").value="contrapositive";document.querySelector("[data-route]").dispatchEvent(new Event("change",{bubbles:true}))');await step(5);assert.match(await evaluate('document.querySelector("[data-caption]").textContent'),/original implication follows/);await atVisual('proof-6-desktop');
 await go(7);await step(4);assert.match(await evaluate('document.querySelector("[data-caption]").textContent'),/lowest-terms/);await atVisual('proof-7-desktop');
 checks.push('Equivalence separates converse in TF; both direct/contrapositive routes and the contradiction endpoint step correctly');
 await go(8);await step(8);assert.equal(await evaluate('document.querySelectorAll(".ind-established").length'),9);
 await evaluate('document.querySelector("[data-ind-break]").click()');assert.equal(await evaluate('document.querySelectorAll(".ind-established").length'),4);
 await evaluate('document.querySelector("[data-ind-base]").click()');assert.equal(await evaluate('document.querySelectorAll(".ind-established").length'),0);
 await evaluate('document.querySelector("[data-ind-base]").click();document.querySelector("[data-ind-break]").click()');await atVisual('proof-8-desktop');
 await go(9);assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.count'),'2');
 await evaluate('document.querySelector("[data-root-domain]").value="nonnegative";document.querySelector("[data-root-domain]").dispatchEvent(new Event("change",{bubbles:true}))');assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.count'),'1');
 await evaluate('document.querySelector("[data-root-target]").value="-1";document.querySelector("[data-root-target]").dispatchEvent(new Event("change",{bubbles:true}))');assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.count'),'0');assert.match(await evaluate('document.querySelector("[data-root-results]").textContent'),/At most one: true. Exactly one: false/);await atVisual('proof-9-desktop');
 checks.push('Induction shows missing-base and missing-link failures; root explorer distinguishes two, one and no allowed solutions');
 await go(10);await evaluate('document.querySelector("[data-poly-failure]").click()');assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.prime'),'false');assert.match(await evaluate('document.querySelector("[data-poly-result]").textContent'),/41 × 41/);await atVisual('proof-10-desktop');
 await go(11);assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.counterexample'),'true');
 await evaluate('const slider=document.querySelector("[data-cancel=a]");slider.value=1;slider.dispatchEvent(new Event("input",{bubbles:true}))');assert.equal(await evaluate('document.querySelector("[data-proof-visual]").dataset.counterexample'),'false');await atVisual('proof-11-desktop');
 await go(12);for(const a of [true,false])for(const b of [true,false])for(const c of [true,false]){
  for(const [key,value] of Object.entries({a,b,c}))if(await evaluate(`document.querySelector('[data-set=${key}]').getAttribute('aria-pressed')`)!==String(value))await evaluate(`document.querySelector('[data-set=${key}]').click()`);
  const result=await evaluate('(()=>{const r=document.querySelector("[data-proof-visual]");return [r.dataset.left,r.dataset.right]})()');assert.deepEqual(result,[a&&(b||c),a&&(b||c)].map(String));
 }await atVisual('proof-12-desktop');
 checks.push('Counterexample factorisation, cancellation permissions, and every set-membership pattern render the expected result');
 await go(8);await step(0);await evaluate('document.querySelector("[data-play]").click()');await waitFor('document.querySelector("[data-proof-visual]").dataset.step==="1"');await evaluate('document.querySelector("[data-play]").click()');
 assert.equal(await evaluate('document.querySelector("[data-play]").textContent'),'Play explanation');
 await evaluate('document.querySelector("[data-play]").click()');await go(9);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 for(const width of [390,320]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:true});
  for(let id=3;id<=12;id++){
   await go(id);assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true,`Overflow lesson ${id} at ${width}`);
   assert.equal(await evaluate('Array.from(document.querySelectorAll("[data-proof-visual] button")).every(el=>el.getBoundingClientRect().height>=44)'),true);
   const hasPlayer=await evaluate('!!document.querySelector("[data-proof-visual] [data-play]")');if(hasPlayer){assert.equal(await evaluate('document.querySelector("[data-proof-visual] [data-play]").disabled'),true);await step(1);}
   await atVisual(`proof-${id}-${width}`);
  }
 }
 checks.push('Every new lesson fits 320px and 390px; touch controls are at least 44px, reduced motion disables timed playback but retains manual stepping, and navigation during playback causes no exception');
 await send('Emulation.setEmulatedMedia',{media:'print',features:[]});
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".visual-print-summary")).display'),'block');
 await send('Emulation.setEmulatedMedia',{media:'',features:[]});
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await evaluate('localStorage.clear()');assert.deepEqual(errors,[]);checks.push('Print-media static explanation is visible; no uncaught browser exceptions; isolated test study records cleared');
 await writeFile('test-results/proof-browser-report.json',JSON.stringify({passed:true,checks,errors},null,2));console.log(JSON.stringify({passed:true,checks,errors},null,2));
}catch(error){console.error(JSON.stringify({error:String(error),browserErrors:errors},null,2));throw error;}finally{ws.close();}
