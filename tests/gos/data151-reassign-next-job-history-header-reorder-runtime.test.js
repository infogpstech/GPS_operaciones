const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(historyHeaders) {
  const env = createAppsScriptEnvironment(core);
  const today = new Date().toISOString().split('T')[0];

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Técnico Asignado', 'Estado', 'Sector']);
  orders.appendRow(['OI-151-C', today, '08:00', 'Ana', 'Finalizada', 'Norte']);
  orders.appendRow(['OI-151-N', today, '10:00', 'Ana', 'Asignada', 'Norte']);

  const technicians = env.gos.insertSheet('Tecnicos');
  technicians.appendRow(['ID', 'Nombre', 'Lat', 'Lng', 'UltimaAct', 'Sector']);
  technicians.appendRow(['T-ANA', 'Ana', '', '', '', 'Norte']);
  technicians.appendRow(['T-BETO', 'Beto', '', '', '', 'Norte']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(historyHeaders);

  const result = env.context.handleReassignNextJob({
    currentOrderId: 'OI-151-C',
    force: true
  });
  return { result, orders, history };
}

function valueByHeader(history, headers, rowIndex, header) {
  return history.rows[rowIndex][headers.indexOf(header)];
}

test('DATA-151: reassignNextJob writes history by physical position with reordered headers', () => {
  const canonicalHeaders = [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior',
    'Estado Nuevo', 'Usuario', 'Observaciones'
  ];
  const canonical = prepare(canonicalHeaders);

  assert.equal(canonical.result.status, 'success');
  assert.equal(canonical.result.nextOrderId, 'OI-151-N');
  assert.equal(canonical.result.tecnico, 'Beto');
  assert.equal(canonical.orders.rows[2][3], 'Beto');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'OrdenID'), 'OI-151-N');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Estado Anterior'), 'Asignada');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Estado Nuevo'), 'Asignada');

  const reorderedHeaders = [
    'OrdenID', 'Fecha', 'Estado Nuevo', 'Hora',
    'Estado Anterior', 'Usuario', 'Observaciones'
  ];
  const reordered = prepare(reorderedHeaders);

  assert.equal(reordered.result.status, 'success');
  assert.equal(reordered.result.nextOrderId, 'OI-151-N');
  assert.equal(reordered.result.tecnico, 'Beto');
  assert.equal(reordered.orders.rows[2][3], 'Beto');
  assert.match(valueByHeader(reordered.history, reorderedHeaders, 1, 'OrdenID'), /^2026-/);
  assert.match(valueByHeader(reordered.history, reorderedHeaders, 1, 'Fecha'), /^\d{2}:\d{2}$/);
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Estado Nuevo'), 'OI-151-N');
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Hora'), 'Asignada');
});
