const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(headers, row) {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(headers);
  if (row) users.appendRow(row);
  env.context.getUserRole = () => 'Desarrollador';
  env.context.handleGetUserSector = () => ({ sector: 'Sector A' });
  env.context.handleUpdateUserSector = () => ({ status: 'success' });
  return { env, users };
}

function create(env) {
  return env.context.handleCreateUser({
    requestorUsername: 'admin',
    username: 'existente',
    password: 'secret',
    privilegios: 'Jefe',
    telefono: '222',
    correo_electronico: 'new@example.test',
    nombre_completo: 'Nombre Nuevo',
    sector: 'Sector A'
  });
}

test('DATA-125 runtime: createUser duplicate detection and append depend on A:H order', () => {
  const canonical = prepare(
    ['ID', 'username', 'password', 'privilegios', 'telefono', 'correo_electronico', 'nombre_completo', 'extra'],
    ['U-OLD', 'existente', 'hash', 'Empleado', '111', 'old@example.test', 'Nombre Anterior', '']
  );

  const canonicalResult = create(canonical.env);
  assert.equal(canonicalResult.status, 'error');
  assert.equal(canonical.users.getLastRow(), 2);

  const reordered = prepare(
    ['ID', 'privilegios', 'username', 'nombre_completo', 'password', 'telefono', 'correo_electronico', 'extra'],
    ['U-OLD', 'Jefe', 'existente', 'Nombre Anterior', 'hash', '111', 'old@example.test', '']
  );

  const reorderedResult = create(reordered.env);
  assert.equal(reorderedResult.status, 'success');
  assert.equal(reordered.users.getLastRow(), 3);
  assert.equal(reordered.users.rows[2][1], 'existente');
  assert.ok(reordered.users.rows[2][2]);
  assert.notEqual(reordered.users.rows[2][2], 'secret');
  assert.equal(reordered.users.rows[2][3], 'Jefe');
});
