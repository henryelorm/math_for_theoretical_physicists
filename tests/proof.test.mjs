import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,sources} from '../src/book/lessons.js';
import {curriculum} from '../src/book/curriculum.js';
import {cleanState} from '../src/book/logic.js';
import {quantifierModel,equivalenceRows,inductionPrefix,rootsModel,polynomialCase,cancellationCase,setMembership} from '../src/book/proof-model.js';

test('all first-module topics have full lessons, distinct assessments, written solutions and an illustration',()=>{
 for(const unit of curriculum.filter(x=>x.moduleIndex===0)){
  const l=lessons[unit.id];assert.ok(l,`Missing lesson ${unit.id}`);assert.equal(l.questions.length,4);
  assert.equal(new Set(l.questions.map(q=>q.id)).size,4);
  assert.equal(new Set(l.sections.map(s=>s.id)).size,l.sections.length);
  for(const key of l.sourceIds)assert.ok(sources[key],`Missing source ${key}`);
  const text=l.sections.map(s=>s.html).join(' ');
  assert.match(text,/data-(?:proof-)?visual=/);assert.match(text,/data-solution=/);assert.match(text,/<img /);
  assert.ok(l.reflection.length>=40);
  if(unit.id>=3){assert.ok(l.sections.length>=9);assert.ok(text.replace(/<[^>]*>/g,' ').split(/\s+/).length>=950);assert.match(text,/data-hint=/);}
 }
 assert.equal(curriculum.find(x=>x.id===13).available,false);
});
test('all 512 timetable patterns obey quantifier negation and witness rules',()=>{
 for(let mask=0;mask<512;mask++){
  const m=Array.from({length:3},(_,s)=>Array.from({length:3},(_,d)=>!!(mask&(1<<(s*3+d))))),r=quantifierModel(m);
  assert.equal(r.negatedForallExists,!r.forallExists);assert.equal(r.negatedExistsForall,!r.existsForall);
  if(r.forallExists)r.rowWitnesses.forEach((day,s)=>assert.equal(m[s][day],true));
  for(const d of r.commonDays)assert.ok(m.every(row=>row[d]));
  if(r.existsForall)assert.equal(r.forallExists,true);
 }
 assert.equal(quantifierModel([[true,false],[false,true]]).forallExists,true);
 assert.equal(quantifierModel([[true,false],[false,true]]).existsForall,false);
});
test('empty timetable domains preserve vacuous truth and existential failure',()=>{
 const noStudents=quantifierModel([],3);assert.equal(noStudents.forallExists,true);assert.equal(noStudents.existsForall,true);assert.equal(noStudents.negatedForallExists,false);
 const noDays=quantifierModel([[],[]],0);assert.equal(noDays.forallExists,false);assert.equal(noDays.existsForall,false);assert.equal(noDays.negatedForallExists,true);
 const neither=quantifierModel([],0);assert.equal(neither.forallExists,true);assert.equal(neither.existsForall,false);
});
test('equivalences agree in every assignment while converse errors have separating assignments',()=>{
 const rows=equivalenceRows();for(const r of rows){assert.equal(r.original,r.contrapositive);assert.equal(r.original,r.disjunction);assert.equal(r.converse,r.inverse);assert.equal(r.biconditional,r.original&&r.converse);}
 assert.ok(rows.some(r=>r.original!==r.converse));
});
test('a finite induction chain distinguishes a missing base from a broken transfer',()=>{
 assert.ok(inductionPrefix(true,-1).every(Boolean));assert.ok(inductionPrefix(false,-1).every(x=>!x));
 assert.deepEqual(inductionPrefix(true,3),[true,true,true,true,false,false,false,false,false]);
});
test('solution-count model distinguishes existence, uniqueness and the zero boundary',()=>{
 assert.deepEqual(rootsModel(4).roots,[-2,2]);assert.deepEqual(rootsModel(4,true).roots,[2]);assert.deepEqual(rootsModel(0).roots,[0]);
 const none=rootsModel(-1);assert.equal(none.exists,false);assert.equal(none.atMostOne,true);assert.equal(none.exactlyOne,false);
 for(const c of [-1,0,4])for(const restrict of [false,true])for(const x of rootsModel(c,restrict).roots){assert.equal(x*x,c);if(restrict)assert.ok(x>=0);}
});
test('the polynomial has forty prime outputs then a checked composite counterexample',()=>{
 for(let n=0;n<40;n++)assert.equal(polynomialCase(n).prime,true,`Input ${n}`);
 const m=polynomialCase(40);assert.equal(m.value,1681);assert.equal(m.prime,false);assert.equal(m.factor,41);assert.equal(m.other,41);
 for(let n=0;n<=45;n++){const m=polynomialCase(n);assert.equal(m.factor*m.other,m.value);}
});
test('cancellation counterexamples require true premise and false conclusion; the repair survives every displayed input',()=>{
 assert.equal(cancellationCase(0,3).counterexample,true);
 for(let a=-2;a<=2;a++)for(let b=-2;b<=3;b++){
  const m=cancellationCase(a,b);assert.equal(m.repaired,true);if(m.counterexample){assert.equal(m.premise,true);assert.equal(m.conclusion,false);assert.equal(a,0);}
 }
});
test('all eight region points have exactly the memberships shown and satisfy the set identity',()=>{
 const centres=[{x:170,y:150},{x:300,y:150},{x:235,y:245}];
 for(const a of [true,false])for(const b of [true,false])for(const c of [true,false]){
  const m=setMembership(a,b,c);assert.equal(m.left,m.right);
  assert.deepEqual(centres.map(p=>Math.hypot(m.point.x-p.x,m.point.y-p.y)<95),[a,b,c]);
 }
});
test('representative arithmetic identities and induction transfer match exact integer calculations',()=>{
 for(let n=-50;n<=50;n++){
  assert.equal((n*n)%2===0,n%2===0);assert.equal(n*(n+1)%2===0,true);
  const square=(2*n+1)**2;assert.equal(square,2*(2*n*n+2*n)+1);
 }
 for(let n=0;n<=100;n++){
  assert.equal(Array.from({length:n},(_,i)=>i+1).reduce((a,b)=>a+b,0),n*(n+1)/2);
  assert.equal(Array.from({length:n},(_,i)=>2*i+1).reduce((a,b)=>a+b,0),n*n);
 }
});
test('new lessons save independently while legacy records and first attempts survive',()=>{
 const state=cleanState({version:1,records:{1:{notes:'keep',answers:{statement:1},reviewed:true},3:{notes:'quantifiers',answers:{witness:1},firstAnswers:{witness:0}},12:{notes:'workshop'}}});
 assert.equal(state.records[1].notes,'keep');assert.equal(state.records[1].reviewed,true);assert.equal(state.records[1].firstAnswers.statement,null);
 assert.equal(state.records[3].notes,'quantifiers');assert.equal(state.records[3].firstAnswers.witness,0);assert.equal(state.records[12].notes,'workshop');
});
