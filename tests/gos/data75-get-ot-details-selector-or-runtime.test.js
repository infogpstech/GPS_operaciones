const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-75 runtime: getOTDetails accepts contradictory selectors and returns first OI match', () => {
  const env = createAppsScriptEnvironment(core);
  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo', [
    'ID', 'OI_ID', 'Estado'
  ]);
  ots.appendRow(['OT-75-A', 'OI-75-A', 'Recepción']);
  ots.appendRow(['OT-75-B', 'OI-75-B', 'Instalación']);
  ots.appendRow(['OT-75-C', 'OI-75-AMBIG', 'Recepción']);
  ots.appendRow(['OT-75-D', 'OI-75-AMBIG', 'Pruebas']);

  const invoke = (payload) => JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({ action: 'getOTDetails', payload })
    }
  }).getContent());

  const contradictory = invoke({ otId: 'OT-75-A', oiId: 'OI-75-B' });
  const ambiguousOi = invoke({ oiId: 'OI-75-AMBIG' });

  assert.equal(contradictory.status, 'success');
  assert.equal(contradictory.data.ID, 'OT-75-A');
  assert.equal(contradictory.data.OI_ID, 'OI-75-A');
  assert.equal(ambiguousOi.status, 'success');
  assert.equal(ambiguousOi.data.ID, 'OT-75-C');
  assert.equal(ambiguousOi.data.OI_ID, 'OI-75-AMBIG');
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});
