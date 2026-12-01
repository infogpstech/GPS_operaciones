const test = require('node:test');
const assert = require('node:assert/strict');

// Synthetic-only reference resolution and reversible transform.
function isPresent(value) { return value !== null && value !== undefined && String(value).trim() !== ''; }
function resolveUnique(value, candidates, key) {
  if (!isPresent(value)) return { status: 'invalid-reference', id: null };
  const matches = candidates.filter((x) => x && isPresent(x[key]) && String(x[key]) === String(value));
  if (matches.length !== 1) return { status: matches.length ? 'ambiguous' : 'unresolved', id: null };
  if (!isPresent(matches[0].id)) return { status: 'missing-target-id', id: null };
  return { status: 'resolved', id: matches[0].id };
}
function transform(snapshot) {
  if (!snapshot || !Array.isArray(snapshot.orders) || !Array.isArray(snapshot.users) || !Array.isArray(snapshot.relations)) {
    throw new TypeError('Snapshot must include orders, users and relations arrays');
  }
  const source = structuredClone(snapshot);
  const exceptions = [];
  const migrated = structuredClone(source);
  migrated.relations = migrated.relations.map((relation) => {
    let table, key;
    if (relation.kind === 'sector-user') { table = source.users; key = 'username'; }
    else if (relation.kind === 'order') { table = source.orders; key = 'reference'; }
    else { table = []; key = 'reference'; }
    const result = relation.kind === 'order' || relation.kind === 'sector-user'
      ? resolveUnique(relation.reference, table, key)
      : { status: 'invalid-relation-kind', id: null };
    if (result.status !== 'resolved') exceptions.push({ relation, status: result.status });
    return { ...relation, resolvedId: result.id, resolution: result.status };
  });
  return { original: source, migrated, exceptions };
}

test('DATA-43 simulation: uniquely resolvable references assign stable IDs', () => {
  const snapshot = { orders: [{ id: 'OI-1', reference: 'one' }], users: [{ id: 'U-1', username: 'alice' }], relations: [{ kind: 'order', reference: 'one' }, { kind: 'sector-user', reference: 'alice' }] };
  const result = transform(snapshot);
  assert.equal(result.migrated.relations[0].resolvedId, 'OI-1');
  assert.equal(result.migrated.relations[1].resolvedId, 'U-1');
  assert.deepEqual(result.exceptions, []);
  assert.equal(snapshot.relations[0].resolvedId, undefined);
});
test('DATA-43 simulation: duplicate and missing references remain explicit', () => {
  const snapshot = { orders: [{ id: 'OI-1', reference: 'dup' }, { id: 'OI-2', reference: 'dup' }], users: [], relations: [{ kind: 'order', reference: 'dup' }, { kind: 'order', reference: 'missing' }] };
  const result = transform(snapshot);
  assert.equal(result.migrated.relations[0].resolution, 'ambiguous');
  assert.equal(result.migrated.relations[0].resolvedId, null);
  assert.equal(result.migrated.relations[1].resolution, 'unresolved');
  assert.equal(result.exceptions.length, 2);
});
test('DATA-43 simulation: blank references and invalid relation kinds are not resolved by undefined fields', () => {
  const snapshot = { orders: [{ id: 'OI-1' }], users: [{ id: 'U-1' }], relations: [{ kind: 'order', reference: undefined }, { kind: 'sector-user', reference: '' }, { kind: 'unknown', reference: 'x' }] };
  const result = transform(snapshot);
  assert.deepEqual(result.migrated.relations.map(x => x.resolution), ['invalid-reference', 'invalid-reference', 'invalid-relation-kind']);
  assert.equal(result.exceptions.length, 3);
});
test('DATA-43 simulation: target without stable ID cannot be resolved', () => {
  const snapshot = { orders: [{ reference: 'ref-no-id' }], users: [], relations: [{ kind: 'order', reference: 'ref-no-id' }] };
  assert.equal(transform(snapshot).migrated.relations[0].resolution, 'missing-target-id');
});
test('DATA-43 simulation: snapshot is unchanged and rollback clone is lossless', () => {
  const snapshot = { orders: [{ id: 'OI-7', reference: 'ref7', extra: { untouched: true } }], users: [{ id: 'U-9', username: 'bob' }], relations: [{ kind: 'order', reference: 'ref7' }] };
  const before = JSON.stringify(snapshot);
  const result = transform(snapshot);
  assert.equal(JSON.stringify(result.original), before);
  assert.equal(JSON.stringify(snapshot), before);
  assert.equal(JSON.stringify(structuredClone(result.original)), before);
});
test('DATA-43 simulation: malformed snapshot rejects instead of guessing', () => {
  assert.throws(() => transform({ orders: [], users: [] }), /arrays/);
});
