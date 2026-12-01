const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-88 runtime: lockSlot allows the same time in different sectors', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Fecha', 'Hora', 'Estado', 'Cliente', 'Vendedor', 'Sector', 'Observaciones'
  ]);
  orders.appendRow([
    'LOCK-2026-12-15-10:00AM-user-a', '2026-12-15', '10:00 AM',
    'Reservando', 'Reservando...', 'user-a', 'Sector A',
    'LOCK_TS:' + new Date().toISOString()
  ]);

  const users = env.context.findOrCreateSheet('Usuarios', ['Nombre_Usuario', 'Sector']);
  users.appendRow(['user-b', 'Sector B']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'lockSlot',
        payload: {
          date: '2026-12-15',
          slot: '10:00 AM',
          username: 'user-b'
        }
      })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.equal(orders.getLastRow(), 3);
  assert.equal(orders.rows[1][6], 'Sector A');
  assert.equal(orders.rows[2][6], 'Sector B');
  assert.equal(orders.rows[1][0], 'LOCK-2026-12-15-10:00AM-user-a');
  assert.equal(orders.rows[2][0], 'LOCK-2026-12-15-10:00AM-user-b');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
