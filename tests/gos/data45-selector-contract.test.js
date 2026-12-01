const test = require('node:test');
const assert = require('node:assert/strict');

// Contract model: OT is an exact selector; OI-only queries must be unique.
// When both are supplied, validate OI against the exact OT, not OI cardinality.
function lookupByBoth(otId, oiId, rows) {
  if (otId) {
    const matches = rows.filter((r) => r.id === otId);
    if (matches.length !== 1) return { status: matches.length ? 'ambiguous' : 'unresolved' };
    if (oiId && matches[0].oiId !== oiId) return { status: 'conflict' };
    return { status: 'resolved', record: matches[0] };
  }
  if (!oiId) return { status: 'invalid-selector' };
  const matches = rows.filter((r) => r.oiId === oiId);
  if (matches.length !== 1) return { status: matches.length ? 'ambiguous' : 'unresolved' };
  return { status: 'resolved', record: matches[0] };
}

test('DATA-45 mock contract: contradictory OT and OI selectors explicitly conflict', () => {
 const rows=[{id:'OT-1',oiId:'OI-1'},{id:'OT-2',oiId:'OI-2'}];
 assert.equal(lookupByBoth('OT-1','OI-2',rows).status,'conflict');
});
test('DATA-45 mock contract: OI-only selector rejects multiple OTs',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'},{id:'OT-2',oiId:'OI-1'}];
 assert.equal(lookupByBoth(null,'OI-1',rows).status,'ambiguous');
});
test('DATA-45 mock contract: OT exact selector resolves deterministically',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'}];
 assert.equal(lookupByBoth('OT-1',null,rows).record.id,'OT-1');
});
test('DATA-45 mock contract: OT exact selector is not rejected by multiple linked OTs when OI agrees',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'},{id:'OT-2',oiId:'OI-1'}];
 assert.equal(lookupByBoth('OT-1','OI-1',rows).record.id,'OT-1');
});
test('DATA-45 mock contract: missing identifiers and duplicate OT identifiers are explicit',()=>{
 const rows=[{id:'OT-1',oiId:'OI-1'}];
 assert.equal(lookupByBoth(null,null,rows).status,'invalid-selector');
 assert.equal(lookupByBoth('OT-9',null,rows).status,'unresolved');
 assert.equal(lookupByBoth('OT-1',null,[...rows,{id:'OT-1',oiId:'OI-9'}]).status,'ambiguous');
});
