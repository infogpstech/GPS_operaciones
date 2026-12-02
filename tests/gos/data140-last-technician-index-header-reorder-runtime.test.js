const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(configHeaders) {
  const env = createAppsScriptEnvironment(core);

  const technicians = env.gos.insertSheet('Tecnicos');
  technicians.appendRow(['ID', 'Nombre', 'Lat', 'Lng', 'UltimaAct', 'Sector']);
  technicians.appendRow(['T-ANA', 'Ana', '', '', '', 'Norte']);
  technicians.appendRow(['T-BETO', 'Beto', '', '', '', 'Norte']);

  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(configHeaders);

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Técnico Asignado', 'Estado', 'Dirección', 'Sector']);
  orders.appendRow(['OI-140-1', '2026-12-02', '08:00', '', 'Pendiente', 'Tegucigalpa', 'Norte']);

  return { env, config, orders };
}

function configValue(config, headers, header) {
  return config.rows[1][headers.indexOf(header)];
}

test('DATA-140 runtime: handleAutoAssignTechnical seeds LastTechnicianIndex by physical position', () => {
  const canonicalHeaders = ['Categoría', 'Clave', 'Valor', 'Estado'];
  const canonical = prepare(canonicalHeaders);
  const canonicalResult = canonical.env.context.handleAutoAssignTechnical({
    orderId: 'OI-140-1',
    force: true
  });

  assert.equal(canonicalResult.status, 'success');
  assert.equal(canonicalResult.tecnico, 'Beto');
  assert.equal(canonical.orders.rows[1][3], 'Beto');
  assert.equal(configValue(canonical.config, canonicalHeaders, 'Clave'), 'LastTechnicianIndex');
  assert.equal(configValue(canonical.config, canonicalHeaders, 'Valor'), 1);

  const reorderedHeaders = ['Valor', 'Estado', 'Clave', 'Categoría'];
  const reordered = prepare(reorderedHeaders);
  const reorderedResult = reordered.env.context.handleAutoAssignTechnical({
    orderId: 'OI-140-1',
    force: true
  });

  assert.equal(reorderedResult.status, 'success');
  assert.equal(reorderedResult.tecnico, 'Beto');
  assert.equal(reordered.orders.rows[1][3], 'Beto');
  assert.equal(configValue(reordered.config, reorderedHeaders, 'Clave'), 0);
  assert.equal(configValue(reordered.config, reorderedHeaders, 'Valor'), 1);
  assert.equal(configValue(reordered.config, reorderedHeaders, 'Estado'), 'LastTechnicianIndex');
});
