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
  const future = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const startDate = start.toISOString().slice(0, 10);
  const startTime = start.toISOString().slice(11, 16);
  const futureDate = future.toISOString().slice(0, 10);

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Estado', 'Tipo Trabajo', 'Observaciones', 'Fecha', 'Hora', 'Técnico Asignado']);
  orders.appendRow(['OI-129-A', 'Instalando', 'Instalación', '', futureDate, '08:00', 'Ana']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(historyHeaders);
  history.appendRow(historyRow(startDate, startTime));

  env.context.calculateEstimatedDuration = () => 30;
  return { env, orders };
}

test('DATA-129 runtime: delay detection depends on Historial_Estados column order', () => {
  const canonical = prepare(
    ['Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones'],
    (date, time) => [date, time, 'OI-129-A', 'Pendiente', 'Instalando', 'Sistema', 'inicio']
  );

  canonical.env.context.checkAndUpdateJobDelays();
  assert.equal(canonical.orders.rows[1][1], 'Trabajo retrasado');

  const reordered = prepare(
    ['Fecha', 'Hora', 'Estado Nuevo', 'OrdenID', 'Estado Anterior', 'Usuario', 'Observaciones'],
    (date, time) => [date, time, 'Instalando', 'OI-129-A', 'Pendiente', 'Sistema', 'inicio']
  );

  reordered.env.context.checkAndUpdateJobDelays();
  assert.equal(reordered.orders.rows[1][1], 'Instalando');
});
