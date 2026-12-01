const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-63 runtime: reception API succeeds although OT detail update fails after OI and reception persist', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'Estado']);
  orders.appendRow(['OI-63', 'Pendiente']);

  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo', [
    'ID', 'OI_ID', 'Fotos', 'Danos', 'CalidadCheck', 'Estado'
  ]);
  ots.appendRow(['OT-63', 'OI-63', 'fotos anteriores', 'danos anteriores', 'check anterior', 'Pendiente']);
  const originalGetRange = ots.getRange.bind(ots);
  ots.getRange = (...args) => {
    const range = originalGetRange(...args);
    range.setValue = () => {
      throw new Error('simulated OT detail update failure');
    };
    return range;
  };

  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'saveVehicleReception',
        payload: {
          orderId: 'OI-63',
          otId: 'OT-63',
          tecnico: 'Técnico sintético',
          sector: 'Sector de prueba',
          clienteInfo: { nombre: 'Cliente sintético' },
          vehiculoInfo: { marca: 'Marca sintética' },
          fotos: ['foto-nueva'],
          danos: [],
          calidadCheck: { ok: true }
        }
      })
    }
  };

  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  const receptions = env.context.findOrCreateSheet('RecepcionVehiculos');
  const history = env.context.findOrCreateSheet('Historial_Estados');
  const audit = env.context.findOrCreateSheet('Auditoria');

  assert.equal(response.status, 'success');
  assert.equal(response.message, 'Recepción registrada exitosamente');
  assert.equal(receptions.getLastRow(), 2);
  assert.equal(receptions.rows[1][1], 'OI-63');
  assert.equal(response.id, receptions.rows[1][0]);
  assert.equal(orders.rows[1][1], 'Vehículo recibido');
  assert.deepEqual(ots.rows[1], [
    'OT-63', 'OI-63', 'fotos anteriores', 'danos anteriores', 'check anterior', 'Pendiente'
  ]);
  assert.equal(history.getLastRow(), 2);
  assert.equal(audit.getLastRow(), 1);
  assert.ok(env.logs.some((entry) =>
    entry[0] === 'error' &&
    String(entry[1]).includes('Error actualizando Ordenes_Trabajo desde recepcion:') &&
    String(entry[2]).includes('simulated OT detail update failure')
  ));
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
