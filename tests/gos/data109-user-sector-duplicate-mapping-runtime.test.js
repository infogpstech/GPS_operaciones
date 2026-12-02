const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-109 runtime: duplicate user-sector mappings update and resolve only the first matching row', () => {
  const env = createAppsScriptEnvironment(core);
  const initialized = env.context.initializeSystem();
  assert.equal(initialized.status, 'success');

  const mappings = env.gos.getSheetByName('Usuarios_Sectores');
  mappings.appendRow(['usuario-duplicado-data109', 'Sector A', 'Activo']);
  mappings.appendRow(['USUARIO-DUPLICADO-DATA109', 'Sector B', 'Activo']);

  const update = env.context.handleUpdateUserSector({
    username: 'usuario-duplicado-data109',
    sector: 'Sector C'
  });
  const lookup = env.context.handleGetUserSector({
    username: 'USUARIO-DUPLICADO-DATA109'
  });

  assert.equal(update.status, 'success');
  assert.equal(lookup.status, 'success');
  assert.equal(lookup.sector, 'Sector C');
  assert.equal(mappings.getLastRow(), 6);
  assert.equal(mappings.rows[4][1], 'Sector C');
  assert.equal(mappings.rows[5][1], 'Sector B');
  assert.equal(mappings.rows[0].includes('ID'), false);
});
