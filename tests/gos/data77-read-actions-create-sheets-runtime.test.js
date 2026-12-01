const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-77 runtime: signature and special-travel queries create missing sheets', () => {
  const signaturesEnv = createAppsScriptEnvironment(core);
  assert.equal(signaturesEnv.gos.getSheetByName('Firmas_Tecnicos'), null);

  const signaturesResponse = JSON.parse(signaturesEnv.context.doPost({
    postData: { contents: JSON.stringify({ action: 'getSavedSignatures' }) }
  }).getContent());

  const signatures = signaturesEnv.gos.getSheetByName('Firmas_Tecnicos');
  assert.equal(signaturesResponse.status, 'success');
  assert.deepEqual(signaturesResponse.data, []);
  assert.ok(signatures);
  assert.equal(signatures.getLastRow(), 1);
  assert.deepEqual(signatures.rows[0], ['Tecnico', 'Firma']);
  assert.equal(signaturesEnv.lockState.acquired, 1);
  assert.equal(signaturesEnv.lockState.released, 1);

  const travelEnv = createAppsScriptEnvironment(core);
  assert.equal(travelEnv.gos.getSheetByName('Tecnicos'), null);
  assert.equal(travelEnv.gos.getSheetByName('Historial_Viajes_Especiales'), null);

  const travelResponse = JSON.parse(travelEnv.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getSpecialTravelHistory',
        payload: { division: 'Sector sintético' }
      })
    }
  }).getContent());

  const technicians = travelEnv.gos.getSheetByName('Tecnicos');
  const history = travelEnv.gos.getSheetByName('Historial_Viajes_Especiales');
  assert.equal(travelResponse.status, 'success');
  assert.ok(technicians);
  assert.equal(technicians.getLastRow(), 0);
  assert.equal(technicians.getLastColumn(), 0);
  assert.ok(history);
  assert.equal(history.getLastRow(), 1);
  assert.deepEqual(history.rows[0], [
    'ID', 'Fecha', 'Técnico', 'Tipo Viaje', 'Destino', 'OrdenID'
  ]);
  assert.equal(travelEnv.lockState.acquired, 1);
  assert.equal(travelEnv.lockState.released, 1);
});
