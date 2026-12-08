import { memo, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { evaluate, truthRows } from '../book/logic.js';
import { logicPicture, mountVisuals } from '../book/visuals.js';
import type { Section } from '../types';

function TruthLab() {
  const [p, setP] = useState(true);
  const [q, setQ] = useState(false);
  const tf = (value: boolean) => value ? 'T' : 'F';
  const values = evaluate(p, q);
  return <div className="lab">
    <div className="lab-heading"><strong>Truth-table explorer</strong><span className="helper">Change P and Q to compare cases.</span></div>
    <div className="toggles">{([['p', p, setP], ['q', q, setQ]] as const).map(([key, value, setter]) => <button className="toggle" data-toggle={key} aria-pressed={value} type="button" key={key} onClick={() => setter(!value)}>{key.toUpperCase()} <span>{value ? 'TRUE' : 'FALSE'}</span></button>)}</div>
    <div dangerouslySetInnerHTML={{ __html: logicPicture(p, q) }} />
    <div className="table-wrap"><table className="truth-table"><caption className="helper">T = true; F = false. Highlighted row is the selected assignment.</caption><thead><tr>{['P', 'Q', '¬P', 'P ∧ Q', 'P ∨ Q', 'P ⇒ Q'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{truthRows.map(([a, b]) => {
      const v = evaluate(a, b);
      return <tr key={`${a}-${b}`} className={a === p && b === q ? 'active-row' : ''}>{[a, b, v.not, v.and, v.or, v.implies].map((value, index) => <td key={index}>{tf(value)}</td>)}</tr>;
    })}</tbody></table></div>
    <p className="result-line" aria-live="polite">P ⇒ Q is <strong>{values.implies ? 'true' : 'false'}</strong>. {p ? (q ? 'The hypothesis and conclusion both hold.' : 'The hypothesis holds but the conclusion fails: the only failing case.') : 'The hypothesis is false. The conditional does not assert its conclusion.'}</p>
  </div>;
}

// Authored HTML is trusted local book content. User notes are always plain text.
// The existing visual engines own their DOM and clean up timers on unmount.
export const VisualSections = memo(function VisualSections({ sections }: { sections: Section[] }) {
  const container = useRef<HTMLDivElement>(null);
  const [logicHost, setLogicHost] = useState<Element | null>(null);
  useEffect(() => {
    const root = container.current!;
    setLogicHost(root.querySelector('#logic-lab'));
    return mountVisuals(root);
  }, [sections]);
  return <>
    <div ref={container}>{sections.map(section => <section className="lesson-section" id={section.id} key={section.id}><h2>{section.title}</h2><div dangerouslySetInnerHTML={{ __html: section.html }} /></section>)}</div>
    {logicHost && createPortal(<TruthLab />, logicHost)}
  </>;
});
