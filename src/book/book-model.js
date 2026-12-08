// Derive navigation and counts from the ordered catalog, never from ID arithmetic.
export function bookModel(catalog) {
 const ordered=[...catalog].sort((a,b)=>a.order-b.order);
 const authored=ordered.filter(l=>l.available);
 return {ordered,authored,total:ordered.length,planned:ordered.length-authored.length,nextPair:ordered.filter(l=>!l.available).slice(0,2)};
}
export function neighbours(catalog,id) {
 const ordered=[...catalog].sort((a,b)=>a.order-b.order),index=ordered.findIndex(l=>l.id===id);
 return {previous:ordered[index-1]??null,next:ordered[index+1]??null};
}
