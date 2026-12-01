const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-79 runtime: portal and VIN history reads create missing base sheets', () => {
  const portalEnv = createAppsScriptEnvironment(core);
  const portalResponse = JSON.parse(portalEnv.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getClientPortalData',
        payload: { ot: 'OT-MISSING-79', token: 'synthetic-token' }
      })
    }
  }).getContent());

  const portalOrders = portalEnv.gos.getSheetByName('Ordenes');
  assert.equal(portalResponse.status, 'error');
  assert.match(portalResponse.message, /orden no encontrada/i);
  assert.ok(portalOrders);
  assert.equal(portalOrders.getLastRow(), 0);
  assert.equal(portalOrders.getLastColumn(), 0);
  assert.equal(portalEnv.gos.getSheetByName('Ordenes_Trabajo'), null);
  assert.equal(portalEnv.lockState.acquired, 1);
  assert.equal(portalEnv.lockState.released, 1);

  const historyEnv = createAppsScriptEnvironment(core);
  const historyResponse = JSON.parse(historyEnv.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getVehicleHistory',
        payload: { vin: 'VIN-MISSING-79' }
      })
    }
  }).getContent());

  const historyOrders = historyEnv.gos.getSheetByName('Ordenes');
  const receptions = historyEnv.gos.getSheetByName('RecepcionVehiculos');
  assert.equal(historyResponse.status, 'success');
  assert.deepEqual(historyResponse.history, []);
  assert.ok(historyOrders);
  assert.ok(receptions);
  assert.equal(historyOrders.getLastRow(), 0);
  assert.equal(historyOrders.getLastColumn(), 0);
  assert.equal(receptions.getLastRow(), 0);
  assert.equal(receptions.getLastColumn(), 0);
  assert.equal(historyEnv.lockState.acquired, 1);
  assert.equal(historyEnv.lockState.released, 1);
});
