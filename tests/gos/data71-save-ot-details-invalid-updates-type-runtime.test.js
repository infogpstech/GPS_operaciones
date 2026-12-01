const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-71 runtime: saveOTDetails accepts array/string updates but errors on null', () => {
  const env = createAppsScriptEnvironment(core);
  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo', [
    'ID', 'OI_ID', 'Fotos', 'Danos'
  ]);
  ots.appendRow(['OT-71', 'OI-71', 'fotos anteriores', 'danos anteriores']);

  const invoke = (updates) => JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveOTDetails',
        payload: { otId: 'OT-71', updates }
      })
    }
  }).getContent());

  const arrayResponse = invoke([]);
  const stringResponse = invoke('Fotos');
  const nullResponse = invoke(null);

  assert.equal(arrayResponse.status, 'success');
  assert.equal(stringResponse.status, 'success');
  assert.equal(nullResponse.status, 'error');
  assert.match(nullResponse.message, /null|object/i);
  assert.deepEqual(ots.rows[1], [
    'OT-71', 'OI-71', 'fotos anteriores', 'danos anteriores'
  ]);
  assert.equal(env.lockState.acquired, 3);
  assert.equal(env.lockState.released, 3);
});
