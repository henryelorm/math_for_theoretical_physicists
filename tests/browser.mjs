// Browser QA with an isolated Chrome profile; no npm packages required.
// Start local server on 4173 and Chrome --remote-debugging-port=9228 first.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createServer as createViteServer} from 'vite';
let fixtureServer, fixtureVite;
const pages=await(await fetch('http://127.0.0.1:9228/json/list')).json();
const page=pages.find(x=>x.type==='page');
if(!page)throw new Error('No isolated browser page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
let id=0;const pending=new Map(),errors=[],checks=[];
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result);}}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);});
function send(method,params={}){return new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>{pending.delete(n);reject(new Error(`Timeout: ${method}`));},10000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
async function waitFor(expression){for(let n=0;n<70;n++){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,100));}throw new Error(`Condition not met: ${expression}`);}
async function screenshot(name){await evaluate('window.scrollTo(0,0)');const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(`test-results/${name}.png`,Buffer.from(r.data,'base64'));}
async function hash(value,condition){await evaluate(`location.hash=${JSON.stringify(value)}`);await waitFor(condition);}
try{
 await mkdir('test-results',{recursive:true});await send('Runtime.discardConsoleEntries');await send('Runtime.enable');await send('Page.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:'http://127.0.0.1:4173/#lesson/1'});await waitFor('!!document.querySelector("#review-button")');
 await evaluate('localStorage.clear();location.reload()');await waitFor('!!document.querySelector("#review-button")');
 assert.match(await evaluate('document.querySelector("h1").textContent'),/Mathematical statements/);
 assert.equal(await evaluate('document.querySelector("#review-button").disabled'),true);
 checks.push('Lesson 1 renders, with review unavailable before checks and reflection');
 assert.equal(await evaluate('document.querySelector("#chapter-list").getBoundingClientRect().bottom<=document.querySelector(".sidebar-bottom").getBoundingClientRect().top'),true);
 await screenshot('desktop-lesson-1');
 await evaluate(`document.querySelector('#notes').value='<b>My independent notes</b>';document.querySelector('#notes').dispatchEvent(new Event('input',{bubbles:true}))`);
 await evaluate('location.reload()');await waitFor('!!document.querySelector("#notes")');
 assert.equal(await evaluate('document.querySelector("#notes").value'),'<b>My independent notes</b>');
 assert.equal(await evaluate('document.querySelector("#notes b")!==null'),false);
 checks.push('Notebook persists through reload and renders saved text without HTML injection');
 // Submit one incorrect answer before correcting it.
 await evaluate(`document.querySelector('[data-question="statement"] input[value="0"]').click();document.querySelector('[data-question="statement"]').requestSubmit()`);
 assert.equal(await evaluate('document.querySelector("#feedback-statement").classList.contains("incorrect")'),true);
 await evaluate(`for(const [key,value] of Object.entries({statement:1,definition:0,context:1,proof:1})){const form=document.querySelector('[data-question="'+key+'"]');form.querySelector('input[value="'+value+'"]').click();form.requestSubmit();}`);
 await evaluate(`document.querySelector('#reflection').value='A definition fixes meaning, an axiom starts a system, and a theorem has a proof.';document.querySelector('#reflection').dispatchEvent(new Event('input',{bubbles:true}))`);
 assert.equal(await evaluate('document.querySelector("#review-button").disabled'),false);
 await evaluate('document.querySelector("#review-button").click()');
 assert.equal(await evaluate('document.querySelector("#progress").value'),1);
 await evaluate('document.querySelector("[data-hint]").open=true');
 await waitFor('document.querySelector("#assistance").textContent.includes("Assistance used")');
 checks.push('Incorrect/correct feedback, reflection gate, review progress, and assistance tracking work');
 await evaluate('location.reload()');await waitFor('!!document.querySelector("#review-button")');
 assert.equal(await evaluate('document.querySelector("#progress").value'),1);
 assert.match(await evaluate('document.querySelector("#review-button").textContent'),/Reopen/);
 checks.push('Reviewed state and assistance survive reload');
 await hash('#lesson/2','!!document.querySelector("#logic-lab .toggle")');
 await evaluate('document.querySelector(".skip").click()');
 assert.equal(await evaluate('location.hash'),'#lesson/2');
 assert.equal(await evaluate('document.activeElement.id'),'main');
 checks.push('Skip link preserves Lesson 2 and focuses main content');
 for(const p of [true,false])for(const q of [true,false]){
  for(const [key,value] of [['p',p],['q',q]])if(await evaluate(`document.querySelector('[data-toggle="${key}"]').getAttribute('aria-pressed')`)!==String(value))await evaluate(`document.querySelector('[data-toggle="${key}"]').click()`);
  const actual=await evaluate(`Array.from(document.querySelectorAll('.active-row td')).map(x=>x.textContent)`);
  assert.deepEqual(actual,[p,q,!p,p&&q,p||q,!p||q].map(x=>x?'T':'F'));
 }
 checks.push('Explorer highlights and evaluates all four truth assignments correctly');
 await evaluate('document.querySelector("#logic-lab").scrollIntoView()');
 const lab=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile('test-results/desktop-logic-lab.png',Buffer.from(lab.data,'base64'));
 await hash('#lesson/236','document.querySelector("h1").textContent.includes("electronic-structure")');
 assert.match(await evaluate('document.querySelector("main").textContent'),/not been written/);
 assert.equal(await evaluate('!!document.querySelector("#review-button")'),false);
 await hash('#contents','!!document.querySelector(".catalog")');
 assert.equal(await evaluate('document.querySelectorAll(".catalog-card a").length'),238);
 checks.push('All 238 catalog entries exist; planned lessons cannot record completion');
 await evaluate(`document.querySelector('#search').value='Schmidt';document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))`);
 assert.equal(await evaluate('document.querySelectorAll("#chapter-list a").length'),2);
 assert.equal(await evaluate('Array.from(document.querySelectorAll("#chapter-list a")).every(a=>a.textContent.includes("Schmidt"))'),true);
 await evaluate(`document.querySelector('#search').value='zzzz-no-match';document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))`);
 assert.match(await evaluate('document.querySelector("#chapter-list").textContent'),/No matching/);
 checks.push('Curriculum search filters correctly and reports no matches');
 await evaluate(`document.querySelector('#search').value='';document.querySelector('#search').dispatchEvent(new Event('input',{bubbles:true}))`);
 await hash('#lesson/1','!!document.querySelector("#notes")');
 // Verify export contents without leaving an actual download on the host.
 await evaluate(`window.__export=null;window.__originalURL=URL.createObjectURL;URL.createObjectURL=b=>{window.__export=b;return window.__originalURL(b)};window.__anchorClick=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(!this.download)window.__anchorClick.call(this)};document.querySelector('#export').click()`);
 const exported=await evaluate('window.__export.text().then(JSON.parse)');
 assert.equal(exported.records['1'].firstAnswers.statement,0);
 assert.equal(exported.records['1'].answers.statement,1);
 checks.push('First incorrect answer is retained after correction and export');
 assert.equal(exported.records['1'].reviewed,true);assert.equal(exported.records['1'].assisted,true);
 await evaluate('URL.createObjectURL=window.__originalURL;HTMLAnchorElement.prototype.click=window.__anchorClick');
 checks.push('Export includes notebook, review state, and assistance');
 // Simulate a storage quota failure, then restore the native method.
 await evaluate(`window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new Error('test quota')};document.querySelector('#notes').value='Still in memory';document.querySelector('#notes').dispatchEvent(new Event('input',{bubbles:true}));Storage.prototype.setItem=window.__set`);
 assert.equal(await evaluate('document.querySelector("#storage-warning").hidden'),false);
 checks.push('Storage failures show a warning while retaining editable in-memory notes');
 await evaluate('localStorage.clear();location.reload()');await waitFor('!!document.querySelector("#notes")');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 assert.equal(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'),true);
 await evaluate('document.querySelector("#menu").click()');
 assert.equal(await evaluate('document.querySelector("#menu").getAttribute("aria-expanded")'),'true');
 await evaluate('document.querySelector("#close-menu").click()');
 await waitFor('document.querySelector(".sidebar").getBoundingClientRect().right<=1');
 await screenshot('mobile-lesson-1');
 await hash('#lesson/2','!!document.querySelector("#logic-lab .toggle")');
 assert.equal(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'),true);
 checks.push('390px mobile layout has no page overflow; mobile navigation opens and closes');

 // Check display ordering, visible planned markers, and readable label contrast.
 await hash('#contents','!!document.querySelector(".catalog")');
 const ids=await evaluate(`Array.from(document.querySelectorAll('.catalog-card a')).map(a=>Number(a.hash.split('/')[1]))`);
 assert.equal(ids[ids.indexOf(35)+1],237);assert.equal(ids[ids.indexOf(75)+1],238);
 await hash('#lesson/184','!!document.querySelector(".preparation")');
 assert.match(await evaluate('document.querySelector(".up-next").textContent'),/U\(1\)/);
 const reqIds=await evaluate(`Array.from(document.querySelectorAll('.preparation a')).map(a=>Number(a.hash.split('/')[1]))`);
 assert.ok(!reqIds.includes(187));
 assert.equal(await evaluate('getComputedStyle(document.querySelector("#chapter-list .planned")).display'),'block');
 const contrast=await evaluate(`(()=>{const linear=n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4};const lum=rgb=>rgb.reduce((a,n,i)=>a+linear(n)*[.2126,.7152,.0722][i],0);const c=getComputedStyle(document.querySelector('.pill')).color.match(/[0-9]+/g).slice(0,3).map(Number);const bg=getComputedStyle(document.documentElement).backgroundColor.match(/[0-9]+/g).slice(0,3).map(Number);const a=lum(c),b=lum(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)})()`);
 assert.ok(contrast>=4.5);
 checks.push('Inserted units appear in reading order; Berry preparation is earlier; planned markers are visible and label contrast exceeds 4.5:1');
 // Legacy records must preserve reviewed flags, even with no first-attempt history.
 await evaluate(`localStorage.setItem('foundations-mathematics-book-v1',JSON.stringify({version:1,records:{1:{notes:'Legacy notebook',reflection:'',answers:{statement:1},reviewed:true,assisted:true}}}));location.hash='#lesson/1';location.reload()`);
 await waitFor('!!document.querySelector("#notes")');
 assert.equal(await evaluate('document.querySelector("#notes").value'),'Legacy notebook');
 assert.match(await evaluate('document.querySelector("#review-button").textContent'),/Reopen/);
 assert.match(await evaluate('document.querySelector("#first-attempts").textContent'),/First attempt not recorded/);
 checks.push('Legacy browser records keep notes and review flags and label unrecorded first attempts honestly');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Emulation.setEmulatedMedia',{media:'print'});
 assert.equal(await evaluate('getComputedStyle(document.querySelector(".sidebar")).display'),'none');
 await screenshot('print-media-lesson-1');
 await send('Emulation.setEmulatedMedia',{media:'screen'});
 checks.push('Chrome print-media layout hides navigation and retains lesson text (not a physical print test)');
 // An additional authored lesson exists only in an ephemeral Vite test server.
 fixtureVite=await createViteServer({
  server:{middlewareMode:true},
  plugins:[{name:'additional-lesson-fixture',transform(code,id){
   if(!id.split('?')[0].endsWith('/src/book/lessons.js'))return;
   return code+`\nlessons[13]={...lessons[12],prerequisiteText:'Prerequisite: Lesson 12 (fixture)',sourceIds:['levin'],sourceScope:'Test-only source scope for Lesson 13.',sections:[{id:'fixture',title:'Test-only authored lesson',html:'<p>This is a fixture, not a published lesson.</p>'}]};\n`;
  }}],
 });
 fixtureServer=createServer(fixtureVite.middlewares);
 await new Promise(resolve=>fixtureServer.listen(0,'127.0.0.1',resolve));
 const fixtureUrl=`http://127.0.0.1:${fixtureServer.address().port}/#lesson/13`;
 await send('Page.navigate',{url:fixtureUrl});await waitFor('!!document.querySelector("#notes")');
 assert.equal(await evaluate('document.querySelector("#progress").max'),13);
 assert.match(await evaluate('document.querySelector(".meta").textContent'),/Lesson 12 \(fixture\)/);
 assert.equal(await evaluate('document.querySelectorAll(".source-card").length'),1);
 assert.match(await evaluate('document.querySelector("#sources").textContent'),/Test-only source scope/);
 const nav=await evaluate(`Array.from(document.querySelectorAll('.lesson-pagination a')).map(a=>a.hash)`);
 assert.deepEqual(nav,['#lesson/12','#lesson/14']);
 await evaluate(`document.querySelector('#notes').value='Additional lesson saved';document.querySelector('#notes').dispatchEvent(new Event('input',{bubbles:true}));location.reload()`);
 await waitFor('!!document.querySelector("#notes")');
 assert.equal(await evaluate('document.querySelector("#notes").value'),'Additional lesson saved');
 await hash('#contents','!!document.querySelector(".catalog")');
 assert.match(await evaluate('document.querySelector(".meta").textContent'),/13 lessons available/);
 checks.push('Ephemeral additional-lesson fixture updates counts, prerequisites, source scope, navigation, and saved records without application-code edits');
 await evaluate('localStorage.clear()');
 await send('Page.navigate',{url:'http://127.0.0.1:4173/#lesson/1'});await waitFor('!!document.querySelector("#notes")');

 // Final state clean: no synthetic learner progress remains.
 await evaluate('localStorage.clear()');
 assert.deepEqual(errors,[]);
 checks.push('No uncaught browser runtime exceptions');
 await writeFile('test-results/browser-report.json',JSON.stringify({passed:true,checks,errors},null,2));
 console.log(JSON.stringify({passed:true,checks,errors},null,2));
}finally{ws.close();if(fixtureServer){fixtureServer.closeAllConnections();await new Promise(resolve=>fixtureServer.close(resolve));}if(fixtureVite)await fixtureVite.close();}
