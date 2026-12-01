const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-65 runtime: identical sequential reception requests create separate receipt records', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'Estado']);
  orders.appendRow(['OI-65', 'Pendiente']);

  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'saveVehicleReception',
        payload: {
          orderId: 'OI-65',
          tecnico: 'Técnico sintético',
          sector: 'Sector de prueba',
          clienteInfo: { nombre: 'Cliente sintético' },
          vehiculoInfo: { marca: 'Marca sintética' },
          fotos: ['foto-prueba'],
          danos: [],
          calidadCheck: { ok: true }
        }
      })
    }
  };

  const first = JSON.parse(env.context.doPost(request).getContent());
  const second = JSON.parse(env.context.doPost(request).getContent());
  const receptions = env.context.findOrCreateSheet('RecepcionVehiculos');
  const history = env.context.findOrCreateSheet('Historial_Estados');
  const audit = env.context.findOrCreateSheet('Auditoria');

  assert.equal(first.status, 'success');
  assert.equal(second.status, 'success');
  assert.notEqual(first.id, second.id);
  assert.equal(receptions.getLastRow(), 3);
  assert.equal(receptions.rows[1][1], 'OI-65');
  assert.equal(receptions.rows[2][1], 'OI-65');
  assert.equal(receptions.rows[1][0], first.id);
  assert.equal(receptions.rows[2][0], second.id);
  assert.equal(history.getLastRow(), 3);
  assert.equal(history.rows[1][4], 'Vehículo recibido');
  assert.equal(history.rows[2][3], 'Vehículo recibido');
  assert.equal(history.rows[2][4], 'Vehículo recibido');
  assert.equal(audit.getLastRow(), 2);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});
