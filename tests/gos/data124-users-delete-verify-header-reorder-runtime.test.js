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
  env.context.verifyPassword = () => true;
  return { env, users };
}

test('DATA-124 runtime: deleteUser and verifyPassword depend on username/password B/C', () => {
  const canonical = prepare(
    ['ID', 'username', 'password', 'privilegios', 'telefono', 'correo', 'nombre_completo', 'extra'],
    ['U-124', 'supervisor', 'hash', 'Jefe', '111', 'supervisor@example.test', 'Supervisor', '']
  );

  const canonicalVerify = canonical.env.context.handleVerifyPassword({
    username: 'supervisor',
    password: 'candidate'
  });
  assert.equal(canonicalVerify.status, 'success');

  const canonicalDelete = canonical.env.context.handleDeleteUser({
    requestorUsername: 'admin',
    username: 'supervisor'
  });
  assert.equal(canonicalDelete.status, 'success');
  assert.equal(canonical.users.getLastRow(), 1);

  const reordered = prepare(
    ['ID', 'privilegios', 'username', 'password', 'telefono', 'correo', 'nombre_completo', 'extra'],
    ['U-124', 'Jefe', 'supervisor', 'hash', '111', 'supervisor@example.test', 'Supervisor', '']
  );

  const reorderedVerify = reordered.env.context.handleVerifyPassword({
    username: 'supervisor',
    password: 'candidate'
  });
  assert.equal(reorderedVerify.status, 'error');

  const reorderedDelete = reordered.env.context.handleDeleteUser({
    requestorUsername: 'admin',
    username: 'supervisor'
  });
  assert.equal(reorderedDelete.status, 'error');
  assert.equal(reordered.users.getLastRow(), 2);
});
