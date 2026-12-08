import { useEffect, useRef, useState } from 'react';
import { lessons, sources } from '../book';
import { recordAnswer, reviewReady } from '../book/logic.js';
import { emptyRecord, useStudy } from '../study';
import type { Question, Unit } from '../types';
import { Navigation } from './Catalog';
import { VisualSections } from './VisualSections';

function Quiz({ item, index, id }: { item: Question; index: number; id: number }) {
  const { state, updateRecord } = useStudy();
  const saved = state.records[id]?.answers[item.id];
  return <form className="quiz" data-question={item.id} onSubmit={event => {
    event.preventDefault();
    const choice = new FormData(event.currentTarget).get('answer');
    if (choice !== null) updateRecord(id, record => recordAnswer(record, item.id, Number(choice)));
  }}><fieldset className="exercise"><legend>{index + 1}. {item.prompt}</legend>{item.options.map((option, optionIndex) => <label key={optionIndex}><input type="radio" name="answer" value={optionIndex} defaultChecked={saved === optionIndex} required />{option}</label>)}<div className="actions"><button type="submit">Check reasoning</button></div><details data-hint={item.id}><summary>Show a hint</summary><p>{item.hint}</p></details><p id={`feedback-${item.id}`} className={`feedback ${saved === undefined ? 'neutral' : saved === item.answer ? 'correct' : 'incorrect'}`} aria-live="polite" hidden={saved === undefined}>{saved === undefined ? '' : `${saved === item.answer ? 'Correct.' : 'Revisit this.'} ${item.explanation}`}</p></fieldset></form>;
}

export function Lesson({ unit, notify }: { unit: Unit; notify: (message: string) => void }) {
  const id = unit.id;
  const lesson = lessons[id];
  const { state, storageWorks, updateRecord } = useStudy();
  const record = state.records[id] ?? emptyRecord();
  const ready = reviewReady(lesson, record);
  const correct = lesson.questions.filter(item => record.answers[item.id] === item.answer).length;
  const container = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const root = container.current!;
    const trackAssistance = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLDetailsElement && target.open && target.matches('[data-hint],[data-solution]')) {
        updateRecord(id, next => { next.assisted = true; });
      }
    };
    root.addEventListener('toggle', trackAssistance, true);
    return () => root.removeEventListener('toggle', trackAssistance, true);
  }, [id, updateRecord]);

  return <div ref={container}>
    <p className="breadcrumb">The book <span>/</span> Foundations <span>/</span> Lesson {id}</p>
    <header className="lesson-heading"><div className="kicker">Lesson {id}</div><h1>{unit.title}</h1><p className="dek">{lesson.subtitle}</p><div className="meta"><span>{lesson.time}</span><span>{lesson.prerequisiteText ?? 'Prerequisites: see the preparation links below'}</span></div></header>
    <div className="reading-layout"><article className="article">
      <section className="objectives" aria-labelledby="objectives"><h2 id="objectives">Objectives</h2><ul>{lesson.goals.map(goal => <li key={goal}>{goal}</li>)}</ul></section>
      <VisualSections sections={lesson.sections} />
      <section className="practice-section" id="checks"><h2>Check your understanding</h2><p>Choose an answer, then read the feedback. Hints and revealed written solutions are recorded as assistance. These checks support learning; they do not certify mastery.</p>{lesson.questions.map((item, index) => <Quiz key={item.id} item={item} index={index} id={id} />)}</section>
      <section className="notebook" id="notebook"><span className="small-label">Notebook</span><label htmlFor="notes">Working, questions, and attempted proofs</label><p className="helper">Use plain text or your own mathematical notation. Saved in this browser when storage is available.</p><textarea id="notes" placeholder="Write your attempts before revealing a solution…" defaultValue={record.notes} onInput={event => { const value = event.currentTarget.value; updateRecord(id, next => { next.notes = value; }); setSaved(true); }} /><label htmlFor="reflection">Explain it in your own words</label><p>{lesson.reflection}</p><textarea id="reflection" placeholder="Write a short explanation and your own example…" defaultValue={record.reflection} onInput={event => { const value = event.currentTarget.value; updateRecord(id, next => { next.reflection = value; }); setSaved(true); }} /><p id="save-status" className="helper" role="status">{storageWorks ? (saved ? 'Saved in this browser.' : 'Notebook saves as you type.') : 'Export before leaving; browser saving is unavailable.'}</p></section>
      <section className="review-box" id="review"><strong>Study record</strong><p id="review-status">{record.reviewed ? 'You marked this lesson reviewed. Return later with a fresh problem to check retention.' : `${correct} of ${lesson.questions.length} checks correct. ${record.reflection.trim().length < 40 ? 'Add a reflection of at least 40 characters to record your reasoning.' : 'Your reflection is recorded; its mathematical quality has not been automatically assessed.'}`}</p><p className="helper">“Reviewed” records your own study activity. A tutor still needs to assess unfamiliar written problems before assigning mastery.</p><button id="review-button" className="primary" type="button" disabled={!record.reviewed && !ready} onClick={() => {
        updateRecord(id, next => { next.reviewed = !next.reviewed; });
        notify(record.reviewed ? 'Lesson reopened for further study.' : 'Lesson reviewed. Your study record has been updated.');
      }}>{record.reviewed ? 'Reopen for further study' : 'Mark this lesson reviewed'}</button><p id="assistance" className="helper">{record.assisted ? 'Assistance used: at least one hint or written solution was opened.' : 'No hints or written solutions opened in this browser record. Answer feedback is always provided.'}</p><div id="first-attempts"><details><summary>First quiz attempts</summary><p className="helper">A first answer is preserved after feedback and retries. Older saved answers do not establish a first attempt.</p><ul>{lesson.questions.map((item, index) => {
        const first = record.firstAnswers[item.id];
        const status = first === null ? 'First attempt not recorded' : first === undefined ? 'Not attempted' : `${first === item.answer ? 'Correct' : 'Incorrect'} — ${item.options[first] ?? 'Unrecognised saved option'}`;
        return <li key={item.id}>{index + 1}. {status}</li>;
      })}</ul></details></div></section>
      <section className="sources-section" id="sources"><h2>References and further reading</h2><p className="helper">The explanations, examples, and exercises here are newly written. The following textbook sections are supporting reading and concept references; this is not a reproduction or an edited edition of the cited works.</p>{(lesson.sourceIds ?? []).map(key => sources[key]).filter(Boolean).map(source => <div className="source-card" key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a><p>{source.author} · {source.section}</p></div>)}<p className="helper">{lesson.sourceScope ?? ''} Source licences remain with their respective authors; no textbook passages or exercise sets are reproduced here.</p></section>
      <Navigation id={id} />
    </article><nav className="page-toc" aria-label="On this page"><p>On this page</p>{lesson.sections.map(section => <a key={section.id} href={`#${section.id}`} data-scroll={section.id}>{section.title}</a>)}<a href="#checks" data-scroll="checks">Understanding checks</a><a href="#notebook" data-scroll="notebook">Your notebook</a><a href="#sources" data-scroll="sources">Sources and reading</a></nav></div>
  </div>;
}
