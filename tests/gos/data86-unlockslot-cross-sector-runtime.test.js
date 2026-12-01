const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-86 runtime: unlockSlot removes same-time locks across users and sectors', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Fecha', 'Hora', 'Estado', 'Cliente', 'Vendedor', 'Sector', 'Observaciones'
  ]);
  orders.appendRow([
    'LOCK-2026-12-15-10:00AM-user-a', '2026-12-15', '10:00 AM',
    'Reservando', 'Reservando...', 'user-a', 'Sector A', 'LOCK_TS:2026-12-01T00:00:00.000Z'
  ]);
  orders.appendRow([
    'LOCK-2026-12-15-10:00AM-user-b', '2026-12-15', '10:00 AM',
    'Reservando', 'Reservando...', 'user-b', 'Sector B', 'LOCK_TS:2026-12-01T00:00:00.000Z'
  ]);
  orders.appendRow([
    'OI-86', '2026-12-15', '10:00 AM',
    'Reservando', 'Cliente real', 'vendedor-real', 'Sector C', ''
  ]);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'unlockSlot',
        payload: { date: '2026-12-15', slot: '10:00 AM' }
      })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.equal(orders.getLastRow(), 2);
  assert.equal(orders.rows[1][0], 'OI-86');
  assert.equal(orders.rows.some((row) => String(row[0]).startsWith('LOCK-')), false);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
