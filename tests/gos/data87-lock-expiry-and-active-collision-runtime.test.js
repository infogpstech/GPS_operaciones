const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');
const headers = [
  'ID', 'Fecha', 'Hora', 'Estado', 'Cliente', 'Vendedor', 'Sector', 'Observaciones'
];

function lockRequest(env, username) {
  return JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'lockSlot',
        payload: {
          date: '2026-12-15',
          slot: '10:00 AM',
          username
        }
      })
    }
  }).getContent());
}

test('DATA-87 runtime: expired locks are removed and current same-sector locks block duplicates', () => {
  const expiredEnv = createAppsScriptEnvironment(core);
  const expiredOrders = expiredEnv.context.findOrCreateSheet('Ordenes', headers);
  const expiredAt = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  expiredOrders.appendRow([
    'LOCK-2026-12-15-10:00AM-old-user', '2026-12-15', '10:00 AM',
    'Reservando', 'Reservando...', 'old-user', 'San Pedro Sula', 'LOCK_TS:' + expiredAt
  ]);

  const afterExpiry = lockRequest(expiredEnv, 'new-user');
  assert.equal(afterExpiry.status, 'success');
  assert.equal(expiredOrders.getLastRow(), 2);
  assert.equal(expiredOrders.rows[1][0], 'LOCK-2026-12-15-10:00AM-new-user');
  assert.equal(expiredOrders.rows.some((row) => row[0] === 'LOCK-2026-12-15-10:00AM-old-user'), false);
  assert.equal(expiredEnv.gos.getSheetByName('Historial_Estados').getLastRow(), 1);
  assert.equal(expiredEnv.lockState.acquired, 1);
  assert.equal(expiredEnv.lockState.released, 1);

  const currentEnv = createAppsScriptEnvironment(core);
  const currentOrders = currentEnv.context.findOrCreateSheet('Ordenes', headers);
  currentOrders.appendRow([
    'LOCK-2026-12-15-10:00AM-current-user', '2026-12-15', '10:00 AM',
    'Reservando', 'Reservando...', 'current-user', 'San Pedro Sula',
    'LOCK_TS:' + new Date().toISOString()
  ]);

  const blocked = lockRequest(currentEnv, 'second-user');
  assert.equal(blocked.status, 'error');
  assert.match(blocked.message, /ya está reservado o bloqueado/i);
  assert.equal(currentOrders.getLastRow(), 2);
  assert.equal(currentOrders.rows[1][0], 'LOCK-2026-12-15-10:00AM-current-user');
  assert.equal(currentEnv.lockState.acquired, 1);
  assert.equal(currentEnv.lockState.released, 1);
});
