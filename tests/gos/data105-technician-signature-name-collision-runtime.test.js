const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-105 runtime: technician signatures are keyed by display name and overwrite case-insensitive matches', () => {
  const env = createAppsScriptEnvironment(core);

  const first = env.context.handleSaveTechnicianSignature({
    tecnico: 'Alex Rivera',
    firma: 'firma-sintetica-A'
  });
  const second = env.context.handleSaveTechnicianSignature({
    tecnico: 'alex rivera',
    firma: 'firma-sintetica-B'
  });

  const signatures = env.gos.getSheetByName('Firmas_Tecnicos');
  assert.equal(first.status, 'success');
  assert.equal(second.status, 'success');
  assert.deepEqual(signatures.rows[0], ['Tecnico', 'Firma']);
  assert.equal(signatures.rows[0].includes('ID'), false);
  assert.equal(signatures.getLastRow(), 2);
  assert.equal(signatures.rows[1][0], 'Alex Rivera');
  assert.equal(signatures.rows[1][1], 'firma-sintetica-B');
  assert.equal(env.context.handleGetTechnicianSignature({ tecnico: 'ALEX RIVERA' }).firma, 'firma-sintetica-B');
});
