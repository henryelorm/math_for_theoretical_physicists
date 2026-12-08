import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { cleanState, storageKey } from './book/logic.js';
import { readCompatibleStorage } from './book/storage.js';
import type { StudyRecord, StudyState } from './types';

export const emptyRecord = (): StudyRecord => ({ notes: '', reflection: '', answers: {}, firstAnswers: {}, reviewed: false, assisted: false });

function readStudy(): { state: StudyState; storageWorks: boolean } {
  try {
    return { state: cleanState(JSON.parse(readCompatibleStorage(localStorage, storageKey, '-mathematics-book-v1') ?? 'null')) as StudyState, storageWorks: true };
  } catch {
    return { state: { version: 1, records: {} }, storageWorks: false };
  }
}

interface StudyContextValue {
  state: StudyState;
  storageWorks: boolean;
  updateRecord: (id: number, change: (record: StudyRecord) => void) => void;
}
const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readStudy);
  const [state, setState] = useState(initial.state);
  const [storageWorks, setStorageWorks] = useState(initial.storageWorks);
  const current = useRef(state);
  const updateRecord = useCallback((id: number, change: (record: StudyRecord) => void) => {
    // Update the ref synchronously so several answers in one event never overwrite each other.
    const record = structuredClone(current.current.records[id] ?? emptyRecord());
    change(record);
    const next: StudyState = { version: 1, records: { ...current.current.records, [id]: record } };
    current.current = next;
    setState(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { setStorageWorks(false); }
  }, []);
  return <StudyContext.Provider value={{ state, storageWorks, updateRecord }}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) throw new Error('StudyProvider is missing');
  return context;
}
