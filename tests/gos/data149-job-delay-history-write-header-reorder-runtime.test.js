const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(historyHeaders, historyRow) {
  const env = createAppsScriptEnvironment(core);
  const now = new Date();
  const start = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  const startDate = start.toISOString().slice(0, 10);
  const startTime = start.toISOString().slice(11, 16);

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Estado', 'Tipo Trabajo', 'Observaciones', 'Fecha', 'Hora', 'Técnico Asignado']);
  orders.appendRow(['OI-149-A', 'Instalando', 'Instalación', '', startDate, startTime, 'Ana']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(historyHeaders);
  history.appendRow(historyRow(startDate, startTime));

  env.context.calculateEstimatedDuration = () => 30;
  env.context.checkAndUpdateJobDelays();

  return { orders, history };
}

function valueByHeader(history, headers, rowIndex, header) {
  return history.rows[rowIndex][headers.indexOf(header)];
}

test('DATA-149: checkAndUpdateJobDelays appends event by physical position with reordered history headers', () => {
  const canonicalHeaders = [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior',
    'Estado Nuevo', 'Usuario', 'Observaciones'
  ];
  const canonical = prepare(
    canonicalHeaders,
    (date, time) => [date, time, 'OI-149-A', 'Pendiente', 'Instalando', 'Sistema', 'inicio']
  );

  assert.equal(canonical.orders.rows[1][1], 'Trabajo retrasado');
  assert.equal(canonical.history.getLastRow(), 3);
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 2, 'OrdenID'), 'OI-149-A');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 2, 'Estado Anterior'), 'Instalando');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 2, 'Estado Nuevo'), 'Trabajo retrasado');

  const reorderedHeaders = [
    'Fecha', 'Hora', 'Estado Nuevo', 'OrdenID',
    'Estado Anterior', 'Usuario', 'Observaciones'
  ];
  const reordered = prepare(
    reorderedHeaders,
    (date, time) => [date, time, 'Instalando', 'OI-149-A', 'Pendiente', 'Sistema', 'inicio']
  );

  assert.equal(reordered.orders.rows[1][1], 'Trabajo retrasado');
  assert.equal(reordered.history.getLastRow(), 3);
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 2, 'Estado Nuevo'), 'OI-149-A');
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 2, 'OrdenID'), 'Instalando');
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 2, 'Estado Anterior'), 'Trabajo retrasado');
});
