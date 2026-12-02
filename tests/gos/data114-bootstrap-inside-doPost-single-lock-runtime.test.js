const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-114 runtime: getSystemConfig bootstraps missing sheets under one outer ScriptLock', () => {
  const env = createAppsScriptEnvironment(core);
  const output = env.context.doPost({
    postData: {
      contents: JSON.stringify({ action: 'getSystemConfig', payload: {} })
    }
  });
  const response = JSON.parse(output.getContent());

  assert.equal(response.status, 'success');
  assert.equal(env.gos.getSheetByName('Roles').getLastRow(), 1);
  assert.equal(env.gos.getSheetByName('Estados').getLastRow(), 12);
  assert.equal(env.gos.getSheetByName('Usuarios_Sectores').getLastRow(), 4);
  assert.equal(env.lockState.waitAttempts, 1);
  assert.deepEqual(env.lockState.waitTimeouts, [10000]);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.releaseAttempts, 1);
  assert.equal(env.lockState.released, 1);
});
