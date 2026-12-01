const test = require('node:test');
const assert = require('node:assert/strict');

// Synthetic-only reference resolution and reversible transform. This intentionally
// does not invoke GOS handlers or Apps Script APIs.
function resolveUnique(value, candidates, key) {
  const matches = candidates.filter((x) => String(x[key]) === String(value));
  if (matches.length === 1) return { status: 'resolved', id: matches[0].id };
  return { status: matches.length ? 'ambiguous' : 'unresolved', id: null };
}
function transform(snapshot) {
  const source = structuredClone(snapshot);
  const orders = source.orders;
  const technicians = source.users;
  const exceptions = [];
  const migrated = structuredClone(source);
  migrated.relations = migrated.relations.map((relation) => {
    const table = relation.kind === 'sector-user' ? technicians : orders;
    const key = relation.kind === 'sector-user' ? 'username' : 'reference';
    const result = resolveUnique(relation.reference, table, key);
    if (result.status !== 'resolved') exceptions.push({ relation, status: result.status });
    return { ...relation, resolvedId: result.id, resolution: result.status };
  });
  return { original: source, migrated, exceptions };
}

test('DATA-43 simulation: uniquely resolvable references are assigned, preserving stable IDs', () => {
  const snapshot = { orders: [{ id: 'OI-1', reference: 'one' }], users: [{ id: 'U-1', username: 'alice' }], relations: [{ kind: 'order', reference: 'one' }, { kind: 'sector-user', reference: 'alice' }] };
  const result = transform(snapshot);
  assert.equal(result.migrated.relations[0].resolvedId, 'OI-1');
  assert.equal(result.migrated.relations[1].resolvedId, 'U-1');
  assert.deepEqual(result.exceptions, []);
  assert.equal(snapshot.relations[0].resolvedId, undefined);
});

test('DATA-43 simulation: duplicate and missing references remain explicit exceptions', () => {
  const snapshot = { orders: [{ id: 'OI-1', reference: 'dup' }, { id: 'OI-2', reference: 'dup' }], users: [], relations: [{ kind: 'order', reference: 'dup' }, { kind: 'order', reference: 'missing' }] };
  const result = transform(snapshot);
  assert.equal(result.migrated.relations[0].resolution, 'ambiguous');
  assert.equal(result.migrated.relations[0].resolvedId, null);
  assert.equal(result.migrated.relations[1].resolution, 'unresolved');
  assert.equal(result.exceptions.length, 2);
});

test('DATA-43 simulation: rollback snapshot is lossless and transformation does not mutate source', () => {
  const snapshot = { orders: [{ id: 'OI-7', reference: 'ref7', extra: { untouched: true } }], users: [{ id: 'U-9', username: 'bob' }], relations: [{ kind: 'order', reference: 'ref7' }] };
  const before = JSON.stringify(snapshot);
  const result = transform(snapshot);
  assert.equal(JSON.stringify(result.original), before);
  assert.equal(JSON.stringify(snapshot), before);
  const rollback = structuredClone(result.original);
  assert.equal(JSON.stringify(rollback), before);
});
