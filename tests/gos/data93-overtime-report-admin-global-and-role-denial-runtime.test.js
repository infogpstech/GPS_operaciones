const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function addOvertimeOrders(env) {
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'Técnico Asignado', 'Sector']);
  orders.appendRow(['OI-93-A', 'Tecnico-A', 'Sector A']);
  orders.appendRow(['OI-93-B', 'Tecnico-B', 'Sector B']);
  const history = env.context.findOrCreateSheet('Historial_Estados', [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones'
  ]);
  history.appendRow(['2026-12-01', '17:30', 'OI-93-A', 'Pendiente', 'Instalando', 'admin-sintetico', '']);
  history.appendRow(['2026-12-01', '18:30', 'OI-93-A', 'Instalando', 'Finalizada', 'admin-sintetico', '']);
  history.appendRow(['2026-12-01', '17:30', 'OI-93-B', 'Pendiente', 'Instalando', 'admin-sintetico', '']);
  history.appendRow(['2026-12-01', '18:30', 'OI-93-B', 'Instalando', 'Finalizada', 'admin-sintetico', '']);
}

function invoke(env, username) {
  return JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getOvertimeReport',
        payload: { monthStr: '2026-12', requestorUsername: username }
      })
    }
  }).getContent());
}

test('DATA-93 runtime: administrator receives overtime from all sectors', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'username', 'password', 'privilegios']);
  users.appendRow([1, 'admin-sintetico', 'hash', 'administrador']);
  addOvertimeOrders(env);

  const response = invoke(env, 'admin-sintetico');
  const report = env.gos.getSheetByName('Reporte_Horas_Extras');
  assert.equal(response.status, 'success');
  assert.equal(response.data.length, 2);
  assert.deepEqual(response.data.map((item) => item.tecnico).sort(), ['Tecnico-A', 'Tecnico-B']);
  assert.equal(report.getLastRow(), 3);
  assert.deepEqual(report.rows.slice(1).map((row) => row[1]).sort(), ['Tecnico-A', 'Tecnico-B']);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});

test('DATA-93 runtime: technician role is denied before GOS report sheets are read or created', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'username', 'password', 'privilegios']);
  users.appendRow([2, 'tecnico-sintetico', 'hash', 'tecnico']);

  const response = invoke(env, 'tecnico-sintetico');
  assert.equal(response.status, 'error');
  assert.match(response.message, /No tiene permisos/);
  assert.equal(env.gos.getSheetByName('Ordenes'), null);
  assert.equal(env.gos.getSheetByName('Historial_Estados'), null);
  assert.equal(env.gos.getSheetByName('Reporte_Horas_Extras'), null);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
