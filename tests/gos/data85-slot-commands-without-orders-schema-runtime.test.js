const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-85 runtime: slot commands report success without an Ordenes schema', () => {
  const lockEnv = createAppsScriptEnvironment(core);
  const lockResponse = JSON.parse(lockEnv.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'lockSlot',
        payload: {
          date: '2026-12-15',
          slot: '11:00 AM',
          username: 'usuario-sintetico'
        }
      })
    }
  }).getContent());

  const lockOrders = lockEnv.gos.getSheetByName('Ordenes');
  assert.equal(lockResponse.status, 'success');
  assert.ok(lockOrders);
  assert.equal(lockOrders.getLastColumn(), 0);
  assert.equal(lockOrders.getLastRow(), 1);
  assert.deepEqual(lockOrders.rows[0], []);
  assert.ok(lockEnv.gos.getSheetByName('Usuarios'));
  assert.equal(lockEnv.lockState.acquired, 1);
  assert.equal(lockEnv.lockState.released, 1);

  const unlockEnv = createAppsScriptEnvironment(core);
  const unlockResponse = JSON.parse(unlockEnv.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'unlockSlot',
        payload: { date: '2026-12-15', slot: '11:00 AM' }
      })
    }
  }).getContent());

  const unlockOrders = unlockEnv.gos.getSheetByName('Ordenes');
  assert.equal(unlockResponse.status, 'success');
  assert.ok(unlockOrders);
  assert.equal(unlockOrders.getLastRow(), 0);
  assert.equal(unlockOrders.getLastColumn(), 0);
  assert.equal(unlockEnv.lockState.acquired, 1);
  assert.equal(unlockEnv.lockState.released, 1);
});
