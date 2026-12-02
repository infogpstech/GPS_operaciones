const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-118 runtime: technician listing and order reassignment honor reordered headers', () => {
  const env = createAppsScriptEnvironment(core);
  const technicians = env.gos.insertSheet('Tecnicos');
  technicians.appendRow(['Sector', 'Nombre', 'Estado']);
  technicians.appendRow(['Sector A', 'Ana Técnica', 'Activo']);

  const listed = env.context.handleGetTechnicians();
  assert.equal(listed.status, 'success');
  assert.equal(listed.data[0].nombre, 'Ana Técnica');
  assert.equal(listed.data[0].sector, 'Sector A');

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['Estado', 'Técnico Asignado', 'ID', 'Sector']);
  orders.appendRow(['Pendiente', '', 'OI-118-A', 'Sector A']);

  const reassigned = env.context.handleUpdateOrderTechnician({
    orderId: 'OI-118-A',
    technician: 'Ana Técnica'
  });

  assert.equal(reassigned.status, 'success');
  assert.equal(orders.rows[1][1], 'Ana Técnica');
  assert.equal(orders.rows[1][2], 'OI-118-A');
  assert.equal(orders.rows[1][0], 'Pendiente');
});
