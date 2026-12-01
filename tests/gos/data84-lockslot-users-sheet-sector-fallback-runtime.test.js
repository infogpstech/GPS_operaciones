const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-84 runtime: lockSlot creates empty Usuarios sheet and uses default sector', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Fecha', 'Hora', 'Estado', 'Cliente', 'Vendedor', 'Sector', 'Observaciones'
  ]);
  assert.equal(env.gos.getSheetByName('Usuarios'), null);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'lockSlot',
        payload: {
          date: '2026-12-15',
          slot: '10:00 AM',
          username: 'usuario-sintetico'
        }
      })
    }
  }).getContent());

  const users = env.gos.getSheetByName('Usuarios');
  assert.equal(response.status, 'success');
  assert.ok(users);
  assert.equal(users.getLastRow(), 0);
  assert.equal(users.getLastColumn(), 0);
  assert.equal(orders.getLastRow(), 2);
  assert.equal(orders.rows[1][0], 'LOCK-2026-12-15-10:00AM-usuario-sintetico');
  assert.equal(orders.rows[1][5], 'usuario-sintetico');
  assert.equal(orders.rows[1][6], 'San Pedro Sula');
  assert.match(orders.rows[1][7], /^LOCK_TS:/);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
