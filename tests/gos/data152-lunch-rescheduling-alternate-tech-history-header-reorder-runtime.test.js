const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(historyHeaders) {
  const env = createAppsScriptEnvironment(core);
  const finishTime = new Date();
  finishTime.setHours(12, 0, 0, 0);
  const today = finishTime.toISOString().split('T')[0];

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow([
    'ID', 'Fecha', 'Hora', 'Técnico Asignado',
    'Estado', 'Sector', 'Tipo Trabajo', 'Observaciones'
  ]);
  orders.appendRow(['OI-152-C', today, '10:00', 'Ana', 'Finalizada', 'Norte', 'Instalación', '']);
  orders.appendRow(['OI-152-N', today, '12:30', 'Ana', 'Pendiente', 'Norte', 'Instalación', '']);

  const technicians = env.gos.insertSheet('Tecnicos');
  technicians.appendRow(['ID', 'Nombre', 'Lat', 'Lng', 'UltimaAct', 'Sector']);
  technicians.appendRow(['T-ANA', 'Ana', '', '', '', 'Norte']);
  technicians.appendRow(['T-BETO', 'Beto', '', '', '', 'Norte']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(historyHeaders);

  env.context.calculateEstimatedDuration = () => 30;
  env.context.handleLunchAndRescheduling('OI-152-C', 'Ana', 'Norte', finishTime);

  return { orders, history };
}

function valueByHeader(history, headers, rowIndex, header) {
  return history.rows[rowIndex][headers.indexOf(header)];
}

test('DATA-152: lunch rescheduling reassignment writes history by physical position with reordered headers', () => {
  const canonicalHeaders = [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior',
    'Estado Nuevo', 'Usuario', 'Observaciones'
  ];
  const canonical = prepare(canonicalHeaders);

  assert.equal(canonical.orders.rows[2][3], 'Beto');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'OrdenID'), 'OI-152-N');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Estado Anterior'), 'Pendiente');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Estado Nuevo'), 'Pendiente');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Usuario'), 'Sistema');

  const reorderedHeaders = [
    'OrdenID', 'Fecha', 'Estado Nuevo', 'Hora',
    'Estado Anterior', 'Usuario', 'Observaciones'
  ];
  const reordered = prepare(reorderedHeaders);

  assert.equal(reordered.orders.rows[2][3], 'Beto');
  assert.match(valueByHeader(reordered.history, reorderedHeaders, 1, 'OrdenID'), /^2026-/);
  assert.match(valueByHeader(reordered.history, reorderedHeaders, 1, 'Fecha'), /^\d{2}:\d{2}$/);
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Estado Nuevo'), 'OI-152-N');
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Hora'), 'Pendiente');
});
