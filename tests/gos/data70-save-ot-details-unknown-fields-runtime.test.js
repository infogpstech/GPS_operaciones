const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-70 runtime: saveOTDetails silently ignores unknown update keys and returns success', () => {
  const env = createAppsScriptEnvironment(core);
  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo', [
    'ID', 'OI_ID', 'Fotos', 'Danos', 'Observaciones'
  ]);
  ots.appendRow(['OT-70', 'OI-70', 'fotos anteriores', 'danos anteriores', 'obs anteriores']);

  const mixedRequest = {
    postData: {
      contents: JSON.stringify({
        action: 'saveOTDetails',
        payload: {
          otId: 'OT-70',
          updates: {
            Fotos: 'fotos nuevas',
            DanosTypo: 'danos nuevos'
          }
        }
      })
    }
  };
  const mixed = JSON.parse(env.context.doPost(mixedRequest).getContent());

  assert.equal(mixed.status, 'success');
  assert.equal(ots.rows[1][2], 'fotos nuevas');
  assert.equal(ots.rows[1][3], 'danos anteriores');

  const unknownOnlyRequest = {
    postData: {
      contents: JSON.stringify({
        action: 'saveOTDetails',
        payload: {
          otId: 'OT-70',
          updates: { CampoInexistente: 'valor descartado' }
        }
      })
    }
  };
  const unknownOnly = JSON.parse(env.context.doPost(unknownOnlyRequest).getContent());

  assert.equal(unknownOnly.status, 'success');
  assert.deepEqual(ots.rows[1], [
    'OT-70', 'OI-70', 'fotos nuevas', 'danos anteriores', 'obs anteriores'
  ]);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});
