import {mountProofVisuals} from './proof-visuals.js';
import {equilateralConstruction,pairModel,implicationCases,substitutionModel,scopeModel,vectorModel} from './visual-model.js';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg=(label,content,viewBox='0 0 560 420')=>`<svg class="teaching-svg" viewBox="${viewBox}" role="img" aria-label="${label}">${content}</svg>`;
const dot=(x,y,label)=>`<circle cx="${x}" cy="${y}" r="4" fill="currentColor"/><text x="${x}" y="${y+25}" text-anchor="middle">${label}</text>`;
const controls=(id,count)=>`<div class="visual-controls"><button type="button" data-play>Play explanation</button><button type="button" data-back aria-label="Previous step">Previous</button><button type="button" data-next aria-label="Next step">Next</button><label for="${id}-step">Step <output data-step-number>1 of ${count}</output></label><input id="${id}-step" data-step type="range" min="0" max="${count-1}" value="0" aria-label="Explanation step"><label for="${id}-speed">Speed</label><select id="${id}-speed" data-speed><option value="2600">Normal</option><option value="4200">Slower</option></select></div><p class="visual-caption" data-caption role="status" aria-live="polite"></p>`;
// One player per visual. Clean up timers and listeners when leaving a lesson.
function player(root,captions,draw){
 let step=0,timer=null;
 const play=root.querySelector('[data-play]'),range=root.querySelector('[data-step]');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function paint(){
  range.value=step;root.dataset.step=step;
  root.querySelector('[data-step-number]').textContent=`${step+1} of ${captions.length}`;
  root.querySelector('[data-caption]').textContent=captions[step];
  root.querySelector('[data-back]').disabled=step===0;
  root.querySelector('[data-next]').disabled=step===captions.length-1;
  play.textContent=timer?'Pause':step===captions.length-1?'Replay explanation':'Play explanation';
  play.disabled=motion.matches;play.title=motion.matches?'Reduced motion is on. Use Previous, Next, or the step slider.':'';
  root.classList.toggle('is-playing',!!timer&&!motion.matches);draw(step);
  root.querySelectorAll('svg[role=img]').forEach(el=>el.setAttribute('aria-label',captions[step]));
 }
 function pause(){clearInterval(timer);timer=null;paint();}
 function start(){if(motion.matches)return;if(step===captions.length-1)step=0;
  timer=setInterval(()=>{step++;if(step===captions.length-1){clearInterval(timer);timer=null;}paint();},Number(root.querySelector('[data-speed]').value));paint();
 }
 const click=e=>{if(e.target.closest('[data-play]')){timer?pause():start();return;}if(e.target.closest('[data-back]')){pause();step=Math.max(0,step-1);paint();}if(e.target.closest('[data-next]')){pause();step=Math.min(captions.length-1,step+1);paint();}};
 const input=e=>{if(e.target===range){const selected=Number(range.value);pause();step=selected;paint();}};
 const speed=()=>{if(timer){pause();start();}};
 const visibility=()=>{if(document.hidden)pause();};
 const motionChange=()=>pause();
 root.addEventListener('click',click);root.addEventListener('input',input);root.querySelector('[data-speed]').addEventListener('change',speed);
 document.addEventListener('visibilitychange',visibility);motion.addEventListener('change',motionChange);
 paint();
 return {refresh:paint,cleanup(){clearInterval(timer);root.removeEventListener('click',click);root.removeEventListener('input',input);document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',motionChange);}};
}
function construction(root){
 const {a,b,c,radius}=equilateralConstruction();
 root.innerHTML=`<div class="visual-heading"><h3>Build an equilateral triangle</h3><p>Predict: why will the two new sides match the given side?</p></div>${svg('A segment AB, two circles of radius AB, and their upper intersection C forming an equilateral triangle.',`
 <g class="construction-reveal" data-at="1"><circle class="draw-stroke geometry-blue" cx="${a.x}" cy="${a.y}" r="${radius}" pathLength="1"/><line class="geometry-blue" x1="${a.x}" y1="${a.y}" x2="${a.x-radius}" y2="${a.y}" stroke-dasharray="5 5"/></g>
 <g class="construction-reveal" data-at="2"><circle class="draw-stroke geometry-rust" cx="${b.x}" cy="${b.y}" r="${radius}" pathLength="1"/></g>
 <line class="geometry-ink" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>
 <g class="construction-reveal" data-at="3"><path class="draw-stroke geometry-green" d="M${a.x} ${a.y} L${c.x} ${c.y} L${b.x} ${b.y}" pathLength="1"/>${dot(c.x,c.y,'C')}</g>
 ${dot(a.x,a.y,'A')}${dot(b.x,b.y,'B')}
 <g class="construction-reveal" data-at="4"><text x="280" y="360" text-anchor="middle" class="formula-label">AC = AB = BC</text><text x="280" y="393" text-anchor="middle">Three equal sides: equilateral</text></g>`)}
 ${controls('euclid',5)}<p class="visual-print-summary">Construction: both circles have radius AB. At their intersection C, AC = AB and BC = AB, so the three sides of ABC are equal.</p><p class="visual-note">Modern reconstruction of <a href="https://mathcs.clarku.edu/~djoyce/java/elements/bookI/propI1.html" target="_blank" rel="noopener noreferrer">Euclid I.1</a>. The picture assumes the circles intersect; the historical text above explains why that assumption needs attention. The diagram illustrates the reasoning, and the equal-radius argument justifies the equalities.</p>`;
 return player(root,[
  'Given: a nonzero segment AB. We want a third point C with AC = BC = AB.',
  'Draw a circle centred at A with radius AB. Every point on it is distance AB from A.',
  'Draw a second circle centred at B with the same radius. Pick the upper intersection as C in the next step.',
  'Join A and B to C. Since C lies on both circles, AC = AB and BC = AB.',
  'Thus AC = BC = AB. The definition of an equilateral triangle turns these equalities into the conclusion.'
 ],step=>{root.querySelectorAll('[data-at]').forEach(el=>{const shown=Number(el.dataset.at)<=step;el.classList.toggle('is-visible',shown);el.setAttribute('aria-hidden',String(!shown));});});
}
function pairs(root){
 let r=3,s=2,model=pairModel(r,s);
 root.innerHTML=`<div class="visual-heading"><h3>See even numbers as pairs</h3><p>Predict: if every dot already has a partner, will combining the groups leave a dot alone?</p></div><div class="visual-inputs"><label for="pairs-r">First group: r = <output data-r>3</output> pairs<input id="pairs-r" type="range" min="0" max="4" value="3" data-pairs="r"></label><label for="pairs-s">Second group: s = <output data-s>2</output> pairs<input id="pairs-s" type="range" min="0" max="4" value="2" data-pairs="s"></label></div>${svg('Two groups of paired dots combine into a single row of pairs.',`<text x="125" y="35" text-anchor="middle" data-left></text><text x="415" y="35" text-anchor="middle" data-right></text><g data-dots></g><text x="280" y="265" text-anchor="middle" class="formula-label" data-equation></text>`,'0 0 560 290')}${controls('pairs',3)}<p class="visual-print-summary">Pairing rule: 2r + 2s = 2(r + s). Combining two collections of intact pairs leaves a collection of intact pairs.</p><p class="visual-note">The sliders illustrate nonnegative even integers. The proof above covers all even integers, including negative ones, because r + s is still an integer. The shared feature to remember is a factor of two.</p>`;
 function build(){model=pairModel(r,s);root.querySelector('[data-r]').textContent=r;root.querySelector('[data-s]').textContent=s;
 root.querySelector('[data-left]').textContent=`2r = ${model.left} dots`;
 root.querySelector('[data-right]').textContent=`2s = ${model.right} dots`;
 root.querySelector('[data-dots]').innerHTML=Array.from({length:model.pairs},(_,i)=>`<g class="dot-pair ${i<r?'first-group':'second-group'}" data-pair="${i}"><rect x="-18" y="-34" width="36" height="68" rx="18"/><circle cy="-14" r="8"/><circle cy="14" r="8"/></g>`).join('');
 }
 build();
 const instance=player(root,[
 'Keep the groups separate. Each outline encloses exactly two dots; change either slider to try another example.',
 'Bring the pairs together without breaking any pair. No dot loses its partner.',
 'Count pairs, then multiply by two. The same regrouping is expressed by 2r + 2s = 2(r + s).'
 ],step=>{
  root.querySelectorAll('[data-pair]').forEach(el=>{const i=Number(el.dataset.pair),x=step===0?(i<r?55+i*55:330+(i-r)*55):model.pairs===1?280:45+i*470/(model.pairs-1);el.style.transform=`translate(${x}px, ${step===0?100:175}px)`;});
  root.querySelector('[data-equation]').textContent=step===2?`${model.left} + ${model.right} = 2 × (${r} + ${s}) = ${model.total}`:model.pairs===0?'No dots: zero pairs, so the sum is 0.':step===1?`${model.pairs} intact pairs`:'Each outline contains a pair';
 });
 const input=e=>{if(e.target.dataset.pairs){const key=e.target.dataset.pairs;if(key==='r')r=Number(e.target.value);else s=Number(e.target.value);build();instance.refresh();}};
 root.addEventListener('input',input);
 return {cleanup(){root.removeEventListener('input',input);instance.cleanup();}};
}
export function logicPicture(p,q){
 const tf=x=>x?'true':'false',values={and:p&&q,or:p||q,implies:!p||q};
 return `<div class="logic-picture"><h3>Picture the truth rules</h3><p class="visual-note">Use the P and Q switches above. A filled input means true; an open input means false. This is a modern visual model of truth values.</p><div class="logic-input-key"><span class="truth-node ${p?'truth-on':''}">P: ${tf(p)}</span><span class="truth-node ${q?'truth-on':''}">Q: ${tf(q)}</span></div><div class="logic-rules">${[
 ['and','P ∧ Q','Both inputs must be true.'],['or','P ∨ Q','At least one input must be true.'],['implies','P ⇒ Q','Only true P with false Q breaks the rule.']
 ].map(([key,label,explanation])=>`<div class="logic-rule" data-rule="${key}" data-value="${values[key]}"><span class="rule-expression">${label}</span><span class="truth-result ${values[key]?'truth-on':'truth-off'}">${tf(values[key])}</span><span>${explanation}</span></div>`).join('')}</div><p class="visual-note">A truth value describes the compound statement. In particular, a true conditional does not establish P or Q separately.</p></div>`;
}
function implication(root){
 const cases=implicationCases();
 root.innerHTML=`<div class="visual-heading"><h3>Find the one forbidden combination</h3><p>Imagine an inspector checking the guarantee “if P, then Q”. Which tile breaks it?</p></div><div class="case-board">${cases.map((row,i)=>`<div class="case-tile" data-case="${i}" data-holds="${row.holds}"><strong>P ${row.p?'true':'false'}</strong><span>Q ${row.q?'true':'false'}</span><span class="case-result">${row.holds?'Allowed':'Breaks the guarantee'}</span></div>`).join('')}</div><p class="visual-equation">P ⇒ Q means excluding the tile P ∧ ¬Q.</p>${controls('implication',4)}<p class="visual-print-summary">Implication: TT, FT, and FF are allowed; TF is the only failing assignment.</p><p class="visual-note">All four tiles are logical assignments. For the valid divisibility theorem, the forbidden tile has no integer in it: a multiple of 12 that is not a multiple of 3 cannot be found. The moving outline is a reading aid, not a causal signal.</p>`;
 return player(root,[
 'P true, Q true: the hypothesis holds and its promised conclusion holds. No violation.',
 'P true, Q false: the hypothesis holds but its promised conclusion fails. This is the only violation.',
 'P false, Q true: the hypothesis does not hold. This case does not violate the guarantee and does not establish P.',
 'P false, Q false: the hypothesis does not hold here either. The conditional is true even though Q is false.'
 ],step=>root.querySelectorAll('[data-case]').forEach(el=>{el.classList.toggle('case-active',Number(el.dataset.case)===step);el.setAttribute('aria-current',String(Number(el.dataset.case)===step));}));
}
function substitution(root){
 let assigned=null,candidate=11;
 root.innerHTML=`<div class="visual-heading"><h3>Give the missing x a value</h3><p>Predict: does choosing a value always make the claim true, or does it just let us check?</p></div><label class="visual-slider-label" for="substitute-x">Candidate integer: <output data-candidate>11</output><input id="substitute-x" data-substitute type="range" min="-3" max="13" value="11"></label><div class="visual-controls"><button type="button" data-use-candidate>Use this value</button><button type="button" data-clear-x>Leave x unassigned</button></div><div class="substitution-equation" aria-label="The sentence being checked"><span data-slot>x</span><span>+ 6 = 17</span></div>${svg('Number line showing the chosen integer, if x has been assigned.',`<line class="geometry-ink" x1="50" y1="70" x2="510" y2="70"/>${[-3,1,5,9,11,13].map(n=>`<line class="geometry-ink" x1="${60+(n+3)*27.5}" x2="${60+(n+3)*27.5}" y1="63" y2="77"/><text x="${60+(n+3)*27.5}" y="113" text-anchor="middle">${n}</text>`).join('')}<circle data-choice-dot cx="445" cy="70" r="10" fill="#245b82"/>`,'0 0 560 140')}<div class="reasoning-chain substitution-work"><div><strong>Replace x</strong><span data-sub-expression>x + 6</span></div><div><strong>Calculate the left</strong><span data-sub-sum>Needs x</span></div><div><strong>Compare with 17</strong><span data-sub-truth>Open sentence</span></div></div><p class="visual-caption" data-sub-caption role="status" aria-live="polite"></p><p class="visual-note">This explorer chooses integers from −3 to 13. The same idea works for other allowed values: supply the missing value, calculate, and check the claim.</p><p class="visual-print-summary">With x unspecified, x + 6 = 17 is open. Setting x = 11 gives 17 = 17, a true statement. Setting x = 10 gives 16 = 17, a false statement.</p>`;
 function draw(){const model=substitutionModel(assigned);root.dataset.assignment=assigned===null?'open':String(assigned);root.querySelector('[data-candidate]').textContent=candidate;root.querySelector('[data-slot]').textContent=assigned===null?'x':String(assigned);root.querySelector('[data-sub-expression]').textContent=assigned===null?'x + 6':`${assigned} + 6`;root.querySelector('[data-sub-sum]').textContent=model.left===null?'Needs x':String(model.left);root.querySelector('[data-sub-truth]').textContent=model.truth===null?'Open sentence':model.truth?'True statement':'False statement';const point=root.querySelector('[data-choice-dot]');point.style.visibility=assigned===null?'hidden':'visible';point.setAttribute('cx',String(60+((assigned??11)+3)*27.5));root.querySelector('[data-sub-caption]').textContent=assigned===null?'x is not assigned. We cannot choose a true-or-false result for this instance yet. Select “Use this value”, or move the slider.':`With x = ${assigned}, the left side is ${assigned} + 6 = ${model.left}. The right side is 17. ${model.truth?'They are equal, so the statement is true.':'They differ, so the statement is false.'} In both cases we now have a definite claim.`;}
 const input=e=>{if(e.target.matches('[data-substitute]')){candidate=Number(e.target.value);assigned=candidate;draw();}};
 const click=e=>{if(e.target.closest('[data-use-candidate]')){assigned=candidate;draw();}if(e.target.closest('[data-clear-x]')){assigned=null;draw();}};
 root.addEventListener('input',input);root.addEventListener('click',click);draw();
 return {cleanup(){root.removeEventListener('input',input);root.removeEventListener('click',click);}};
}
function vectors(root){
 let example='axis';const captions=['','',''];
 root.innerHTML=`<div class="visual-heading"><h3>A rule changes an arrow</h3><p>Use A(x, y) = (2x, 3y). Predict: can one number multiply both input coordinates to produce the output?</p></div><label class="visual-select-label" for="vector-example">Choose an input <select id="vector-example" data-vector-example><option value="axis">v = (1, 0)</option><option value="diagonal">v = (1, 1)</option><option value="zero">v = (0, 0)</option></select></label>${svg('Two coordinate planes compare the input vector v and its output Av.',`
 <text x="140" y="35" text-anchor="middle">Input v</text><text x="420" y="35" text-anchor="middle">Output Av</text>
 <g class="vector-axes"><path d="M35 230 H245 M70 270 V60 M315 230 H525 M350 270 V60"/><text x="240" y="254">x</text><text x="48" y="70">y</text><text x="520" y="254">x</text><text x="328" y="70">y</text></g>
 <g class="vector-input"><path data-input-vector/><circle cx="70" cy="230" r="4"/><text x="140" y="300" text-anchor="middle" data-input-label></text></g>
 <g class="vector-output"><path data-output-vector/><circle cx="350" cy="230" r="4"/><text x="420" y="300" text-anchor="middle" data-output-label></text></g>`,'0 0 560 330')}<p class="visual-equation" data-vector-equation></p>${controls('vectors',3)}<p class="visual-print-summary">A(x, y) = (2x, 3y). The vector (1, 0) gives (2, 0) = 2(1, 0). The vector (1, 1) gives (2, 3), which is not a scalar multiple. Zero maps to zero for every scalar and is excluded from the eigenvector definition.</p><p class="visual-note">Both drawings use the same scale: one coordinate unit is 50 drawing units. Arrowheads show direction. At zero, only the origin dot remains. This is a real two-dimensional example; general vector spaces come later.</p>`;
 function arrow(origin,v){const x=origin+50*v[0],y=230-50*v[1];if(v.every(c=>c===0))return '';
 const angle=Math.atan2(y-230,x-origin),size=10;return `M${origin} 230 L${x} ${y} M${x-size*Math.cos(angle-.45)} ${y-size*Math.sin(angle-.45)} L${x} ${y} L${x-size*Math.cos(angle+.45)} ${y-size*Math.sin(angle+.45)}`;}
 function describe(){const m=vectorModel(example);captions[0]=`Start with v = (${m.v.join(', ')}). On the left, ${m.nonzero?'the arrow shows its coordinates.':'the single dot is the zero vector; it has no direction.'} The rule doubles x and triples y.`;captions[1]=`Apply the rule coordinate by coordinate: A(${m.v.join(', ')}) = (2 × ${m.v[0]}, 3 × ${m.v[1]}) = (${m.av.join(', ')}). Compare the two drawings at the same scale.`;captions[2]=example==='axis'?'Both coordinates agree with multiplication by 2: (2, 0) = 2(1, 0). This nonzero input is an eigenvector, with eigenvalue 2.':example==='diagonal'?'A common multiplier would need to be both 2 and 3. None works, so (1, 1) is not an eigenvector of this A.':'Every number λ gives λ(0, 0) = (0, 0). This equation cannot select an eigenvalue, so the eigenvector definition excludes the zero vector.';}
 describe();
 const instance=player(root,captions,step=>{const m=vectorModel(example);root.querySelector('[data-input-vector]').setAttribute('d',arrow(70,m.v));root.querySelector('[data-output-vector]').setAttribute('d',arrow(350,m.av));root.querySelector('[data-input-label]').textContent=`v = (${m.v.join(', ')})`;root.querySelector('[data-output-label]').textContent=`Av = (${m.av.join(', ')})`;root.querySelector('.vector-output').classList.toggle('vector-shown',step>=1);root.querySelector('[data-vector-equation]').textContent=step===0?'First, look at the input.':`A(${m.v.join(', ')}) = (${m.av.join(', ')})`;});
 const change=e=>{if(e.target.matches('[data-vector-example]')){example=e.target.value;describe();instance.refresh();}};root.addEventListener('change',change);
 return {cleanup(){instance.cleanup();root.removeEventListener('change',change);}};
}
function scope(root){
 let p=true,q=false;const captions=['','',''];
 root.innerHTML=`<div class="visual-heading"><h3>Follow the brackets from the inside out</h3><p>Predict: do these two formulas always give the same result?</p></div><div class="visual-controls"><button type="button" data-scope-input="p" aria-pressed="true">P: true</button><button type="button" data-scope-input="q" aria-pressed="false">Q: false</button></div><div class="scope-columns"><div><h4>Not both</h4><p class="scope-formula">¬<span data-inner-group>(P ∧ Q)</span></p><p class="scope-stage" data-scope-at="1">Inside: P ∧ Q is <strong data-inner-and></strong></p><p class="scope-stage" data-scope-at="2">Outside: ¬<span data-repeat-and></span> is <strong data-scope-left></strong></p></div><div><h4>Not P, and Q</h4><p class="scope-formula"><span data-not-group>(¬P)</span> ∧ Q</p><p class="scope-stage" data-scope-at="1">Inside: ¬P is <strong data-not-p></strong></p><p class="scope-stage" data-scope-at="2">Outside: <span data-repeat-not-p></span> ∧ <span data-q></span> is <strong data-scope-right></strong></p></div></div>${controls('scope',3)}<p class="visual-print-summary">Evaluate grouped parts before outer connectives. For P true and Q false, ¬(P ∧ Q) is true, whereas (¬P) ∧ Q is false. One differing assignment proves that the two formulas do not always agree.</p><p class="visual-note">Change P and Q and repeat. Sometimes the formulas agree; one assignment where they differ is enough to show that they do not mean the same thing.</p>`;
 const tf=value=>value?'T':'F';
 function describe(){const m=scopeModel(p,q);captions[0]=`P is ${p?'true':'false'} and Q is ${q?'true':'false'}. Identify the grouped parts before calculating: (P ∧ Q) on the left, and (¬P) on the right.`;captions[1]=`Inside the left group: ${tf(p)} ∧ ${tf(q)} = ${tf(m.innerAnd)}. Inside the right group: ¬${tf(p)} = ${tf(m.notP)}.`;captions[2]=`Now finish: ¬${tf(m.innerAnd)} = ${tf(m.left)} on the left, and ${tf(m.notP)} ∧ ${tf(q)} = ${tf(m.right)} on the right. ${m.left===m.right?'They agree for this assignment.':'They differ for this assignment.'}`;}
 describe();
 const instance=player(root,captions,step=>{const m=scopeModel(p,q);for(const [selector,value] of Object.entries({'[data-inner-and]':m.innerAnd,'[data-repeat-and]':m.innerAnd,'[data-not-p]':m.notP,'[data-repeat-not-p]':m.notP,'[data-q]':q,'[data-scope-left]':m.left,'[data-scope-right]':m.right}))root.querySelector(selector).textContent=(selector==='[data-q]'||((selector==='[data-scope-left]'||selector==='[data-scope-right]')?step>=2:step>=1))?tf(value):'?';
 root.querySelectorAll('[data-scope-input]').forEach(el=>{const val=el.dataset.scopeInput==='p'?p:q;el.setAttribute('aria-pressed',String(val));el.textContent=`${el.dataset.scopeInput.toUpperCase()}: ${val?'true':'false'}`;});
 root.querySelectorAll('[data-scope-at]').forEach(el=>{const visible=Number(el.dataset.scopeAt)<=step;el.classList.toggle('scope-visible',visible);el.setAttribute('aria-hidden','false');});root.querySelectorAll('[data-inner-group],[data-not-group]').forEach(el=>el.classList.toggle('scope-highlight',step===1));});
 const click=e=>{const button=e.target.closest('[data-scope-input]');if(!button)return;if(button.dataset.scopeInput==='p')p=!p;else q=!q;describe();instance.refresh();};root.addEventListener('click',click);
 return {cleanup(){instance.cleanup();root.removeEventListener('click',click);}};
}

/** @param {Document | Element} container */
export function mountVisuals(container=document){
 const instances=[];
 for(const root of container.querySelectorAll('[data-visual]')){
  const mount={construction,pairs,implication,substitution,vectors,scope}[root.dataset.visual];if(mount)instances.push(mount(root));
 }
 const disposeProofs=mountProofVisuals(container,player);
 return ()=>{instances.forEach(x=>x.cleanup());disposeProofs();};
}
