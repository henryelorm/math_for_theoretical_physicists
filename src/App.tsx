import { useCallback, useEffect, useRef, useState } from 'react';
import { book, curriculum, lessons, modules } from './book';
import { useStudy } from './study';
import { Contents, PlannedLesson } from './components/Catalog';
import { Lesson } from './components/Lesson';
import { readCompatibleStorage } from './book/storage.js';

const themeKey = 'foundations-mathematics-theme';
function readRoute() {
  if (location.hash === '#contents') return 'contents' as const;
  const id = Number(location.hash.match(/^#lesson\/(\d+)$/)?.[1] ?? book.ordered[0].id);
  return curriculum.some(unit => unit.id === id) ? id : book.ordered[0].id;
}

function Sidebar({ activeId, contents, onClose }: { activeId: number; contents: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const { state } = useStudy();
  const count = book.authored.filter(unit => state.records[unit.id]?.reviewed).length;
  const normalized = query.trim().toLowerCase();
  const groups = modules.map(([name], index) => ({ name, index, items: curriculum.filter(unit => unit.moduleIndex === index && (!normalized || `${unit.id} ${unit.title} ${unit.module}`.toLowerCase().includes(normalized))) })).filter(group => group.items.length);
  return <>
    <button className="sidebar-close" id="close-menu" type="button" onClick={onClose}>Close contents</button>
    <a className="brand" href="#lesson/1"><span>Mathematics<small>for theoretical physics</small></span></a>
    <p className="personal">Interactive textbook<br /><span>Foundations of mathematics</span></p>
    <nav className="book-nav" aria-label="Main"><a href="#lesson/1">Current lessons</a><a href="#contents">Full contents <span id="catalog-count">{book.total}</span></a></nav>
    <label htmlFor="search" className="search-label">Find a topic</label><input id="search" type="search" placeholder="Search topics" autoComplete="off" value={query} onInput={event => setQuery(event.currentTarget.value)} onChange={event => setQuery(event.currentTarget.value)} />
    <p className="sidebar-heading">Contents</p>
    <nav id="chapter-list" aria-label="Chapters">
      {normalized && groups.length > 0 && <p className="search-status" role="status">{groups.reduce((sum, group) => sum + group.items.length, 0)} matching lessons</p>}
      {groups.map(({ name, index, items }) => <details key={`${name}-${normalized}-${activeId}`} open={!!normalized || items.some(unit => unit.id === activeId) || index === 0}><summary>{name}</summary>{items.map(unit => <a key={unit.id} href={`#lesson/${unit.id}`} aria-current={unit.id === activeId && !contents ? 'page' : undefined}><span className="lesson-id">{unit.id}</span><span>{unit.title}{!unit.available && <span className="planned">Planned</span>}</span></a>)}</details>)}
      {!groups.length && <p className="empty">No matching topics. Try a broader search.</p>}
    </nav>
    <div className="sidebar-bottom"><p id="progress-label">{count} of {book.authored.length} available lessons reviewed</p><progress id="progress" max={Math.max(1, book.authored.length)} value={count} aria-label="Available lessons reviewed" /><p>Progress stays in this browser.</p><ExportButton /></div>
  </>;
}

function ExportButton() {
  const { state } = useStudy();
  return <button id="export" type="button" onClick={() => {
    const payload = { ...state, exportedAt: new Date().toISOString(), bookEdition: '0.3', note: 'Self-reported study activity, not a mastery assessment. Hints and revealed solutions are tracked as assistance.' };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'foundations-mathematics-study-record.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }}>Export study record</button>;
}

export function App() {
  const [route, setRoute] = useState(readRoute);
  const [menuOpen, setMenuOpen] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'light');
  const themeChosen = useRef((() => {
    try { return ['light', 'dark'].includes(readCompatibleStorage(localStorage, themeKey, '-mathematics-theme') ?? ''); }
    catch { return false; }
  })());
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const main = useRef<HTMLElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const { storageWorks } = useStudy();
  const notify = useCallback((message: string) => {
    clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = setTimeout(() => setNotice(''), 3500);
  }, []);
  const activeId = route === 'contents' ? book.ordered[0].id : route;
  const unit = curriculum.find(item => item.id === activeId)!;

  useEffect(() => {
    const navigate = () => {
      if (location.hash && location.hash !== '#contents' && !/^#lesson\/\d+$/.test(location.hash)) return;
      setRoute(readRoute());
      setMenuOpen(false);
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    document.title = route === 'contents' ? 'Contents | Foundations' : `${unit.available ? 'Lesson ' + unit.id : 'Planned'}: ${unit.title} | Foundations`;
  }, [route, unit]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#14181d' : '#ffffff');
  }, [theme]);
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      if (!themeChosen.current) setTheme(system.matches ? 'dark' : 'light');
    };
    system.addEventListener('change', update);
    return () => system.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    document.body.classList.toggle('large-text', largeText);
  }, [largeText]);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    const closeOutside = (event: MouseEvent) => {
      if (event.target instanceof Element && !sidebar.current?.contains(event.target) && !event.target.closest('#menu')) setMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('click', closeOutside);
    return () => { document.removeEventListener('keydown', closeOnEscape); document.removeEventListener('click', closeOutside); };
  }, []);
  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  return <>
    <a className="skip" href="#main" onClick={event => { event.preventDefault(); main.current?.focus({ preventScroll: true }); main.current?.scrollIntoView(); }}>Skip to lesson</a>
    <aside ref={sidebar} className={`sidebar${menuOpen ? ' is-open' : ''}`} id="sidebar" aria-label="Book navigation"><Sidebar activeId={activeId} contents={route === 'contents'} onClose={() => { setMenuOpen(false); document.getElementById('menu')?.focus(); }} /></aside>
    <div className="workspace">
      <header className="topbar"><button id="menu" aria-expanded={menuOpen} aria-controls="sidebar" type="button" onClick={() => setMenuOpen(!menuOpen)}>Contents</button><span>Mathematics / Study notes</span><div>
        <button id="theme" type="button" aria-pressed={theme === 'dark'} title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => {
          const next = theme === 'dark' ? 'light' : 'dark';
          themeChosen.current = true;
          setTheme(next);
          try { localStorage.setItem(themeKey, next); } catch { notify('Theme changed for this visit. Browser preference saving is unavailable.'); }
        }}>Dark mode</button><button id="print" type="button" onClick={() => window.print()}>Print lesson</button><button id="font" type="button" aria-pressed={largeText} onClick={() => setLargeText(!largeText)}>Larger text</button>
      </div></header>
      <p id="storage-warning" className="storage-warning" role="status" hidden={storageWorks}>Browser saving is unavailable or a saved record could not be read. Your work will remain in this open page; export a study record before leaving.</p>
      <main id="main" ref={main} tabIndex={-1} onClick={event => {
        if (!(event.target instanceof Element)) return;
        const link = event.target.closest<HTMLAnchorElement>('[data-scroll]');
        if (!link) return;
        event.preventDefault();
        document.getElementById(link.dataset.scroll!)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }}>{route === 'contents' ? <Contents /> : lessons[activeId] ? <Lesson key={activeId} unit={unit} notify={notify} /> : <PlannedLesson unit={unit} />}</main>
      <footer className="site-footer"><span>Mathematics for theoretical physics</span><span>Working edition</span></footer>
    </div>
    <div id="notice" className={`notice${notice ? ' visible' : ''}`} role="status" aria-live="polite">{notice}</div>
  </>;
}
