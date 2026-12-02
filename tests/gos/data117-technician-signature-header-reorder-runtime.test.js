const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-117 runtime: reordered Firmas_Tecnicos headers make save append instead of update', () => {
  const env = createAppsScriptEnvironment(core);
  const signatures = env.gos.insertSheet('Firmas_Tecnicos');
  signatures.appendRow(['Firma', 'Tecnico']);
  signatures.appendRow(['firma-original', 'Alex Rivera']);

  const result = env.context.handleSaveTechnicianSignature({
    tecnico: 'Alex Rivera',
    firma: 'firma-nueva'
  });

  assert.equal(result.status, 'success');
  assert.equal(signatures.getLastRow(), 3);
  assert.deepEqual(signatures.rows[1], ['firma-original', 'Alex Rivera']);
  assert.deepEqual(signatures.rows[2], ['Alex Rivera', 'firma-nueva']);
});
