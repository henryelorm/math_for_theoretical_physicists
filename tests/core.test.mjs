import test from 'node:test';
import {readFileSync} from 'node:fs';
import {bookModel,neighbours} from '../src/book/book-model.js';
import assert from 'node:assert/strict';
import {curriculum,buildCurriculum} from '../src/book/curriculum.js';
import {lessons} from '../src/book/lessons.js';
import {evaluate,reviewReady,cleanState,recordAnswer} from '../src/book/logic.js';

test('curriculum preserves all original stable IDs and the complete first module is authored',()=>{
 assert.equal(curriculum.length,238);
 const original=JSON.parse(readFileSync(new URL('./fixtures/original-lesson-ids.json',import.meta.url)));
 for(const [id,title] of Object.entries(original))assert.equal(curriculum.find(l=>l.id===Number(id)).title,title);
 assert.deepEqual([...curriculum.map(l=>l.id)].sort((a,b)=>a-b),Array.from({length:238},(_,i)=>i+1));
 assert.deepEqual(curriculum.filter(l=>l.available).map(l=>l.id),Array.from({length:12},(_,i)=>i+1));
 assert.deepEqual(Object.keys(lessons),Array.from({length:12},(_,i)=>String(i+1)));
 assert.equal(curriculum.find(l=>l.id===169).module,'Advanced quantum theory and quantum information');
 assert.equal(curriculum.find(l=>l.id===236).title,'Rigorous electronic-structure theory and selected research problems');
});
test('truth table implements inclusive disjunction and all implication cases',()=>{
 const cases=[
  [true,true,{not:false,and:true,or:true,implies:true}],
  [true,false,{not:false,and:false,or:true,implies:false}],
  [false,true,{not:true,and:false,or:true,implies:true}],
  [false,false,{not:true,and:false,or:false,implies:true}]
 ];
 for(const [p,q,expected] of cases)assert.deepEqual(evaluate(p,q),expected);
 assert.throws(()=>evaluate(1,false),TypeError);
});
test('review requires all correct checks and a written reflection',()=>{
 for(const l of Object.values(lessons)){
  const r={answers:Object.fromEntries(l.questions.map(q=>[q.id,q.answer])),reflection:'An original explanation with enough detail to record reasoning.'};
  assert.equal(reviewReady(l,r),true);
  assert.equal(reviewReady(l,{...r,reflection:'short'}),false);
  assert.equal(reviewReady(l,{...r,answers:{}}),false);
  for(const q of l.questions)assert.ok(q.answer>=0&&q.answer<q.options.length);
 }
});
test('saved state rejects unrelated versions and keeps learner notes as plain strings',()=>{
 assert.deepEqual(cleanState({version:99,records:{}}),{version:1,records:{}});
 const s=cleanState({version:1,records:{1:{notes:'<script>test</script>',reflection:10,answers:{x:'0',y:1},assisted:true},13:{reviewed:true}}});
 assert.equal(s.records[1].notes,'<script>test</script>');
 assert.equal(s.records[1].reflection,'');
 assert.deepEqual(s.records[1].answers,{y:1});
 assert.equal(s.records[13],undefined);
});

test('inserted units and prerequisites respect reading order',()=>{
 const ids=curriculum.map(l=>l.id);
 assert.equal(ids[ids.indexOf(35)+1],237);
 assert.equal(ids[ids.indexOf(237)+1],36);
 assert.equal(ids[ids.indexOf(75)+1],238);
 const byId=new Map(curriculum.map(l=>[l.id,l]));
 for(const unit of curriculum){
  assert.equal(unit.order,ids.indexOf(unit.id)+1);
  for(const id of [...unit.requires,...unit.recommended]){
   assert.ok(byId.has(id),`Missing prerequisite ${id}`);
   assert.ok(byId.get(id).order<unit.order,`Out-of-order dependency ${unit.id} -> ${id}`);
  }
 }
 const berry=byId.get(184);assert.match(berry.scope,/U\(1\)/);
 assert.ok(!berry.requires.some(id=>[187,199,217].includes(id)));
 assert.ok(byId.get(151).requires.includes(238));
});
test('a later authored lesson automatically changes counts, navigation, and saved-state acceptance',()=>{
 const authored={...lessons,13:{...lessons[12],prerequisiteText:'Prerequisite: Lesson 12'}};
 const model=bookModel(buildCurriculum(authored));
 assert.equal(model.authored.length,13);assert.equal(model.planned,225);
 assert.equal(neighbours(model.ordered,13).previous.id,12);
 assert.equal(neighbours(model.ordered,13).next.id,14);
 assert.equal(neighbours(model.ordered,35).next.id,237);
 assert.equal(neighbours(model.ordered,237).next.id,36);
 assert.equal(cleanState({version:1,records:{13:{notes:'new'}}},authored).records[13].notes,'new');
});
test('legacy migration preserves saved answers, reviewed state, notes, and assistance without inventing first answers',()=>{
 const old={version:1,records:{1:{notes:'original notes',reflection:'original reflection',answers:{statement:1},reviewed:true,assisted:true},2:{notes:'second notes',reflection:'',answers:{inclusive:0},reviewed:false,assisted:false}}};
 const migrated=cleanState(old);
 for(const id of ['1','2'])for(const key of Object.keys(old.records[id]))assert.deepEqual(migrated.records[id][key],old.records[id][key]);
 assert.equal(migrated.records[1].firstAnswers.statement,null);
 recordAnswer(migrated.records[1],'statement',0);
 assert.equal(migrated.records[1].firstAnswers.statement,null);
 assert.equal(migrated.records[1].reviewed,true);
});
test('first attempt survives retries and saved-state roundtrip',()=>{
 const r={answers:{},firstAnswers:{},reviewed:true};
 recordAnswer(r,'statement',0);recordAnswer(r,'statement',1);
 assert.equal(r.firstAnswers.statement,0);assert.equal(r.answers.statement,1);assert.equal(r.reviewed,true);
 const restored=cleanState({version:1,records:{1:r}});
 assert.equal(restored.records[1].firstAnswers.statement,0);
});
