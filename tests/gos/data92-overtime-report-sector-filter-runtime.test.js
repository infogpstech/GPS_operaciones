const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-92 runtime: overtime report for a jefe is limited to the assigned sector', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'username', 'password', 'privilegios']);
  users.appendRow([1, 'jefe-sintetico', 'hash', 'jefe']);

  const userSectors = env.context.findOrCreateSheet('Usuarios_Sectores', [
    'Usuario', 'Sector', 'Estado'
  ]);
  userSectors.appendRow(['jefe-sintetico', 'Sector A', 'Activo']);

  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Técnico Asignado', 'Sector'
  ]);
  orders.appendRow(['OI-92-A', 'Tecnico-A', 'Sector A']);
  orders.appendRow(['OI-92-B', 'Tecnico-B', 'Sector B']);

  const history = env.context.findOrCreateSheet('Historial_Estados', [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones'
  ]);
  history.appendRow(['2026-12-01', '17:30', 'OI-92-A', 'Pendiente', 'Instalando', 'jefe-sintetico', '']);
  history.appendRow(['2026-12-01', '18:30', 'OI-92-A', 'Instalando', 'Finalizada', 'jefe-sintetico', '']);
  history.appendRow(['2026-12-01', '17:30', 'OI-92-B', 'Pendiente', 'Instalando', 'jefe-sintetico', '']);
  history.appendRow(['2026-12-01', '18:30', 'OI-92-B', 'Instalando', 'Finalizada', 'jefe-sintetico', '']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getOvertimeReport',
        payload: { monthStr: '2026-12', requestorUsername: 'jefe-sintetico' }
      })
    }
  }).getContent());

  const report = env.gos.getSheetByName('Reporte_Horas_Extras');
  assert.equal(response.status, 'success');
  assert.equal(response.data.length, 1);
  assert.equal(response.data[0].tecnico, 'Tecnico-A');
  assert.equal(response.data[0].horas_extras, 1);
  assert.equal(report.getLastRow(), 2);
  assert.equal(report.rows[1][1], 'Tecnico-A');
  assert.equal(report.rows.some((row) => row[1] === 'Tecnico-B'), false);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
