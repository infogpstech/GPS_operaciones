const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-98 runtime: repeated performance logging appends duplicate order-based event IDs', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Marca', 'Modelo', 'Año', 'Técnico Asignado',
    'Fecha', 'Hora', 'Tipo Trabajo', 'Dirección', 'Servicio'
  ]);
  orders.appendRow([
    'OI-98-A', 'Marca sintética', 'Modelo sintético', 2024, 'Tecnico-A',
    '2026-12-02', '08:00 - 10:00', 'Instalación', 'Oficina', 'Básico'
  ]);

  const workOrders = env.context.findOrCreateSheet('Ordenes_Trabajo', [
    'ID', 'OI_ID', 'FechaHora_Recepcion', 'FechaHora_Inicio'
  ]);
  workOrders.appendRow([
    'OT-98-A', 'OI-98-A', '2026-12-02T08:00:00.000Z', '2026-12-02T08:05:00.000Z'
  ]);

  env.context.handleLogPerformance('OI-98-A', 'Finalizada');
  env.context.handleLogPerformance('OI-98-A', 'Finalizada');

  const log = env.gos.getSheetByName('Log_Rendimiento');
  assert.ok(log);
  assert.equal(log.getLastRow(), 3);
  assert.equal(log.rows[0][0], 'ID');
  assert.equal(log.rows[1][0], 'OI-98-A');
  assert.equal(log.rows[2][0], 'OI-98-A');
  assert.equal(log.rows[1][0], log.rows[2][0]);
  assert.equal(log.rows[0].some((header) => /event|operation|idempot/i.test(String(header))), false);
});

test('DATA-98 runtime: repeated identical status request appends history without event ID or idempotency key', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Estado', 'Técnico Asignado', 'Sector', 'Observaciones'
  ]);
  orders.appendRow(['OI-98-B', 'Pendiente', 'Tecnico-B', 'Sector B', '']);

  const payload = {
    orderId: 'OI-98-B',
    status: 'En camino',
    usuario: 'tecnico-sintetico'
  };
  const first = env.context.handleUpdateOrderStatus(payload);
  const second = env.context.handleUpdateOrderStatus(payload);

  const history = env.gos.getSheetByName('Historial_Estados');
  assert.equal(first.status, 'success');
  assert.equal(second.status, 'success');
  assert.ok(history);
  assert.equal(history.getLastRow(), 3);
  assert.deepEqual(history.rows[0], [
    'Fecha', 'Hora', 'OrdenID', 'Estado Anterior',
    'Estado Nuevo', 'Usuario', 'Observaciones'
  ]);
  assert.equal(history.rows[1][2], 'OI-98-B');
  assert.equal(history.rows[2][2], 'OI-98-B');
  assert.equal(history.rows[2][3], 'En camino');
  assert.equal(history.rows[2][4], 'En camino');
  assert.equal(history.rows[0].some((header) => /event|operation|idempot/i.test(String(header))), false);
});
