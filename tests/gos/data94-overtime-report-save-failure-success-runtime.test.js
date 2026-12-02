const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-94 runtime: overtime report returns success when persistence append fails', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'username', 'password', 'privilegios']);
  users.appendRow([1, 'admin-sintetico', 'hash', 'administrador']);

  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'Técnico Asignado', 'Sector']);
  orders.appendRow(['OI-94', 'Tecnico-94', 'Sector A']);
  const history = env.context.findOrCreateSheet('Historial_Estados', [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones'
  ]);
  history.appendRow(['2026-12-01', '17:30', 'OI-94', 'Pendiente', 'Instalando', 'admin-sintetico', '']);
  history.appendRow(['2026-12-01', '18:30', 'OI-94', 'Instalando', 'Finalizada', 'admin-sintetico', '']);

  const report = env.context.findOrCreateSheet('Reporte_Horas_Extras', [
    'Mes', 'Técnico', 'Horas Extras', 'Fecha Generación'
  ]);
  report.appendRow = () => { throw new Error('synthetic report append failure'); };

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getOvertimeReport',
        payload: { monthStr: '2026-12', requestorUsername: 'admin-sintetico' }
      })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.equal(response.data.length, 1);
  assert.equal(response.data[0].tecnico, 'Tecnico-94');
  assert.equal(response.data[0].horas_extras, 1);
  assert.equal(report.getLastRow(), 1);
  assert.ok(env.logs.some((entry) => entry[0] === 'error' && entry[1] === 'Error saving overtime report:'));
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
