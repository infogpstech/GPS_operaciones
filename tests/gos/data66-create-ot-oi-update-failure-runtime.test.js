const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-66 runtime: createOT returns error after OT and counter persist but OI status update fails', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'VIN', 'Estado']);
  orders.appendRow(['OI-66', 'VIN-66', 'Pendiente']);
  const originalGetRange = orders.getRange.bind(orders);
  orders.getRange = (...args) => {
    const range = originalGetRange(...args);
    if (args[0] === 2 && args[1] === 3) {
      range.setValue = () => {
        throw new Error('simulated OI status update failure');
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
        payload: { oiId: 'OI-66', enteredVin: 'VIN-66' }
      })
    }
  };

  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo');
  const counter = config.rows.find((row) => row[1] === 'OT_Base_Number');

  assert.equal(response.status, 'error');
  assert.match(response.message, /simulated OI status update failure/);
  assert.equal(ots.getLastRow(), 2);
  assert.equal(ots.rows[1][0], 'OT-1001');
  assert.equal(ots.rows[1][1], 'OI-66');
  assert.equal(Number(counter[2]), 1001);
  assert.equal(orders.rows[1][2], 'Pendiente');
  assert.equal(env.gos.getSheetByName('Historial_Estados'), null);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
