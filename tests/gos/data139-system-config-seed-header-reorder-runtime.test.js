const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(headers) {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(headers);
  let initializeCalls = 0;
  env.context.initializeSystem = () => { initializeCalls++; };
  return {
    env,
    config,
    getInitializeCalls: () => initializeCalls
  };
}

test('DATA-139 runtime: system config defaults are appended by physical position', () => {
  const canonicalHeaders = ['Categoría', 'Clave', 'Valor', 'Estado'];
  const canonical = prepare(canonicalHeaders);
  const canonicalResult = canonical.env.context.handleGetSystemConfig();

  assert.equal(canonicalResult.status, 'success');
  assert.equal(canonical.getInitializeCalls(), 1);
  assert.equal(canonical.config.getLastRow(), 9);
  assert.equal(canonicalResult.data.Sistema.GoogleMapsAPIKey, 'PLACEHOLDER_KEY');
  assert.equal(canonicalResult.data.Sistema.RadioLlegada, '200');
  assert.equal(canonicalResult.data.Agenda.Color_Pendiente, '#f0ad4e');

  const reorderedHeaders = ['Valor', 'Estado', 'Clave', 'Categoría'];
  const reordered = prepare(reorderedHeaders);
  const reorderedResult = reordered.env.context.handleGetSystemConfig();

  assert.equal(reorderedResult.status, 'success');
  assert.equal(reordered.getInitializeCalls(), 1);
  assert.equal(reordered.config.getLastRow(), 9);
  assert.equal(Object.keys(reorderedResult.data).length, 0);
  assert.equal(reordered.config.rows[1][0], 'Sistema');
  assert.equal(reordered.config.rows[1][1], 'GoogleMapsAPIKey');
  assert.equal(reordered.config.rows[1][2], 'PLACEHOLDER_KEY');
  assert.equal(reordered.config.rows[1][3], 'Activo');
});
