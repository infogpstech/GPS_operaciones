const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-78 runtime: remaining read actions create missing sheets with different schemas', () => {
  const invoke = (action, payload) => {
    const env = createAppsScriptEnvironment(core);
    const response = JSON.parse(env.context.doPost({
      postData: {
        contents: JSON.stringify({ action, ...(payload === undefined ? {} : { payload }) })
      }
    }).getContent());
    return { env, response };
  };

  const techniciansResult = invoke('getTechnicians');
  const technicians = techniciansResult.env.gos.getSheetByName('Tecnicos');
  assert.equal(techniciansResult.response.status, 'success');
  assert.deepEqual(techniciansResult.response.data, []);
  assert.ok(technicians);
  assert.equal(technicians.getLastRow(), 0);
  assert.equal(technicians.getLastColumn(), 0);
  assert.equal(techniciansResult.env.lockState.released, 1);

  const locationsResult = invoke('getSavedLocations');
  const locations = locationsResult.env.gos.getSheetByName('UbicacionesGuardadas');
  assert.equal(locationsResult.response.status, 'success');
  assert.deepEqual(locationsResult.response.data, []);
  assert.ok(locations);
  assert.equal(locations.getLastRow(), 0);
  assert.equal(locations.getLastColumn(), 0);
  assert.equal(locationsResult.env.lockState.released, 1);

  const unavailabilityResult = invoke('getUnavailability');
  const unavailability = unavailabilityResult.env.gos.getSheetByName('Indisponibilidad');
  assert.equal(unavailabilityResult.response.status, 'success');
  assert.deepEqual(unavailabilityResult.response.data, []);
  assert.ok(unavailability);
  assert.equal(unavailability.getLastRow(), 1);
  assert.deepEqual(unavailability.rows[0], [
    'ID', 'Técnico', 'Fecha Inicio', 'Fecha Fin', 'Es Parcial',
    'Hora Retorno', 'División', 'Estado'
  ]);
  assert.equal(unavailabilityResult.env.lockState.released, 1);

  const signatureResult = invoke('getTechnicianSignature', { tecnico: 'Técnico sintético' });
  const signatures = signatureResult.env.gos.getSheetByName('Firmas_Tecnicos');
  assert.equal(signatureResult.response.status, 'success');
  assert.equal(signatureResult.response.firma, null);
  assert.ok(signatures);
  assert.equal(signatures.getLastRow(), 1);
  assert.deepEqual(signatures.rows[0], ['Tecnico', 'Firma']);
  assert.equal(signatureResult.env.lockState.released, 1);

  for (const result of [
    techniciansResult, locationsResult, unavailabilityResult, signatureResult
  ]) {
    assert.equal(result.env.lockState.acquired, 1);
    assert.equal(result.env.lockState.released, 1);
  }
});
