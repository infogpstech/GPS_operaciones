const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-80 runtime: remaining read handlers create sheets and return empty catalog values', () => {
  const invoke = (action, payload) => {
    const env = createAppsScriptEnvironment(core);
    const response = JSON.parse(env.context.doPost({
      postData: {
        contents: JSON.stringify({ action, ...(payload === undefined ? {} : { payload }) })
      }
    }).getContent());
    assert.equal(env.lockState.acquired, 1);
    assert.equal(env.lockState.released, 1);
    return { env, response };
  };

  const clientsResult = invoke('getClients');
  const clients = clientsResult.env.gos.getSheetByName('Clientes');
  assert.equal(clientsResult.response.status, 'success');
  assert.deepEqual(clientsResult.response.data, []);
  assert.deepEqual(clients.rows[0], [
    'Nombre', 'Empresa', 'Teléfono', 'Correo', 'RTN', 'Dirección',
    'Observaciones', 'Fecha Registro'
  ]);

  const sectorResult = invoke('getUserSector', { username: 'usuario-sintetico' });
  assert.equal(sectorResult.response.status, 'success');
  assert.equal(sectorResult.response.sector, 'San Pedro Sula');
  assert.deepEqual(sectorResult.env.gos.getSheetByName('Usuarios_Sectores').rows[0], [
    'Usuario', 'Sector', 'Estado'
  ]);
  assert.deepEqual(sectorResult.env.gos.getSheetByName('Tecnicos').rows[0], [
    'ID', 'Nombre', 'Lat', 'Lng', 'UltimaAct', 'Sector'
  ]);

  const countResult = invoke('getDivisionTechniciansCount', { sector: 'Sector sintético' });
  assert.equal(countResult.response.status, 'success');
  assert.equal(countResult.response.count, 0);
  assert.equal(countResult.env.gos.getSheetByName('Tecnicos').getLastRow(), 0);
  assert.equal(countResult.env.gos.getSheetByName('Tecnicos').getLastColumn(), 0);

  const metricsResult = invoke('getTechnicianMetrics');
  assert.equal(metricsResult.response.status, 'success');
  assert.deepEqual(metricsResult.response.metrics, []);
  assert.equal(metricsResult.env.gos.getSheetByName('Log_Rendimiento').getLastRow(), 0);

  const configResult = invoke('getOTConfig');
  assert.equal(configResult.response.status, 'success');
  assert.deepEqual(configResult.response.data, {
    OT_Base_Number: 1000,
    OT_Generation_Method: 'automatic',
    OT_Auto_Numeration: 'active'
  });
  assert.deepEqual(configResult.env.gos.getSheetByName('Configuracion').rows[0], [
    'Categoría', 'Clave', 'Valor', 'Estado'
  ]);
});
