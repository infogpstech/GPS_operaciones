const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(historyHeaders) {
  const env = createAppsScriptEnvironment(core);

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Estado', 'Observaciones']);
  orders.appendRow(['OI-147-A', 'Pendiente', '']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(historyHeaders);

  const result = env.context.handleUpdateOrderStatus({
    orderId: 'OI-147-A',
    status: 'En camino',
    usuario: 'Técnico sintético',
    observaciones: 'Inicio de traslado'
  });

  return { result, orders, history };
}

function valueByHeader(history, headers, rowIndex, header) {
  return history.rows[rowIndex][headers.indexOf(header)];
}

test('DATA-147: updateOrderStatus appends history by physical position with reordered headers', () => {
  const canonicalHeaders = [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior',
    'Estado Nuevo', 'Usuario', 'Observaciones'
  ];
  const canonical = prepare(canonicalHeaders);

  assert.equal(canonical.result.status, 'success');
  assert.equal(canonical.orders.rows[1][1], 'En camino');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'OrdenID'), 'OI-147-A');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Estado Anterior'), 'Pendiente');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Estado Nuevo'), 'En camino');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Usuario'), 'Técnico sintético');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Observaciones'), 'Inicio de traslado');

  const reorderedHeaders = [
    'OrdenID', 'Fecha', 'Estado Nuevo', 'Hora',
    'Estado Anterior', 'Usuario', 'Observaciones'
  ];
  const reordered = prepare(reorderedHeaders);

  assert.equal(reordered.result.status, 'success');
  assert.equal(reordered.orders.rows[1][1], 'En camino');
  assert.match(valueByHeader(reordered.history, reorderedHeaders, 1, 'OrdenID'), /^2026-/);
  assert.match(valueByHeader(reordered.history, reorderedHeaders, 1, 'Fecha'), /^\d{2}:\d{2}$/);
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Estado Nuevo'), 'OI-147-A');
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Hora'), 'Pendiente');
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Estado Anterior'), 'En camino');
});
