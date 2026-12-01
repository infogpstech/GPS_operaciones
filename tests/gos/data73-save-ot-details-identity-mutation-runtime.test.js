const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-73 runtime: saveOTDetails accepts updates to OT primary and OI reference identifiers', () => {
  const env = createAppsScriptEnvironment(core);
  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo', [
    'ID', 'OI_ID', 'Fotos', 'Danos'
  ]);
  ots.appendRow(['OT-73', 'OI-73', 'fotos existentes', 'danos existentes']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveOTDetails',
        payload: {
          otId: 'OT-73',
          updates: {
            ID: 'OT-73-CHANGED',
            OI_ID: 'OI-OTHER'
          }
        }
      })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.deepEqual(ots.rows[1], [
    'OT-73-CHANGED', 'OI-OTHER', 'fotos existentes', 'danos existentes'
  ]);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
