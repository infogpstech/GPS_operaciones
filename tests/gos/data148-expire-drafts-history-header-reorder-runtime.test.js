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
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Estado', 'Observaciones']);
  orders.appendRow(['OI-148-A', '2026-12-01', '08:00', 'Borrador', '']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(historyHeaders);

  env.context.checkAndExpireDrafts();
  return { orders, history };
}

function valueByHeader(history, headers, rowIndex, header) {
  return history.rows[rowIndex][headers.indexOf(header)];
}

test('DATA-148: checkAndExpireDrafts writes history by physical position with reordered headers', () => {
  const canonicalHeaders = [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior',
    'Estado Nuevo', 'Usuario', 'Observaciones'
  ];
  const canonical = prepare(canonicalHeaders);

  assert.equal(canonical.orders.rows[1][3], 'Expirada');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'OrdenID'), 'OI-148-A');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Estado Anterior'), 'Borrador');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Estado Nuevo'), 'Expirada');
  assert.equal(valueByHeader(canonical.history, canonicalHeaders, 1, 'Usuario'), 'Sistema');

  const reorderedHeaders = [
    'OrdenID', 'Fecha', 'Estado Nuevo', 'Hora',
    'Estado Anterior', 'Usuario', 'Observaciones'
  ];
  const reordered = prepare(reorderedHeaders);

  assert.equal(reordered.orders.rows[1][3], 'Expirada');
  assert.match(valueByHeader(reordered.history, reorderedHeaders, 1, 'OrdenID'), /^2026-/);
  assert.match(valueByHeader(reordered.history, reorderedHeaders, 1, 'Fecha'), /^\d{2}:\d{2}$/);
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Estado Nuevo'), 'OI-148-A');
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Hora'), 'Borrador');
  assert.equal(valueByHeader(reordered.history, reorderedHeaders, 1, 'Estado Anterior'), 'Expirada');
});
