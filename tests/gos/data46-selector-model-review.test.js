const test = require('node:test');
const assert = require('node:assert/strict');

// Pure contract model: exact OT selection is authoritative only if the supplied
// OI selector agrees with the selected OT. OI-only lookup must be unique.
function resolveSelectors(otId, oiId, rows) {
  if (otId) {
    const exact = rows.filter((row) => row.id === otId);
    if (exact.length !== 1) return { status: exact.length ? 'ambiguous' : 'unresolved' };
    if (oiId && exact[0].oiId !== oiId) return { status: 'conflict' };
    return { status: 'resolved', record: exact[0] };
  }
  if (!oiId) return { status: 'invalid-selector' };
  const matches = rows.filter((row) => row.oiId === oiId);
  if (matches.length !== 1) return { status: matches.length ? 'ambiguous' : 'unresolved' };
  return { status: 'resolved', record: matches[0] };
}

const rows = [
  { id: 'OT-1', oiId: 'OI-1' },
  { id: 'OT-2', oiId: 'OI-1' },
  { id: 'OT-3', oiId: 'OI-3' },
];

test('DATA-46 selector model: exact OT remains resolvable with multi-OT OI when consistent', () => {
  assert.deepEqual(resolveSelectors('OT-1', 'OI-1', rows), { status: 'resolved', record: rows[0] });
});
test('DATA-46 selector model: exact OT plus unrelated OI is conflict', () => {
  assert.equal(resolveSelectors('OT-1', 'OI-3', rows).status, 'conflict');
});
test('DATA-46 selector model: OI-only lookup rejects multiple linked OTs', () => {
  assert.equal(resolveSelectors(null, 'OI-1', rows).status, 'ambiguous');
});
test('DATA-46 selector model: OI-only lookup resolves single linked OT', () => {
  assert.equal(resolveSelectors(null, 'OI-3', rows).record.id, 'OT-3');
});
test('DATA-46 selector model: missing OT and OI are not guessed', () => {
  assert.equal(resolveSelectors('OT-missing', null, rows).status, 'unresolved');
  assert.equal(resolveSelectors(null, null, rows).status, 'invalid-selector');
});
test('DATA-46 selector model: duplicate exact OT identifiers fail explicitly', () => {
  assert.equal(resolveSelectors('OT-1', null, [...rows, { id: 'OT-1', oiId: 'OI-9' }]).status, 'ambiguous');
});
