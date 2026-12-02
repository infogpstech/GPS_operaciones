const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const data158 = fs.readFileSync(
  path.join(__dirname, 'data158-user-credentials-migration-simulation.test.js'),
  'utf8'
);

test('DATA-161: administrative user list exposes the UI projection without credential fields', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow([
    'ID', 'username', 'password', 'privilegios',
    'telefono', 'correo_electronico', 'nombre_completo', 'extra'
  ]);
  users.appendRow([
    'U-ADMIN', 'admin', 'synthetic-admin-hash', 'Desarrollador',
    '111', 'admin@example.test', 'Admin Sintetico', ''
  ]);
  users.appendRow([
    'U-TECH', 'tecnico', 'synthetic-tech-hash', 'Tecnico',
    '222', 'tech@example.test', 'Tecnico Sintetico', ''
  ]);

  const result = env.context.handleGetUsersList({ requestorUsername: 'admin' });

  assert.equal(result.status, 'success');
  assert.equal(result.data.length, 2);
  assert.deepEqual(
    Object.keys(result.data[0]).sort(),
    [
      'id',
      'nombre_usuario',
      'nombre_completo',
      'privilegios',
      'sector',
      'telefono',
      'correo_electronico'
    ].sort()
  );
  assert.equal(JSON.stringify(result.data).includes('synthetic-admin-hash'), false);
  assert.equal(JSON.stringify(result.data).includes('synthetic-tech-hash'), false);
});

test('DATA-161 compatibility: login profile projection keeps legacy UI names and excludes credentials', () => {
  const start = data158.indexOf('function toLegacyProfile(');
  const end = data158.indexOf('\nfunction createIdFactory(', start);
  assert.ok(start >= 0 && end > start, 'synthetic profile adapter must exist');
  const adapter = data158.slice(start, end);

  for (const field of [
    'ID: profile.id',
    'Nombre_Usuario: profile.username',
    'Nombre_Completo: profile.fullName',
    'Privilegios: profile.role',
    'Sector: sector'
  ]) {
    assert.ok(adapter.includes(field), `missing legacy profile mapping: ${field}`);
  }
  assert.doesNotMatch(adapter, /passwordHash|PasswordHash|password/i);

  for (const field of ['Nombre_Usuario', 'Nombre_Completo', 'Privilegios', 'Sector']) {
    assert.ok(main.includes(`user.${field}`), `main.js no longer consumes ${field}`);
  }
});

test('DATA-161 baseline risk marker: missing user-sector relation returns the default sector', () => {
  const env = createAppsScriptEnvironment(core);
  const result = env.context.handleGetUserSector({ username: 'usuario-sin-sector' });

  assert.equal(result.status, 'success');
  assert.equal(result.sector, 'San Pedro Sula');
  assert.equal(env.gos.getSheetByName('Usuarios_Sectores').getLastRow(), 1);
  assert.equal(env.gos.getSheetByName('Tecnicos').getLastRow(), 1);
});

test('DATA-161 baseline risk marker: changePassword accepts a request without currentPassword', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'username', 'password', 'privilegios']);
  users.appendRow(['U-161', 'usuario', env.context.hashPassword('old-secret'), 'Tecnico']);
  const previousHash = users.rows[1][2];

  const result = env.context.handleChangePassword({
    username: 'usuario',
    newPassword: 'new-secret'
  });

  assert.equal(result.status, 'success');
  assert.notEqual(users.rows[1][2], previousHash);
  assert.notEqual(users.rows[1][2], 'new-secret');
});
