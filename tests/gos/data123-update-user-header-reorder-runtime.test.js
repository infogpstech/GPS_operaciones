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
  users.appendRow(row);
  env.context.getUserRole = () => 'Desarrollador';
  env.context.handleGetUserSector = () => ({ sector: 'Sector A' });
  env.context.handleUpdateUserSector = () => ({ status: 'success' });
  return { env, users };
}

function update(env) {
  return env.context.handleUpdateUser({
    requestorUsername: 'admin',
    id: 'U-123',
    username: 'nuevo',
    password: '',
    privilegios: 'Jefe',
    telefono: '111',
    correo_electronico: 'nuevo@example.test',
    nombre_completo: 'Nombre Nuevo',
    sector: 'Sector A'
  });
}

test('DATA-123 runtime: updateUser writes user fields to fixed columns B:G', () => {
  const canonical = prepare(
    ['ID', 'username', 'password', 'privilegios', 'telefono', 'correo_electronico', 'nombre_completo', 'extra'],
    ['U-123', 'anterior', 'hash', 'Empleado', '000', 'anterior@example.test', 'Nombre Anterior', '']
  );

  const canonicalResult = update(canonical.env);
  assert.equal(canonicalResult.status, 'success');
  assert.equal(canonical.users.rows[1][1], 'nuevo');
  assert.equal(canonical.users.rows[1][3], 'Jefe');
  assert.equal(canonical.users.rows[1][4], '111');
  assert.equal(canonical.users.rows[1][5], 'nuevo@example.test');
  assert.equal(canonical.users.rows[1][6], 'Nombre Nuevo');

  const reordered = prepare(
    ['ID', 'privilegios', 'username', 'nombre_completo', 'telefono', 'correo_electronico', 'password', 'extra'],
    ['U-123', 'Empleado', 'anterior', 'Nombre Anterior', '000', 'anterior@example.test', 'hash', '']
  );

  const reorderedResult = update(reordered.env);
  assert.equal(reorderedResult.status, 'success');
  assert.equal(reordered.users.rows[1][1], 'nuevo');
  assert.equal(reordered.users.rows[1][3], 'Jefe');
  assert.equal(reordered.users.rows[1][6], 'Nombre Nuevo');
});
