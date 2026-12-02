const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(configHeaders) {
  const env = createAppsScriptEnvironment(core);

  const technicians = env.gos.insertSheet('Tecnicos');
  technicians.appendRow(['ID', 'Nombre', 'Lat', 'Lng', 'UltimaAct', 'Sector']);
  technicians.appendRow(['T-ANA', 'Ana', '', '', '', 'Norte']);
  technicians.appendRow(['T-BETO', 'Beto', '', '', '', 'Norte']);

  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(configHeaders);
  if (configHeaders[0] === 'Categoría') {
    config.appendRow(['Sistema', 'LastTechnicianIndex', 0, 'Activo']);
  } else {
    config.appendRow([0, 'Activo', 'LastTechnicianIndex', 'Sistema']);
  }

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Técnico Asignado', 'Estado', 'Dirección', 'Sector']);
  orders.appendRow(['OI-142-A', '2026-12-02', '08:00', '', 'Pendiente', 'Villanueva', 'Norte']);
  orders.appendRow(['OI-142-B', '2026-12-03', '08:00', '', 'Pendiente', 'Choloma', 'Norte']);

  const history = env.gos.insertSheet('Historial_Viajes_Especiales');
  history.appendRow(['ID', 'Fecha', 'Técnico', 'Tipo Viaje', 'Destino', 'OrdenID']);

  return { env, config, orders, history };
}

function runAssignments(configHeaders) {
  const fixture = prepare(configHeaders);
  const first = fixture.env.context.handleAutoAssignTechnical({ orderId: 'OI-142-A', force: true });
  const second = fixture.env.context.handleAutoAssignTechnical({ orderId: 'OI-142-B', force: true });
  return { ...fixture, first, second };
}

test('DATA-142: special-travel HVE ID generation inherits Configuracion header-order collision', () => {
  const year = new Date().getFullYear();
  const canonical = runAssignments(['Categoría', 'Clave', 'Valor', 'Estado']);

  assert.equal(canonical.first.status, 'success');
  assert.equal(canonical.second.status, 'success');
  assert.equal(canonical.first.tecnico, 'Ana');
  assert.equal(canonical.second.tecnico, 'Beto');
  assert.equal(canonical.history.rows[1][0], 'HVE-' + year + '-000001');
  assert.equal(canonical.history.rows[2][0], 'HVE-' + year + '-000002');
  assert.equal(canonical.orders.rows[1][3], 'Ana');
  assert.equal(canonical.orders.rows[2][3], 'Beto');

  const reordered = runAssignments(['Valor', 'Estado', 'Clave', 'Categoría']);

  assert.equal(reordered.first.status, 'success');
  assert.equal(reordered.second.status, 'success');
  assert.equal(reordered.first.tecnico, 'Ana');
  assert.equal(reordered.second.tecnico, 'Beto');
  assert.equal(reordered.history.rows[1][0], 'HVE-' + year + '-000001');
  assert.equal(reordered.history.rows[2][0], reordered.history.rows[1][0]);
  assert.equal(reordered.orders.rows[1][3], 'Ana');
  assert.equal(reordered.orders.rows[2][3], 'Beto');
  assert.equal(reordered.config.getLastRow(), 4);
  assert.equal(reordered.config.rows[1][2], 'LastTechnicianIndex');
  assert.equal(reordered.config.rows[2][2], 1);
  assert.equal(reordered.config.rows[3][2], 1);
  assert.equal(reordered.config.rows[2][0], 'Sistema');
});
