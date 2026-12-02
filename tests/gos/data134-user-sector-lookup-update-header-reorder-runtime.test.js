const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(headers, row) {
  const env = createAppsScriptEnvironment(core);
  const mappings = env.gos.insertSheet('Usuarios_Sectores');
  mappings.appendRow(headers);
  mappings.appendRow(row);
  env.context.logToSheet = () => {};
  return { env, mappings };
}

test('DATA-134 runtime: user-sector lookup and update resolve columns by header order', () => {
  const canonical = prepare(
    ['Usuario', 'Sector', 'Estado'],
    ['tecnico-data134', 'Sector A', 'Activo']
  );
  const canonicalLookup = canonical.env.context.handleGetUserSector({ username: 'tecnico-data134' });
  assert.equal(canonicalLookup.status, 'success');
  assert.equal(canonicalLookup.sector, 'Sector A');

  const canonicalUpdate = canonical.env.context.handleUpdateUserSector({
    username: 'tecnico-data134',
    sector: 'Sector B'
  });
  assert.equal(canonicalUpdate.status, 'success');
  assert.equal(canonical.mappings.rows[1][1], 'Sector B');
  assert.equal(canonical.mappings.getLastRow(), 2);

  const reordered = prepare(
    ['Estado', 'Sector', 'Usuario'],
    ['Activo', 'Sector A', 'tecnico-data134']
  );
  const reorderedLookup = reordered.env.context.handleGetUserSector({ username: 'tecnico-data134' });
  assert.equal(reorderedLookup.status, 'success');
  assert.equal(reorderedLookup.sector, 'Sector A');

  const reorderedUpdate = reordered.env.context.handleUpdateUserSector({
    username: 'tecnico-data134',
    sector: 'Sector B'
  });
  assert.equal(reorderedUpdate.status, 'success');
  assert.equal(reordered.mappings.rows[1][1], 'Sector B');
  assert.equal(reordered.mappings.getLastRow(), 2);
});
