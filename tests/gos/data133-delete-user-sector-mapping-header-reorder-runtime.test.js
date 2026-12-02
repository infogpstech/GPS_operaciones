const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(mappingHeaders, mappingRow) {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'username', 'password', 'privilegios', 'telefono', 'correo', 'nombre_completo', 'extra']);
  users.appendRow(['U-133', 'supervisor-data133', 'hash', 'Jefe', '', '', 'Supervisor', '']);

  const mappings = env.gos.insertSheet('Usuarios_Sectores');
  mappings.appendRow(mappingHeaders);
  mappings.appendRow(mappingRow);

  env.context.getUserRole = () => 'Desarrollador';
  env.context.handleGetUserSector = () => ({ sector: 'Sector A' });
  env.context.logToSheet = () => {};
  return { env, users, mappings };
}

test('DATA-133 runtime: deleteUser deactivates Usuario-Sector by physical A/C positions', () => {
  const canonical = prepare(
    ['Usuario', 'Sector', 'Estado'],
    ['supervisor-data133', 'Sector A', 'Activo']
  );
  const canonicalResult = canonical.env.context.handleDeleteUser({
    requestorUsername: 'admin-data133',
    username: 'supervisor-data133'
  });

  assert.equal(canonicalResult.status, 'success');
  assert.equal(canonical.users.getLastRow(), 1);
  assert.equal(canonical.mappings.rows[1][2], 'Inactivo');

  const reordered = prepare(
    ['Sector', 'Usuario', 'Estado'],
    ['Sector A', 'supervisor-data133', 'Activo']
  );
  const reorderedResult = reordered.env.context.handleDeleteUser({
    requestorUsername: 'admin-data133',
    username: 'supervisor-data133'
  });

  assert.equal(reorderedResult.status, 'success');
  assert.equal(reordered.users.getLastRow(), 1);
  assert.equal(reordered.mappings.rows[1][2], 'Activo');
});
