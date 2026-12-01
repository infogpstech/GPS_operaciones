const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-74 runtime: saveOTDetails changes OT state without OI synchronization or transition history', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'Estado']);
  orders.appendRow(['OI-74', 'Pendiente']);
  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo', ['ID', 'OI_ID', 'Estado']);
  ots.appendRow(['OT-74', 'OI-74', 'Recepción']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveOTDetails',
        payload: {
          otId: 'OT-74',
          updates: { Estado: 'Finalizada' }
        }
      })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.equal(ots.rows[1][2], 'Finalizada');
  assert.equal(orders.rows[1][1], 'Pendiente');
  assert.equal(env.gos.getSheetByName('Historial_Estados'), null);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
