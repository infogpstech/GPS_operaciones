const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-90 runtime: getOrders marks overdue work and creates a notification', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Fecha', 'Hora', 'Estado', 'Tipo Trabajo', 'Observaciones', 'Técnico Asignado'
  ]);
  const past = new Date(Date.now() - 3 * 60 * 60 * 1000);
  orders.appendRow([
    'OI-90', past.toISOString().slice(0, 10), past.toISOString().slice(11, 16),
    'Instalando', 'Instalación nueva', '', 'Técnico de prueba'
  ]);

  const response = JSON.parse(env.context.doPost({
    postData: { contents: JSON.stringify({ action: 'getOrders' }) }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.equal(response.data.length, 1);
  assert.equal(response.data[0].estado, 'Trabajo retrasado');
  assert.equal(orders.rows[1][3], 'Trabajo retrasado');

  const history = env.gos.getSheetByName('Historial_Estados');
  assert.equal(history.getLastRow(), 2);
  assert.equal(history.rows[1][2], 'OI-90');
  assert.equal(history.rows[1][3], 'Instalando');
  assert.equal(history.rows[1][4], 'Trabajo retrasado');

  const notifications = env.gos.getSheetByName('Notificaciones');
  assert.ok(notifications);
  assert.equal(notifications.getLastRow(), 2);
  assert.equal(notifications.rows[1][1], 'Técnico de prueba');
  assert.equal(notifications.rows[1][2], 'Retraso');
  assert.equal(notifications.rows[1][4], 'Pendiente');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
