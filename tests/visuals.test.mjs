import test from 'node:test';
import assert from 'node:assert/strict';
import {equilateralConstruction,pairModel,implicationCases} from '../src/book/visual-model.js';
import {evaluate} from '../src/book/logic.js';
import {readFileSync,existsSync} from 'node:fs';
import {lessons} from '../src/book/lessons.js';
test('Euclidean construction preserves equal radii for translated and rotated segments',()=>{
 for(const [a,b] of [[{x:210,y:220},{x:350,y:220}],[{x:-2,y:5},{x:4,y:9}],[{x:0,y:0},{x:0,y:8}]]){
  const m=equilateralConstruction(a,b);
  assert.ok(Math.abs(Math.hypot(m.c.x-a.x,m.c.y-a.y)-m.radius)<1e-10);
  assert.ok(Math.abs(Math.hypot(m.c.x-b.x,m.c.y-b.y)-m.radius)<1e-10);
 }
 assert.throws(()=>equilateralConstruction({x:0,y:0},{x:0,y:0}),RangeError);
});
test('every allowed pair-slider combination, including empty groups, preserves total dots',()=>{
 for(let r=0;r<=4;r++)for(let s=0;s<=4;s++){
  const m=pairModel(r,s);assert.equal(m.total,m.left+m.right);assert.equal(m.total,2*m.pairs);
 }
 assert.throws(()=>pairModel(-1,2),RangeError);assert.throws(()=>pairModel(1.5,2),RangeError);
});
test('illustrated implication tiles agree with the existing truth evaluator',()=>{
 const rows=implicationCases();assert.equal(rows.length,4);
 for(const row of rows)assert.equal(row.holds,evaluate(row.p,row.q).implies);
 assert.deepEqual(rows.filter(x=>!x.holds),[{p:true,q:false,holds:false}]);
});
test('historical images are local and have provenance and lesson alt text',()=>{
 const base=new URL('../public/assets/history/',import.meta.url);
 const {assets}=JSON.parse(readFileSync(new URL('ATTRIBUTION.json',base)));
 const html=Object.values(lessons).flatMap(l=>l.sections.map(s=>s.html)).join('');
 for(const asset of assets){assert.ok(existsSync(new URL(asset.file,base)));assert.match(asset.source,/^https:/);assert.ok(asset.licence_url);assert.ok(html.includes(asset.file));}
 for(const img of html.matchAll(/<img\b[^>]*>/g)){assert.match(img[0],/alt="[^"]+"/);assert.match(img[0],/src="assets\//);}
});

test('substitution keeps an unassigned sentence open and finds the unique true integer assignment',async()=>{
 const {substitutionModel}=await import('../src/book/visual-model.js');
 assert.equal(substitutionModel().truth,null);assert.equal(substitutionModel().left,null);
 const trueInputs=[];
 for(let x=-3;x<=13;x++){const m=substitutionModel(x);assert.equal(m.left-x,6);if(m.truth)trueInputs.push(x);}
 assert.deepEqual(trueInputs,[11]);
 assert.throws(()=>substitutionModel(2.5),RangeError);
});
test('parenthesis models match connective-by-connective evaluation for all assignments',async()=>{
 const {scopeModel}=await import('../src/book/visual-model.js');
 const different=[];
 for(const p of [true,false])for(const q of [true,false]){
  const m=scopeModel(p,q);assert.equal(m.left,!evaluate(p,q).and);assert.equal(m.right,evaluate(!p,q).and);
  if(m.left!==m.right)different.push([p,q]);
 }
 assert.deepEqual(different,[[true,false],[false,false]]);
 assert.throws(()=>scopeModel(1,false),TypeError);
});
test('vector examples distinguish scaling, direction change, and the excluded zero vector',async()=>{
 const {vectorModel}=await import('../src/book/visual-model.js');
 const axis=vectorModel('axis');assert.deepEqual(axis.av,[2,0]);assert.equal(axis.isEigenvector,true);assert.equal(axis.eigenvalue,2);
 const diagonal=vectorModel('diagonal');assert.deepEqual(diagonal.av,[2,3]);assert.equal(diagonal.isEigenvector,false);
 const zero=vectorModel('zero');assert.deepEqual(zero.av,[0,0]);assert.equal(zero.nonzero,false);assert.equal(zero.isEigenvector,false);
 assert.throws(()=>vectorModel('missing'),RangeError);
});
