const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-72 runtime: failed signature save followed by successful reception leaves OT signatures empty', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'Estado']);
  orders.appendRow(['OI-72', 'Pendiente']);

  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo', [
    'ID', 'OI_ID', 'Firma_Tecnico', 'Firma_Cliente_Recepcion',
    'FechaHora_Recepcion', 'Fotos', 'Danos', 'CalidadCheck', 'Estado'
  ]);
  ots.appendRow(['OT-72', 'OI-72', '', '', '', 'fotos anteriores', 'danos anteriores', 'check anterior', 'Pendiente']);

  const originalGetRange = ots.getRange.bind(ots);
  ots.getRange = (...args) => {
    const range = originalGetRange(...args);
    if (args[0] === 2 && args[1] === 3) {
      range.setValue = () => {
        throw new Error('simulated technician signature save failure');
      };
    }
    return range;
  };

  const signatureResponse = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveOTDetails',
        payload: {
          otId: 'OT-72',
          updates: {
            Firma_Tecnico: 'firma-tecnico-sintetica',
            Firma_Cliente_Recepcion: 'firma-cliente-sintetica',
            FechaHora_Recepcion: '2026-12-01T00:00:00.000Z'
          }
        }
      })
    }
  }).getContent());

  ots.getRange = originalGetRange;

  const receptionResponse = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveVehicleReception',
        payload: {
          orderId: 'OI-72',
          otId: 'OT-72',
          tecnico: 'Técnico sintético',
          sector: 'Sector de prueba',
          clienteInfo: { nombre: 'Cliente sintético' },
          vehiculoInfo: { marca: 'Marca sintética' },
          fotos: ['foto-recepcion'],
          danos: [],
          calidadCheck: { ok: true }
        }
      })
    }
  }).getContent());

  const receptions = env.context.findOrCreateSheet('RecepcionVehiculos');
  const history = env.context.findOrCreateSheet('Historial_Estados');
  const audit = env.context.findOrCreateSheet('Auditoria');

  assert.equal(signatureResponse.status, 'error');
  assert.match(signatureResponse.message, /simulated technician signature save failure/);
  assert.equal(receptionResponse.status, 'success');
  assert.equal(ots.rows[1][2], '');
  assert.equal(ots.rows[1][3], '');
  assert.equal(ots.rows[1][4], '');
  assert.equal(ots.rows[1][5], '["foto-recepcion"]');
  assert.equal(ots.rows[1][8], 'Vehículo recibido');
  assert.equal(receptions.getLastRow(), 2);
  assert.equal(receptions.rows[1][1], 'OI-72');
  assert.equal(orders.rows[1][1], 'Vehículo recibido');
  assert.equal(history.getLastRow(), 2);
  assert.equal(audit.getLastRow(), 1);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});
