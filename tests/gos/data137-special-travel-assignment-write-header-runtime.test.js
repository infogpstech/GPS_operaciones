const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(historyHeaders, historyRows = []) {
  const env = createAppsScriptEnvironment(core);

  const technicians = env.gos.insertSheet('Tecnicos');
  technicians.appendRow(['ID', 'Nombre', 'Lat', 'Lng', 'UltimaAct', 'Sector']);
  technicians.appendRow(['T-ANA', 'Ana', '', '', '', 'Norte']);
  technicians.appendRow(['T-BETO', 'Beto', '', '', '', 'Norte']);

  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'LastTechnicianIndex', 0, 'Activo']);

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Técnico Asignado', 'Estado', 'Dirección', 'Sector']);
  orders.appendRow(['OI-137-1', '2026-12-02', '08:00', '', 'Pendiente', 'Villanueva', 'Norte']);

  const history = env.gos.insertSheet('Historial_Viajes_Especiales');
  history.appendRow(historyHeaders);
  historyRows.forEach(row => history.appendRow(row));

  return { env, orders, history, historyHeaders };
}

function assignedValue(sheet, headers, header) {
  return sheet.rows[1][headers.indexOf(header)];
}

test('DATA-137 runtime: special-travel assignment writes HVE fields by physical position', () => {
  const canonicalHeaders = ['ID', 'Fecha', 'Técnico', 'Tipo Viaje', 'Destino', 'OrdenID'];
  const canonical = prepare(canonicalHeaders);
  const canonicalResult = canonical.env.context.handleAutoAssignTechnical({
    orderId: 'OI-137-1',
    force: true
  });

  assert.equal(canonicalResult.status, 'success');
  assert.equal(canonicalResult.tecnico, 'Ana');
  assert.equal(canonical.orders.rows[1][3], 'Ana');
  assert.match(assignedValue(canonical.history, canonicalHeaders, 'ID'), /^HVE-\d{4}-000001$/);
  assert.equal(assignedValue(canonical.history, canonicalHeaders, 'Fecha'), new Date().toISOString().split('T')[0]);
  assert.equal(assignedValue(canonical.history, canonicalHeaders, 'Técnico'), 'Ana');
  assert.equal(assignedValue(canonical.history, canonicalHeaders, 'Tipo Viaje'), 'Viaje en moto');
  assert.equal(assignedValue(canonical.history, canonicalHeaders, 'Destino'), 'Villanueva');
  assert.equal(assignedValue(canonical.history, canonicalHeaders, 'OrdenID'), 'OI-137-1');

  const reorderedHeaders = ['Tipo Viaje', 'OrdenID', 'ID', 'Técnico', 'Destino', 'Fecha'];
  const reordered = prepare(reorderedHeaders);
  const reorderedResult = reordered.env.context.handleAutoAssignTechnical({
    orderId: 'OI-137-1',
    force: true
  });

  assert.equal(reorderedResult.status, 'success');
  assert.equal(reorderedResult.tecnico, 'Ana');
  assert.equal(reordered.orders.rows[1][3], 'Ana');
  assert.match(assignedValue(reordered.history, reorderedHeaders, 'Tipo Viaje'), /^HVE-\d{4}-000001$/);
  assert.equal(assignedValue(reordered.history, reorderedHeaders, 'OrdenID'), new Date().toISOString().split('T')[0]);
  assert.equal(assignedValue(reordered.history, reorderedHeaders, 'ID'), 'Ana');
  assert.equal(assignedValue(reordered.history, reorderedHeaders, 'Técnico'), 'Viaje en moto');
  assert.equal(assignedValue(reordered.history, reorderedHeaders, 'Fecha'), 'OI-137-1');
});
