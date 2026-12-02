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
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Técnico Asignado', 'Estado', 'Sector', 'Tipo Trabajo', 'Observaciones']);
  orders.appendRow(['OI-128-A', '2026-12-01', '12:00', 'Ana', 'Finalizada', 'Norte', 'Instalación', '']);
  orders.appendRow(['OI-128-B', '2026-12-01', '13:30', 'Ana', 'Asignada', 'Norte', 'Instalación', '']);

  const technicians = env.gos.insertSheet('Tecnicos');
  technicians.appendRow(technicianHeaders);
  technicianRows.forEach(row => technicians.appendRow(row));
  env.context.calculateEstimatedDuration = () => 60;

  return { env, orders };
}

test('DATA-128 runtime: lunch rescheduling depends on technician Name/Sector positions', () => {
  const canonical = prepare(
    ['ID', 'Nombre', 'Lat', 'Lng', 'UltimaAct', 'Sector'],
    [
      ['T-ANA', 'Ana', '', '', '', 'Norte'],
      ['T-BETO', 'Beto', '', '', '', 'Norte']
    ]
  );

  canonical.env.context.handleLunchAndRescheduling(
    'OI-128-A',
    'Ana',
    'Norte',
    new Date(2026, 11, 1, 13, 0, 0)
  );
  assert.equal(canonical.orders.rows[2][3], 'Beto');

  const reordered = prepare(
    ['ID', 'Sector', 'Lat', 'Lng', 'UltimaAct', 'Nombre'],
    [
      ['T-ANA', 'Norte', '', '', '', 'Ana'],
      ['T-BETO', 'Norte', '', '', '', 'Beto']
    ]
  );

  reordered.env.context.handleLunchAndRescheduling(
    'OI-128-A',
    'Ana',
    'Norte',
    new Date(2026, 11, 1, 13, 0, 0)
  );
  assert.equal(reordered.orders.rows[2][3], 'Ana');
  assert.equal(reordered.orders.rows[2][2], '14:00 - 15:00');
});
