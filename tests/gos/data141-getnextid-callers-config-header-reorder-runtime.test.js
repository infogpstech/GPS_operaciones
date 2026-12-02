const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(headers) {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(headers);
  return { env, config };
}

function valueByHeader(config, headers, rowIndex, header) {
  return config.rows[rowIndex][headers.indexOf(header)];
}

function runCreateOrders(headers) {
  const { env, config } = prepare(headers);
  const first = env.context.handleCreateOrder({ cliente: 'Cliente sintético A', vin: 'VIN-DATA141-A' });
  const second = env.context.handleCreateOrder({ cliente: 'Cliente sintético B', vin: 'VIN-DATA141-B' });
  return { first, second, config, orders: env.gos.getSheetByName('Ordenes') };
}

function runReceptions(headers) {
  const { env, config } = prepare(headers);
  env.context.handleUpdateOrderStatus = () => ({ status: 'success' });
  const first = env.context.handleSaveVehicleReception({ orderId: 'OI-DATA141-A', tecnico: 'Técnico A' });
  const second = env.context.handleSaveVehicleReception({ orderId: 'OI-DATA141-B', tecnico: 'Técnico B' });
  return { first, second, config, receptions: env.gos.getSheetByName('RecepcionVehiculos') };
}

function runSavedLocations(headers) {
  const { env, config } = prepare(headers);
  const first = env.context.handleSaveSavedLocation({ nombre: 'Ubicación sintética A', coordenadas: '14.0,-87.0' });
  const second = env.context.handleSaveSavedLocation({ nombre: 'Ubicación sintética B', coordenadas: '14.1,-87.1' });
  return { first, second, config, locations: env.gos.getSheetByName('UbicacionesGuardadas') };
}

const canonical = ['Categoría', 'Clave', 'Valor', 'Estado'];
const reordered = ['Valor', 'Estado', 'Clave', 'Categoría'];

test('DATA-141: createOrder inherits repeated OI IDs from getNextId with Configuracion headers reordered', () => {
  const year = new Date().getFullYear();
  const normal = runCreateOrders(canonical);
  assert.equal(normal.first.status, 'success');
  assert.equal(normal.second.status, 'success');
  assert.equal(normal.first.orderId, 'OI-' + year + '-000001');
  assert.equal(normal.second.orderId, 'OI-' + year + '-000002');
  assert.equal(normal.orders.rows[1][0], normal.first.orderId);
  assert.equal(normal.orders.rows[2][0], normal.second.orderId);

  const shifted = runCreateOrders(reordered);
  assert.equal(shifted.first.status, 'success');
  assert.equal(shifted.second.status, 'success');
  assert.equal(shifted.first.orderId, 'OI-' + year + '-000001');
  assert.equal(shifted.second.orderId, shifted.first.orderId);
  assert.equal(shifted.orders.rows[1][0], shifted.orders.rows[2][0]);
  assert.equal(shifted.config.getLastRow(), 3);
  assert.equal(valueByHeader(shifted.config, reordered, 1, 'Clave'), 1);
  assert.equal(valueByHeader(shifted.config, reordered, 1, 'Valor'), 'Sistema');
});

test('DATA-141: vehicle reception inherits repeated REC IDs from getNextId with Configuracion headers reordered', () => {
  const year = new Date().getFullYear();
  const normal = runReceptions(canonical);
  assert.equal(normal.first.status, 'success');
  assert.equal(normal.second.status, 'success');
  assert.equal(normal.first.id, 'REC-' + year + '-000001');
  assert.equal(normal.second.id, 'REC-' + year + '-000002');
  assert.equal(normal.receptions.rows[1][0], normal.first.id);
  assert.equal(normal.receptions.rows[2][0], normal.second.id);

  const shifted = runReceptions(reordered);
  assert.equal(shifted.first.status, 'success');
  assert.equal(shifted.second.status, 'success');
  assert.equal(shifted.first.id, 'REC-' + year + '-000001');
  assert.equal(shifted.second.id, shifted.first.id);
  assert.equal(shifted.receptions.rows[1][0], shifted.receptions.rows[2][0]);
  assert.equal(shifted.config.getLastRow(), 3);
});

test('DATA-141: saved locations inherit repeated LOC IDs from getNextId with Configuracion headers reordered', () => {
  const year = new Date().getFullYear();
  const normal = runSavedLocations(canonical);
  assert.equal(normal.first.status, 'success');
  assert.equal(normal.second.status, 'success');
  assert.equal(normal.locations.rows[1][0], 'LOC-' + year + '-000001');
  assert.equal(normal.locations.rows[2][0], 'LOC-' + year + '-000002');

  const shifted = runSavedLocations(reordered);
  assert.equal(shifted.first.status, 'success');
  assert.equal(shifted.second.status, 'success');
  assert.equal(shifted.locations.rows[1][0], 'LOC-' + year + '-000001');
  assert.equal(shifted.locations.rows[2][0], shifted.locations.rows[1][0]);
  assert.equal(shifted.config.getLastRow(), 3);
});
