const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-76 runtime: getOTDetails creates an empty sheet when the queried resource is missing', () => {
  const env = createAppsScriptEnvironment(core);
  assert.equal(env.gos.getSheetByName('Ordenes_Trabajo'), null);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getOTDetails',
        payload: { otId: 'OT-MISSING-76' }
      })
    }
  }).getContent());

  const created = env.gos.getSheetByName('Ordenes_Trabajo');
  assert.equal(response.status, 'error');
  assert.match(response.message, /no encontrada/i);
  assert.ok(created);
  assert.equal(created.getLastRow(), 0);
  assert.equal(created.getLastColumn(), 0);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
