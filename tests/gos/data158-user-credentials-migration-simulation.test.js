const test = require('node:test');
const assert = require('node:assert/strict');

function normalize(value) {
  return String(value ?? '').trim().toLowerCase();
}

function isRecognizedSha256(record) {
  return record?.classification === 'SHA-256' &&
    typeof record.value === 'string' &&
    /^[a-f0-9]{64}$/i.test(record.value.trim());
}

function migrateIdentity(snapshot, createId) {
  if (
    !snapshot ||
    !Array.isArray(snapshot.users) ||
    !Array.isArray(snapshot.credentials) ||
    !Array.isArray(snapshot.userSectors) ||
    !Array.isArray(snapshot.sectors) ||
    typeof createId !== 'function'
  ) {
    throw new TypeError('Identity snapshot and injected ID factory are required');
  }

  const rollbackSnapshot = structuredClone(snapshot);
  const source = structuredClone(snapshot);
  const exceptions = [];
  const profiles = [];
  const credentials = [];
  const userSectors = [];
  const usernameCounts = new Map();

  source.users.forEach((user) => {
    const key = normalize(user.username);
    if (key) usernameCounts.set(key, (usernameCounts.get(key) || 0) + 1);
  });

  const profileByUsername = new Map();

  source.users.forEach((user, index) => {
    const username = normalize(user.username);
    if (!username) {
      exceptions.push({ code: 'invalid-username', sourceIndex: index });
      return;
    }
    if (usernameCounts.get(username) !== 1) {
      exceptions.push({ code: 'duplicate-username', sourceIndex: index });
      return;
    }

    const userId = createId('user', index);
    const profile = {
      id: userId,
      username: String(user.username).trim(),
      fullName: user.fullName || '',
      role: user.role || '',
      status: user.status || 'Activo',
      phone: user.phone || '',
      email: user.email || ''
    };
    profiles.push(profile);
    profileByUsername.set(username, profile);

    const matchingCredentials = source.credentials.filter(
      (item) => normalize(item.username) === username
    );
    const legacyCredential = matchingCredentials.length === 1 ? matchingCredentials[0] : null;
    const storedValue = legacyCredential?.value;
    const recognized = matchingCredentials.length === 1 && isRecognizedSha256(legacyCredential);
    credentials.push({
      id: createId('credential', index),
      userId,
      passwordHash: recognized ? storedValue.trim().toLowerCase() : null,
      hashVersion: recognized ? 'SHA-256' : null,
      status: recognized ? 'Activa' : 'ResetRequerido'
    });
    if (matchingCredentials.length !== 1) {
      exceptions.push({
        code: matchingCredentials.length ? 'credential-ambiguous' : 'credential-missing',
        sourceIndex: index
      });
    } else if (!recognized) {
      exceptions.push({
        code: !storedValue ? 'credential-empty' : 'credential-reset-required',
        sourceIndex: index
      });
    }
  });

  source.userSectors.forEach((relation, index) => {
    const username = normalize(relation.username);
    const profile = profileByUsername.get(username);
    if (!profile) {
      exceptions.push({
        code: usernameCounts.get(username) > 1 ? 'user-ambiguous' : 'user-unresolved',
        relationIndex: index
      });
      return;
    }

    const sectorKey = normalize(relation.sector);
    const matches = source.sectors.filter((sector) => normalize(sector.name) === sectorKey);
    if (matches.length !== 1) {
      exceptions.push({
        code: matches.length ? 'sector-ambiguous' : 'sector-unresolved',
        relationIndex: index
      });
      return;
    }
    if (!matches[0].id) {
      exceptions.push({ code: 'sector-missing-id', relationIndex: index });
      return;
    }

    userSectors.push({
      id: createId('user-sector', index),
      userId: profile.id,
      sectorId: matches[0].id,
      status: relation.status || 'Activo'
    });
  });

  return {
    migrated: { users: profiles, credentials, userSectors },
    exceptions,
    rollback() {
      return structuredClone(rollbackSnapshot);
    }
  };
}

function toLegacyProfile(profile, userSectors, sectors) {
  const activeRelations = userSectors.filter(
    (relation) => relation.userId === profile.id && relation.status === 'Activo'
  );
  const sector = activeRelations.length === 1
    ? sectors.find((item) => item.id === activeRelations[0].sectorId)?.name || null
    : null;

  return {
    ID: profile.id,
    Nombre_Usuario: profile.username,
    Nombre_Completo: profile.fullName,
    Privilegios: profile.role,
    Sector: sector
  };
}

function createIdFactory() {
  let next = 0;
  return (kind) => `SYNTHETIC-${kind}-${++next}`;
}

test('DATA-158: separates profile and recognized credential without exposing hash in profile', () => {
  const snapshot = {
    users: [{ username: 'alice', fullName: 'Alice Demo', role: 'Tecnico', status: 'Activo' }],
    credentials: [{ username: 'alice', value: 'a'.repeat(64), classification: 'SHA-256' }],
    userSectors: [{ username: 'alice', sector: 'North', status: 'Activo' }],
    sectors: [{ id: 'SEC-1', name: 'North' }]
  };
  const result = migrateIdentity(snapshot, createIdFactory());
  assert.equal(result.migrated.users.length, 1);
  assert.equal(result.migrated.credentials.length, 1);
  assert.equal(result.migrated.credentials[0].passwordHash, 'a'.repeat(64));
  assert.equal('passwordHash' in result.migrated.users[0], false);
  assert.equal(result.migrated.credentials[0].userId, result.migrated.users[0].id);
  const legacy = toLegacyProfile(
    result.migrated.users[0],
    result.migrated.userSectors,
    snapshot.sectors
  );
  assert.deepEqual(
    Object.keys(legacy),
    ['ID', 'Nombre_Usuario', 'Nombre_Completo', 'Privilegios', 'Sector']
  );
  assert.equal(legacy.Sector, 'North');
  assert.equal('passwordHash' in legacy, false);
});

test('DATA-158: plaintext, empty and unknown credentials require reset and are not copied', () => {
  const snapshot = {
    users: [
      { username: 'plain' },
      { username: 'empty' },
      { username: 'unknown' },
      { username: 'hex-unclassified' }
    ],
    credentials: [
      { username: 'plain', value: 'demo-plaintext-secret' },
      { username: 'empty', value: '' },
      { username: 'unknown', value: 'legacy-format-v9' },
      { username: 'hex-unclassified', value: 'f'.repeat(64) }
    ],
    userSectors: [],
    sectors: []
  };
  const result = migrateIdentity(snapshot, createIdFactory());
  assert.deepEqual(
    result.migrated.credentials.map((item) => item.status),
    ['ResetRequerido', 'ResetRequerido', 'ResetRequerido', 'ResetRequerido']
  );
  assert.deepEqual(
    result.migrated.credentials.map((item) => item.passwordHash),
    [null, null, null, null]
  );
  assert.equal(JSON.stringify(result.migrated).includes('demo-plaintext-secret'), false);
  assert.equal(JSON.stringify(result.exceptions).includes('demo-plaintext-secret'), false);
  assert.equal(JSON.stringify(result.migrated).includes('legacy-format-v9'), false);
  assert.equal(JSON.stringify(result.migrated).includes('f'.repeat(64)), false);
});

test('DATA-158: normalized duplicate usernames are isolated without selecting a winner', () => {
  const snapshot = {
    users: [{ username: ' Alice ' }, { username: 'alice' }],
    credentials: [{ username: 'alice', value: 'b'.repeat(64) }],
    userSectors: [{ username: 'ALICE', sector: 'North' }],
    sectors: [{ id: 'SEC-1', name: 'North' }]
  };
  const result = migrateIdentity(snapshot, createIdFactory());
  assert.equal(result.migrated.users.length, 0);
  assert.equal(result.migrated.credentials.length, 0);
  assert.equal(result.migrated.userSectors.length, 0);
  assert.equal(result.exceptions.filter((item) => item.code === 'duplicate-username').length, 2);
  assert.equal(result.exceptions.some((item) => item.code === 'user-ambiguous'), true);
});

test('DATA-158: missing or ambiguous sectors remain unresolved without a default', () => {
  const snapshot = {
    users: [{ username: 'alice' }, { username: 'bob' }],
    credentials: [
      { username: 'alice', value: 'd'.repeat(64), classification: 'SHA-256' },
      { username: 'bob', value: 'e'.repeat(64), classification: 'SHA-256' }
    ],
    userSectors: [
      { username: 'alice', sector: 'Missing' },
      { username: 'bob', sector: 'North' }
    ],
    sectors: [
      { id: 'SEC-1', name: 'North' },
      { id: 'SEC-2', name: ' north ' }
    ]
  };
  const result = migrateIdentity(snapshot, createIdFactory());
  assert.equal(result.migrated.userSectors.length, 0);
  assert.deepEqual(
    result.exceptions.map((item) => item.code).sort(),
    ['sector-ambiguous', 'sector-unresolved']
  );
  const profile = result.migrated.users[0];
  const legacy = toLegacyProfile(profile, result.migrated.userSectors, snapshot.sectors);
  assert.equal(legacy.Sector, null);
});

test('DATA-158: source is immutable and rollback restores the exact identity snapshot', () => {
  const snapshot = {
    users: [{ username: 'alice', fullName: 'Alice', role: 'Tecnico' }],
    credentials: [{ username: 'alice', value: 'c'.repeat(64), classification: 'SHA-256' }],
    userSectors: [{ username: 'alice', sector: 'North', status: 'Activo' }],
    sectors: [{ id: 'SEC-1', name: 'North' }],
    metadata: { version: 3, untouched: true }
  };
  const before = JSON.stringify(snapshot);
  const result = migrateIdentity(snapshot, createIdFactory());
  assert.equal(JSON.stringify(snapshot), before);
  assert.equal(JSON.stringify(result.rollback()), before);
});

test('DATA-158: invalid snapshots fail closed and ID format remains injected', () => {
  assert.throws(
    () => migrateIdentity({ users: [], credentials: [], userSectors: [] }, createIdFactory()),
    /snapshot and injected ID factory/
  );
  const calls = [];
  const snapshot = {
    users: [{ username: 'alice' }],
    credentials: [],
    userSectors: [],
    sectors: []
  };
  migrateIdentity(snapshot, (kind, index) => {
    calls.push({ kind, index });
    return `test-id-${calls.length}`;
  });
  assert.deepEqual(calls.map((item) => item.kind), ['user', 'credential']);
});


test('DATA-158: duplicate legacy credential rows are ambiguous and never selected', () => {
  const snapshot = {
    users: [{ username: 'alice' }],
    credentials: [
      { username: 'alice', value: 'f'.repeat(64), classification: 'SHA-256' },
      { username: ' ALICE ', value: 'e'.repeat(64), classification: 'SHA-256' }
    ],
    userSectors: [],
    sectors: []
  };
  const result = migrateIdentity(snapshot, createIdFactory());
  assert.equal(result.migrated.credentials.length, 1);
  assert.equal(result.migrated.credentials[0].status, 'ResetRequerido');
  assert.equal(result.migrated.credentials[0].passwordHash, null);
  assert.equal(result.exceptions.some((item) => item.code === 'credential-ambiguous'), true);
});


test('DATA-158: missing credential rows require reset without creating a password value', () => {
  const snapshot = {
    users: [{ username: 'orphan' }],
    credentials: [],
    userSectors: [],
    sectors: []
  };
  const result = migrateIdentity(snapshot, createIdFactory());
  assert.equal(result.migrated.credentials[0].status, 'ResetRequerido');
  assert.equal(result.migrated.credentials[0].passwordHash, null);
  assert.equal(result.exceptions.some((item) => item.code === 'credential-missing'), true);
});

test('DATA-158: a unique sector without a stable ID is not linked', () => {
  const snapshot = {
    users: [{ username: 'alice' }],
    credentials: [{ username: 'alice', value: 'd'.repeat(64) }],
    userSectors: [{ username: 'alice', sector: 'North' }],
    sectors: [{ name: 'North' }]
  };
  const result = migrateIdentity(snapshot, createIdFactory());
  assert.equal(result.migrated.userSectors.length, 0);
  assert.equal(result.exceptions.some((item) => item.code === 'sector-missing-id'), true);
});

test('DATA-158: multiple active sector relations do not select a default legacy sector', () => {
  const snapshot = {
    users: [{ username: 'alice' }],
    credentials: [{ username: 'alice', value: 'e'.repeat(64), classification: 'SHA-256' }],
    userSectors: [
      { username: 'alice', sector: 'North', status: 'Activo' },
      { username: 'alice', sector: 'South', status: 'Activo' }
    ],
    sectors: [{ id: 'SEC-1', name: 'North' }, { id: 'SEC-2', name: 'South' }]
  };
  const result = migrateIdentity(snapshot, createIdFactory());
  assert.equal(result.migrated.userSectors.length, 2);
  const legacy = toLegacyProfile(result.migrated.users[0], result.migrated.userSectors, snapshot.sectors);
  assert.equal(legacy.Sector, null);
});
