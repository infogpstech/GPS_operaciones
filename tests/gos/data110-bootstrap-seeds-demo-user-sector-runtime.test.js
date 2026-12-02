const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-110 runtime: empty bootstrap seeds demonstration user-sector mappings and preserves them on rerun', () => {
  const env = createAppsScriptEnvironment(core);

  const first = env.context.initializeSystem();
  const mappings = env.gos.getSheetByName('Usuarios_Sectores');
  assert.equal(first.status, 'success');
  assert.deepEqual(mappings.rows, [
    ['Usuario', 'Sector', 'Estado'],
    ['tecnico', 'San Pedro Sula', 'Activo'],
    ['tecnico_exterior', 'Tegucigalpa', 'Activo'],
    ['supervisor', 'La Ceiba', 'Activo']
  ]);

  const before = JSON.stringify(mappings.rows);
  const second = env.context.initializeSystem();
  assert.equal(second.status, 'success');
  assert.equal(JSON.stringify(mappings.rows), before);
});
