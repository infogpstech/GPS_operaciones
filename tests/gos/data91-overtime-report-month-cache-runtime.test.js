const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-91 runtime: overtime report response grows but monthly persisted report stays stale', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow([
    'ID', 'username', 'password', 'privilegios',
    'telefono', 'correo_electronico', 'nombre_completo', 'extra'
  ]);
  users.appendRow([1, 'admin-sintetico', 'hash', 'administrador', '', '', 'Admin', '']);

  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Técnico Asignado', 'Sector'
  ]);
  orders.appendRow(['OI-91-A', 'Tecnico-A', 'Sector A']);

  const history = env.context.findOrCreateSheet('Historial_Estados', [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones'
  ]);
  history.appendRow(['2026-12-01', '16:00', 'OI-91-A', 'Pendiente', 'Instalando', 'admin-sintetico', '']);
  history.appendRow(['2026-12-01', '18:00', 'OI-91-A', 'Instalando', 'Finalizada', 'admin-sintetico', '']);

  const invoke = () => JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getOvertimeReport',
        payload: { monthStr: '2026-12', requestorUsername: 'admin-sintetico' }
      })
    }
  }).getContent());

  const first = invoke();
  const report = env.gos.getSheetByName('Reporte_Horas_Extras');
  assert.equal(first.status, 'success');
  assert.equal(first.data.length, 1);
  assert.equal(first.data[0].tecnico, 'Tecnico-A');
  assert.equal(first.data[0].horas_extras, 1);
  assert.equal(report.getLastRow(), 2);
  assert.equal(report.rows[1][1], 'Tecnico-A');

  orders.appendRow(['OI-91-B', 'Tecnico-B', 'Sector B']);
  history.appendRow(['2026-12-01', '16:00', 'OI-91-B', 'Pendiente', 'Instalando', 'admin-sintetico', '']);
  history.appendRow(['2026-12-01', '18:00', 'OI-91-B', 'Instalando', 'Finalizada', 'admin-sintetico', '']);

  const second = invoke();
  assert.equal(second.status, 'success');
  assert.equal(second.data.length, 2);
  assert.ok(second.data.some((item) => item.tecnico === 'Tecnico-B'));
  assert.equal(report.getLastRow(), 2);
  assert.equal(report.rows.some((row) => row[1] === 'Tecnico-B'), false);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});
