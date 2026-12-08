// Small, exact models behind the proof-module illustrations.
export function quantifierModel(matrix,columns=matrix[0]?.length??0){
 if(!Number.isInteger(columns)||columns<0||!matrix.every(row=>Array.isArray(row)&&row.length===columns&&row.every(x=>typeof x==='boolean')))throw new TypeError('A rectangular Boolean matrix is required.');
 const rowWitnesses=matrix.map(row=>row.findIndex(Boolean));
 const commonDays=Array.from({length:columns},(_,d)=>d).filter(d=>matrix.every(row=>row[d]));
 const unavailableStudents=matrix.map((row,s)=>row.every(x=>!x)?s:-1).filter(s=>s>=0);
 return {rowWitnesses,commonDays,unavailableStudents,forallExists:rowWitnesses.every(d=>d>=0),existsForall:commonDays.length>0,negatedForallExists:unavailableStudents.length>0,negatedExistsForall:Array.from({length:columns},(_,d)=>d).every(d=>matrix.some(row=>!row[d]))};
}
export function equivalenceRows(){return [[true,true],[true,false],[false,true],[false,false]].map(([p,q])=>({p,q,original:!p||q,converse:!q||p,inverse:p||!q,contrapositive:q||!p,disjunction:!p||q,biconditional:p===q}));}
export function inductionPrefix(base=true,brokenLink=-1,end=8){
 if(!Number.isInteger(end)||end<0||end>30||!Number.isInteger(brokenLink)||brokenLink< -1||brokenLink>=end)throw new RangeError('Invalid finite induction display.');
 const reached=[!!base];for(let n=1;n<=end;n++)reached.push(reached[n-1]&&n-1!==brokenLink);return reached;
}
export function rootsModel(target=4,nonnegative=false){
 if(![-1,0,4].includes(target))throw new RangeError('Choose target −1, 0 or 4.');
 const roots=target<0?[]:target===0?[0]:[-2,2];const allowed=nonnegative?roots.filter(x=>x>=0):roots;
 return {target,roots:allowed,exists:allowed.length>0,atMostOne:allowed.length<=1,exactlyOne:allowed.length===1};
}
export function smallestFactor(n){
 if(!Number.isSafeInteger(n)||n<2)throw new RangeError('An integer at least 2 is required.');
 for(let d=2;d*d<=n;d++)if(n%d===0)return d;return n;
}
export function polynomialCase(n){
 if(!Number.isInteger(n)||n<0||n>45)throw new RangeError('Choose an integer from 0 to 45.');
 const value=n*n+n+41,factor=smallestFactor(value);return {n,value,prime:factor===value,factor,other:value/factor};
}
export function cancellationCase(a,b){
 if(![a,b].every(Number.isFinite))throw new TypeError('Finite real values required.');
 const premise=a*a===a*b,conclusion=a===b;return {a,b,premise,conclusion,mayDivide:a!==0,counterexample:premise&&!conclusion,repaired:!premise||a===0||conclusion};
}
export const setRegionPoints=[{x:430,y:320},{x:235,y:310},{x:360,y:120},{x:290,y:220},{x:110,y:120},{x:180,y:220},{x:235,y:110},{x:235,y:185}];
export function setMembership(a,b,c){
 if(![a,b,c].every(x=>typeof x==='boolean'))throw new TypeError('Memberships must be Boolean.');
 return {a,b,c,left:a&&(b||c),right:(a&&b)||(a&&c),point:setRegionPoints[(a?4:0)+(b?2:0)+(c?1:0)]};
}
