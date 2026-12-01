const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-68 runtime: OT append failure returns error after consuming automatic counter', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'VIN', 'Estado']);
  orders.appendRow(['OI-68', 'VIN-68', 'Pendiente']);

  const ots = env.context.findOrCreateSheet('Ordenes_Trabajo', [
    'ID', 'OI_ID', 'Estado', 'Firma_Tecnico', 'Firma_Cliente_Recepcion',
    'Firma_Cliente_Entrega', 'FechaHora_Recepcion', 'FechaHora_Inicio',
    'FechaHora_Pruebas', 'FechaHora_Fin', 'FechaHora_Abandono',
    'FechaHora_Entrega', 'IMEI', 'SIM', 'Info_Interna', 'Datos_Prog',
    'Funcionalidades', 'Segundo_GPS', 'Segundo_GPS_Info',
    'Tipo_Apagado_Remoto', 'Otras_Funcionalidades', 'Fotos', 'Danos',
    'CalidadCheck', 'Observaciones'
  ]);
  ots.appendRow = () => {
    throw new Error('simulated OT append failure');
  };

  const config = env.context.findOrCreateSheet('Configuracion', ['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'OT_Auto_Numeration', 'active', 'Activo']);
  config.appendRow(['Sistema', 'OT_Generation_Method', 'automatic', 'Activo']);
  config.appendRow(['Sistema', 'OT_Base_Number', 1000, 'Activo']);

  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'createOT',
        payload: { oiId: 'OI-68', enteredVin: 'VIN-68' }
      })
    }
  };

  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  const counter = config.rows.find((row) => row[1] === 'OT_Base_Number');

  assert.equal(response.status, 'error');
  assert.match(response.message, /simulated OT append failure/);
  assert.equal(ots.getLastRow(), 1);
  assert.equal(Number(counter[2]), 1001);
  assert.equal(orders.rows[1][2], 'Pendiente');
  assert.equal(env.gos.getSheetByName('Historial_Estados'), null);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
