const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-115 runtime: unknown username receives the default sector without a mapping', () => {
  const env = createAppsScriptEnvironment(core);
  const response = env.context.handleGetUserSector({
    username: 'usuario-inexistente-data115'
  });

  const mappings = env.gos.getSheetByName('Usuarios_Sectores');
  const technicians = env.gos.getSheetByName('Tecnicos');
  assert.equal(response.status, 'success');
  assert.equal(response.sector, 'San Pedro Sula');
  assert.equal(mappings.getLastRow(), 1);
  assert.equal(technicians.getLastRow(), 1);
});
