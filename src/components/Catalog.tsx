import { book, curriculum, modules } from '../book';
import { neighbours } from '../book/book-model.js';
import type { Unit } from '../types';

export function UnitLinks({ ids }: { ids: number[] }) {
  return <>{ids.map((id, index) => {
    const unit = curriculum.find(item => item.id === id);
    return unit ? <span key={id}>{index > 0 && '; '}<a href={`#lesson/${id}`}>Lesson {id}: {unit.title}</a></span> : null;
  })}</>;
}

export function Navigation({ id }: { id: number }) {
  const { previous, next } = neighbours(curriculum, id) as { previous: Unit | null; next: Unit | null };
  return <nav className="lesson-pagination" aria-label="Lesson navigation">
    {previous ? <a href={`#lesson/${previous.id}`}><small>Previous in reading order</small>{previous.title}</a>
      : <a href="#contents"><small>Contents</small>All {book.total} lesson units</a>}
    {next && <a href={`#lesson/${next.id}`}><small>{next.available ? 'Next lesson' : 'Next planned lesson'}</small>{next.title}</a>}
  </nav>;
}

export function Contents() {
  return <>
    <header className="lesson-heading"><div className="kicker">Contents</div><h1>Mathematics for theoretical physics</h1><p className="dek catalog-intro">A syllabus of {book.total} lesson units. {book.authored.length} are ready to read; later entries show the planned scope.</p><div className="meta"><span>{book.authored.length} lessons available</span><span>{book.planned} planned</span><span>Two new lessons per authoring batch</span></div></header>
    <div className="callout"><strong>How to use these contents</strong><p>Lessons 1–168 cover the broad core, with added units 237 (determinants) and 238 (topology conditions) inserted where needed. IDs 169–209 are advanced routes; 210–236 are research specialisations. IDs stay stable while reading order can differ. Each planned lesson lists required and recommended preparation. Computational review is selective; a unit can require several sessions.</p></div>
    <div className="catalog">{modules.map(([name], index) => <section className="catalog-card" key={name}><h2>{name}</h2>{curriculum.filter(unit => unit.moduleIndex === index).map(unit => <a key={unit.id} href={`#lesson/${unit.id}`}>{unit.id}. {unit.title} <span className={`pill ${unit.available ? 'available' : ''}`}>{unit.available ? 'Available' : 'Planned'}</span></a>)}</section>)}</div>
  </>;
}

export function PlannedLesson({ unit }: { unit: Unit }) {
  return <>
    <p className="breadcrumb">The book <span>/</span> {unit.module}</p><header className="lesson-heading"><div className="kicker">Lesson {unit.id} <span className="pill">Planned</span></div><h1>{unit.title}</h1><p className="dek">This lesson is on the roadmap. Its teaching content has not been written or reviewed yet.</p></header>
    <section className="up-next"><h2>Lesson not yet available</h2><p>The current edition contains {book.authored.length} lessons. The next authoring pair is <UnitLinks ids={book.nextPair.map(item => item.id)} />.</p>{unit.scope && <p><strong>Planned scope:</strong> {unit.scope}</p>}
      <div className="preparation"><p><strong>Required preparation:</strong> {unit.requires.length ? <UnitLinks ids={unit.requires} /> : 'No catalog prerequisites.'}</p>{unit.recommended.length > 0 && <p><strong>Recommended reading:</strong> <UnitLinks ids={unit.recommended} /></p>}<p className="helper">Preparation for planned lessons is provisional and will be checked during authoring. Reading order and lesson ID are separate.</p></div>
      <p>Selecting a planned topic does not mark it started or completed.</p>{book.authored.map(item => <a key={item.id} href={`#lesson/${item.id}`}>Read Lesson {item.id}</a>)}<a href="#contents">View the complete path</a>
    </section><Navigation id={unit.id} />
  </>;
}
