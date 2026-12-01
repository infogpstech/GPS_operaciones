const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-69 runtime: saveOTDetails keeps first field write when second field update fails', () => {
  const env = createAppsScriptEnvironment(core);
  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo', [
    'ID', 'OI_ID', 'Fotos', 'Danos', 'Observaciones'
  ]);
  ots.appendRow(['OT-69', 'OI-69', 'fotos anteriores', 'danos anteriores', 'obs anteriores']);

  const originalGetRange = ots.getRange.bind(ots);
  ots.getRange = (...args) => {
    const range = originalGetRange(...args);
    if (args[0] === 2 && args[1] === 4) {
      range.setValue = () => {
        throw new Error('simulated second OT details write failure');
      };
    }
    return range;
  };

  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'saveOTDetails',
        payload: {
          otId: 'OT-69',
          updates: {
            Fotos: 'fotos nuevas',
            Danos: 'danos nuevos',
            Observaciones: 'observaciones nuevas'
          }
        }
      })
    }
  };

  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());

  assert.equal(response.status, 'error');
  assert.match(response.message, /simulated second OT details write failure/);
  assert.deepEqual(ots.rows[1], [
    'OT-69', 'OI-69', 'fotos nuevas', 'danos anteriores', 'obs anteriores'
  ]);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
