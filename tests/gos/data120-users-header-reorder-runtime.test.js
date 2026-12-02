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
  env.context.handleGetUserSector = () => ({ sector: 'Sector A' });
  return env;
}

test('DATA-120 runtime: Users readers depend on fixed column positions', () => {
  const canonical = prepare(
    ['ID', 'username', 'password', 'privilegios', 'telefono', 'correo', 'nombre_completo'],
    ['U-120', 'supervisor', 'hash', 'Jefe', '555-0100', 'supervisor@example.test', 'Supervisor Uno']
  );

  assert.equal(canonical.context.getUserRole('supervisor'), 'Jefe');
  const canonicalList = canonical.context.handleGetUsersList({ requestorUsername: 'supervisor' });
  assert.equal(canonicalList.status, 'success');
  assert.equal(canonicalList.data.length, 1);
  assert.equal(canonicalList.data[0].id, 'U-120');
  assert.equal(canonicalList.data[0].nombre_usuario, 'supervisor');

  const reordered = prepare(
    ['ID', 'privilegios', 'username', 'nombre_completo', 'correo', 'telefono', 'password'],
    ['U-120', 'Jefe', 'supervisor', 'Supervisor Uno', 'supervisor@example.test', '555-0100', 'hash']
  );

  assert.equal(reordered.context.getUserRole('supervisor'), '');
  const reorderedList = reordered.context.handleGetUsersList({ requestorUsername: 'supervisor' });
  assert.equal(reorderedList.status, 'success');
  assert.equal(reorderedList.data.length, 0);

  const missingPrivilege = prepare(
    ['ID', 'username', 'password', 'telefono', 'correo', 'nombre_completo'],
    ['U-120', 'supervisor', 'hash', '555-0100', 'supervisor@example.test', 'Supervisor Uno']
  );
  assert.equal(missingPrivilege.context.getUserRole('supervisor'), '555-0100');
});
