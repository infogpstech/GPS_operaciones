const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(technicianHeaders, technicianRows) {
  const env = createAppsScriptEnvironment(core);

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Técnico Asignado', 'Estado', 'Sector']);
  orders.appendRow(['OI-127-A', '2026-12-01', '08:00', 'Ana', 'Instalando', 'Norte']);
  orders.appendRow(['OI-127-B', '2026-12-01', '10:00', 'Ana', 'Asignada', 'Norte']);

  const technicians = env.gos.insertSheet('Tecnicos');
  technicians.appendRow(technicianHeaders);
  technicianRows.forEach(row => technicians.appendRow(row));

  return { env, orders };
}

test('DATA-127 runtime: automatic reassignment depends on technician Name/Sector positions', () => {
  const canonical = prepare(
    ['ID', 'Nombre', 'Lat', 'Lng', 'UltimaAct', 'Sector'],
    [
      ['T-ANA', 'Ana', '', '', '', 'Norte'],
      ['T-BETO', 'Beto', '', '', '', 'Norte']
    ]
  );

  const canonicalResult = canonical.env.context.handleReassignNextJob({
    currentOrderId: 'OI-127-A',
    force: true
  });
  assert.equal(canonicalResult.status, 'success');
  assert.equal(canonicalResult.nextOrderId, 'OI-127-B');
  assert.equal(canonicalResult.tecnico, 'Beto');
  assert.equal(canonical.orders.rows[2][3], 'Beto');

  const reordered = prepare(
    ['ID', 'Sector', 'Lat', 'Lng', 'UltimaAct', 'Nombre'],
    [
      ['T-ANA', 'Norte', '', '', '', 'Ana'],
      ['T-BETO', 'Norte', '', '', '', 'Beto']
    ]
  );

  const reorderedResult = reordered.env.context.handleReassignNextJob({
    currentOrderId: 'OI-127-A',
    force: true
  });
  assert.equal(reorderedResult.status, 'no_tech_available');
  assert.equal(reordered.orders.rows[2][3], 'Ana');
});
