// Browser QA with an isolated Chrome profile; no npm packages required.
// Start local server on 4173 and Chrome --remote-debugging-port=9228 first.
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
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
const requests=[];
const fixture=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');requests.push(url.pathname+url.search);
 if(url.pathname==='/stale'){
  res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});
  res.end('<script type="module">import {lessons} from "./lessons.js";window.staleCount=Object.keys(lessons).length;</script>');return;
 }
 if(url.pathname==='/lessons.js'&&!url.search){
  res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'public, max-age=31536000'});res.end('export const lessons={1:{},2:{}};');return;
 }
 const name=url.pathname.slice(1)||'index.html';
 if(name.includes('..')){res.writeHead(404);res.end();return;}
 try{const body=await readFile(new URL('../dist/'+name,import.meta.url));res.writeHead(200,{'Content-Type':name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':name.endsWith('.jpg')?'image/jpeg':'text/html','Cache-Control':'no-store'});res.end(body);}catch{res.writeHead(404);res.end();}
});
try{
 await mkdir('test-results',{recursive:true});await send('Runtime.discardConsoleEntries');await send('Runtime.enable');await send('Page.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:false});
 await new Promise(resolve=>fixture.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${fixture.address().port}`;
 await send('Page.navigate',{url:base+'/stale'});await waitFor('window.staleCount===2');
 await evaluate(`localStorage.setItem('foundations-mathematics-book-v1',JSON.stringify({version:1,records:{1:{notes:'Preserve these study notes',answers:{statement:1},reviewed:true,assisted:true}}}))`);
 await send('Page.navigate',{url:base+'/?v=cache-regression#lesson/3'});await waitFor('document.querySelector("#progress")?.max===12 && !!document.querySelector("[data-grid]")');
 assert.ok(requests.some(path=>/^\/assets\/index-.*\.js$/.test(path)));
 assert.equal(requests.filter(path=>path==='/lessons.js').length,1);
 checks.push('A deliberately cached old two-lesson module is bypassed by the hashed Vite bundle; Lesson 3 and all 12 authored lessons load');
 await hash('#lesson/1','!!document.querySelector("#notes")');
 assert.equal(await evaluate('document.querySelector("#notes").value'),'Preserve these study notes');assert.match(await evaluate('document.querySelector("#review-button").textContent'),/Reopen/);
 checks.push('Fresh document and asset versions preserve same-origin study notes and reviewed state');
 await evaluate('localStorage.clear()');
 const live=await fetch('http://127.0.0.1:4173/');assert.match(live.headers.get('cache-control'),/no-cache|no-store/);
 await send('Page.navigate',{url:'http://127.0.0.1:4173/?v=0.3-20261204#lesson/3'});await waitFor('document.querySelector("#progress")?.max===12 && !!document.querySelector("[data-grid]")');
 await hash('#lesson/12','!!document.querySelector("[data-set]")');assert.deepEqual(errors,[]);
 checks.push('Vite server revalidates the document and loads Lessons 3 and 12 without runtime errors');
 await writeFile('test-results/cache-browser-report.json',JSON.stringify({passed:true,checks,errors},null,2));console.log(JSON.stringify({passed:true,checks,errors},null,2));
}finally{ws.close();fixture.closeAllConnections();await new Promise(resolve=>fixture.close(resolve));}
