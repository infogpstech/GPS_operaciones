const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-62 runtime: reception API succeeds when order history append fails after status update', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'Estado']);
  orders.appendRow(['OI-62', 'Pendiente']);

  const history = env.context.findOrCreateSheet('Historial_Estados');
  history.appendRow = () => {
    throw new Error('simulated order history append failure');
  };

  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'saveVehicleReception',
        payload: {
          orderId: 'OI-62',
          tecnico: 'Técnico sintético',
          sector: 'Sector de prueba',
          clienteInfo: { nombre: 'Cliente sintético' },
          vehiculoInfo: { marca: 'Marca sintética' },
          fotos: [],
          danos: [],
          calidadCheck: {}
        }
      })
    }
  };

  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  const receptions = env.context.findOrCreateSheet('RecepcionVehiculos');
  const audit = env.context.findOrCreateSheet('Auditoria');

  assert.equal(response.status, 'success');
  assert.equal(response.message, 'Recepción registrada exitosamente');
  assert.equal(receptions.getLastRow(), 2);
  assert.equal(receptions.rows[1][1], 'OI-62');
  assert.equal(response.id, receptions.rows[1][0]);
  assert.equal(orders.rows[1][1], 'Vehículo recibido');
  assert.equal(history.getLastRow(), 0);
  assert.equal(audit.getLastRow(), 1);
  assert.ok(env.logs.some((entry) =>
    entry[0] === 'error' &&
    String(entry[1]).includes('Error logging state transition:') &&
    String(entry[2]).includes('simulated order history append failure')
  ));
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
