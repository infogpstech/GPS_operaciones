const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-67 runtime: retry returns existing OT success without repairing OI or preserving counter', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'VIN', 'Estado']);
  orders.appendRow(['OI-67', 'VIN-67', 'Pendiente']);
  const originalGetRange = orders.getRange.bind(orders);
  let injectedFailures = 0;
  orders.getRange = (...args) => {
    const range = originalGetRange(...args);
    if (args[0] === 2 && args[1] === 3) {
      const originalSetValue = range.setValue.bind(range);
      range.setValue = (value) => {
        if (injectedFailures === 0) {
          injectedFailures++;
          throw new Error('simulated first OI status update failure');
        }
        return originalSetValue(value);
      };
    }
    return range;
  };

  const config = env.context.findOrCreateSheet('Configuracion', ['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'OT_Auto_Numeration', 'active', 'Activo']);
  config.appendRow(['Sistema', 'OT_Generation_Method', 'automatic', 'Activo']);
  config.appendRow(['Sistema', 'OT_Base_Number', 1000, 'Activo']);

  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'createOT',
        payload: { oiId: 'OI-67', enteredVin: 'VIN-67' }
      })
    }
  };

  const first = JSON.parse(env.context.doPost(request).getContent());
  const second = JSON.parse(env.context.doPost(request).getContent());
  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo');
  const counter = config.rows.find((row) => row[1] === 'OT_Base_Number');

  assert.equal(first.status, 'error');
  assert.match(first.message, /simulated first OI status update failure/);
  assert.equal(second.status, 'success');
  assert.equal(second.otId, 'OT-1001');
  assert.equal(second.message, 'Orden de Trabajo existente recuperada.');
  assert.equal(ots.getLastRow(), 2);
  assert.equal(ots.rows[1][0], 'OT-1001');
  assert.equal(ots.rows[1][1], 'OI-67');
  assert.equal(Number(counter[2]), 1002);
  assert.equal(orders.rows[1][2], 'Pendiente');
  assert.equal(injectedFailures, 1);
  assert.equal(env.gos.getSheetByName('Historial_Estados'), null);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});
