const test=require('node:test');
const assert=require('node:assert/strict');

// Synthetic characterization only; production handlers are not invoked.
function resolveOtDetails(rows,{otId,oiId}){
 if(otId){
  const matches=rows.filter(r=>String(r.id)===String(otId));
  if(matches.length!==1)return {status:matches.length?'ambiguous':'unresolved'};
  if(oiId&&String(matches[0].oiId)!==String(oiId))return {status:'conflict'};
  return {status:'resolved',record:matches[0]};
 }
 if(!oiId)return {status:'invalid-selector'};
 const matches=rows.filter(r=>String(r.oiId)===String(oiId));
 return matches.length===1?{status:'resolved',record:matches[0]}:{status:matches.length?'ambiguous':'unresolved'};
}
function collectReceptionPhotos(rows,orderId){
 return rows.filter(r=>String(r.orderId)===String(orderId)).map(r=>r.photos);
}
test('DATA-49: exact OT detail selector is deterministic with several OTs for one OI',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'},{id:'OT-2',oiId:'OI-1'}];
 assert.equal(resolveOtDetails(rows,{otId:'OT-2'}).record.id,'OT-2');
});
test('DATA-49: OI-only OT details lookup exposes multiple matches',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'},{id:'OT-2',oiId:'OI-1'}];
 assert.equal(resolveOtDetails(rows,{oiId:'OI-1'}).status,'ambiguous');
});
test('DATA-49: contradictory OT and OI selectors are not silently accepted',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'}];
 assert.equal(resolveOtDetails(rows,{otId:'OT-1',oiId:'OI-2'}).status,'conflict');
});
test('DATA-49: duplicate OT identifiers are ambiguous',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'},{id:'OT-1',oiId:'OI-2'}];
 assert.equal(resolveOtDetails(rows,{otId:'OT-1'}).status,'ambiguous');
});
test('DATA-49: reception photo collection preserves multiple receptions for one order',()=>{
 const rows=[{orderId:'OI-1',photos:'first'},{orderId:'OI-1',photos:'second'}];
 assert.deepEqual(collectReceptionPhotos(rows,'OI-1'),['first','second']);
});
test('DATA-49: photo lookup does not mix receptions from another order',()=>{
 const rows=[{orderId:'OI-1',photos:'first'},{orderId:'OI-2',photos:'other'}];
 assert.deepEqual(collectReceptionPhotos(rows,'OI-1'),['first']);
});
