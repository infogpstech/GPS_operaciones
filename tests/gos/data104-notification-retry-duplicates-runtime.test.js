const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-104 runtime: repeated notification request appends duplicate rows without event identity', () => {
  const env = createAppsScriptEnvironment(core);
  const payload = {
    recipient: 'tecnico-sintetico',
    type: 'Nueva orden',
    message: 'Orden sintética DATA-104'
  };

  const first = env.context.handleSendNotification(payload);
  const second = env.context.handleSendNotification(payload);
  const notifications = env.gos.getSheetByName('Notificaciones');

  assert.equal(first.status, 'success');
  assert.equal(second.status, 'success');
  assert.ok(notifications);
  assert.deepEqual(notifications.rows[0], [
    'Fecha', 'Destinatario', 'Tipo', 'Mensaje', 'Estado'
  ]);
  assert.equal(notifications.rows[0].includes('ID'), false);
  assert.equal(notifications.getLastRow(), 3);
  assert.deepEqual(notifications.rows[1].slice(1), [
    payload.recipient, payload.type, payload.message, 'Pendiente'
  ]);
  assert.deepEqual(notifications.rows[2].slice(1), [
    payload.recipient, payload.type, payload.message, 'Pendiente'
  ]);
});
