// Mathematical models for the visual explanations; no browser state.
export function equilateralConstruction(a={x:210,y:180},b={x:350,y:180}) {
 const dx=b.x-a.x,dy=b.y-a.y,radius=Math.hypot(dx,dy);
 if(!radius)throw new RangeError('A and B must be distinct.');
 return {a,b,radius,c:{x:(a.x+b.x)/2+Math.sqrt(3)*dy/2,y:(a.y+b.y)/2-Math.sqrt(3)*dx/2}};
}
export function pairModel(r,s){
 if(![r,s].every(n=>Number.isInteger(n)&&n>=0&&n<=4))throw new RangeError('Choose 0 to 4 pairs per group.');
 return {r,s,left:2*r,right:2*s,pairs:r+s,total:2*(r+s)};
}
export function implicationCases(){
 return [{p:true,q:true},{p:true,q:false},{p:false,q:true},{p:false,q:false}].map(row=>({...row,holds:!row.p||row.q}));
}
export function substitutionModel(x=null){
 if(x!==null&&(!Number.isInteger(x)||x< -3||x>13))throw new RangeError('Choose an integer from −3 to 13, or leave x unassigned.');
 return {x,left:x===null?null:x+6,right:17,truth:x===null?null:x+6===17};
}
export function scopeModel(p,q){
 if(typeof p!=='boolean'||typeof q!=='boolean')throw new TypeError('Truth values must be Boolean.');
 return {p,q,innerAnd:p&&q,notP:!p,left:!(p&&q),right:!p&&q};
}
export function vectorModel(example='axis'){
 const vectors={axis:[1,0],diagonal:[1,1],zero:[0,0]};
 if(!Object.hasOwn(vectors,example))throw new RangeError('Unknown vector example.');
 const v=[...vectors[example]],av=[2*v[0],3*v[1]],nonzero=v.some(x=>x!==0);
 return {v,av,nonzero,isEigenvector:nonzero&&v[0]*av[1]===v[1]*av[0],eigenvalue:example==='axis'?2:null};
}
