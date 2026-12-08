import {lessons} from './lessons.js';
export const truthRows = [[true,true],[true,false],[false,true],[false,false]];
export function evaluate(p,q) {
 if(typeof p !== 'boolean' || typeof q !== 'boolean') throw new TypeError('Boolean inputs required');
 return {not:!p,and:p&&q,or:p||q,implies:!p||q};
}
export function reviewReady(lesson, record) {
 return lesson.questions.every(q=>record.answers?.[q.id] === q.answer) && (record.reflection??'').trim().length >= 40;
}
export const storageKey = 'foundations-mathematics-book-v1';
export function cleanState(value, authored=lessons) {
 const state={version:1,records:{}};
 if(!value || value.version!==1 || typeof value.records!=='object' || !value.records) return state;
 for(const id of Object.keys(authored)) {
  const r=value.records[id];
  if(!r || typeof r!=='object') continue;
  state.records[id]={notes:typeof r.notes==='string'?r.notes:'',reflection:typeof r.reflection==='string'?r.reflection:'',answers:{},firstAnswers:{},assisted:!!r.assisted,reviewed:!!r.reviewed};
  for(const [k,v] of Object.entries(r.answers??{})) if(Number.isInteger(v)&&v>=0&&v<10) state.records[id].answers[k]=v;
  for(const [k,v] of Object.entries(r.firstAnswers??{})) if(v===null || (Number.isInteger(v)&&v>=0&&v<10)) state.records[id].firstAnswers[k]=v;
  // A legacy saved latest answer cannot establish what the first attempt was.
  for(const k of Object.keys(state.records[id].answers)) if(!Object.hasOwn(state.records[id].firstAnswers,k))state.records[id].firstAnswers[k]=null;
 }
 return state;
}
export function recordAnswer(record,questionId,choice) {
 record.firstAnswers??={};
 if(!Object.hasOwn(record.firstAnswers,questionId))record.firstAnswers[questionId]=choice;
 record.answers[questionId]=choice;
}
