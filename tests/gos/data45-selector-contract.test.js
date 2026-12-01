const test = require('node:test');
const assert = require('node:assert/strict');
function lookupByBoth(otId, oiId, rows) {
 const byOt = otId ? rows.filter(r => r.id === otId) : [];
 const byOi = oiId ? rows.filter(r => r.oiId === oiId) : [];
 if (otId && oiId && byOt.length === 1 && byOi.length === 1 && byOt[0].id !== byOi[0].id) return {status:'conflict'};
 if (otId && byOt.length > 1 || oiId && byOi.length > 1) return {status:'ambiguous'};
 const selected = otId ? byOt : byOi;
 return selected.length === 1 ? {status:'resolved',record:selected[0]} : {status:'unresolved'};
}
test('DATA-45 mock contract: contradictory OT and OI selectors are not silently accepted',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'},{id:'OT-2',oiId:'OI-2'}];
 assert.equal(lookupByBoth('OT-1','OI-2',rows).status,'conflict');
});
test('DATA-45 mock contract: ambiguous OI selector is explicit',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'},{id:'OT-2',oiId:'OI-1'}];
 assert.equal(lookupByBoth(null,'OI-1',rows).status,'ambiguous');
});
test('DATA-45 mock contract: OT selector alone resolves deterministically',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'}];
 assert.equal(lookupByBoth('OT-1',null,rows).record.id,'OT-1');
});
