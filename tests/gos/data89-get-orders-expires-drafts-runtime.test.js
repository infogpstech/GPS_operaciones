const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-89 runtime: getOrders expires old drafts and appends transition history', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Fecha', 'Hora', 'Cliente', 'Contacto', 'Teléfono', 'Dirección',
    'Coordenadas', 'Link Maps', 'Marca', 'Modelo', 'VIN', 'Motor', 'Año',
    'Placa', 'Servicio', 'Inventario', 'Tipo Trabajo', 'Prioridad',
    'Técnico Asignado', 'Estado', 'Observaciones', 'Sector', 'Vendedor',
    'Color', 'Fecha Instalacion', 'Token', 'Clasificación Vehículo',
    'Firma Digital', 'Contacto Nombre', 'Contacto Teléfono'
  ]);
  const past = new Date(Date.now() - 2 * 60 * 60 * 1000);
  orders.appendRow([
    'OI-89', past.toISOString().slice(0, 10), past.toISOString().slice(11, 16),
    'Cliente sintético', '', '', '', '', '', 'Marca', 'Modelo', 'VIN-89',
    '', '', '', '', '', 'Instalación', 'Normal', 'Técnico', 'Borrador',
    '', 'Sector de prueba', 'Vendedor', '', '', 'TOKEN-89', '', '', '', ''
  ]);

  const response = JSON.parse(env.context.doPost({
    postData: { contents: JSON.stringify({ action: 'getOrders' }) }
  }).getContent());

  const history = env.context.findOrCreateSheet('Historial_Estados');
  assert.equal(response.status, 'success');
  assert.equal(response.data.length, 1);
  assert.equal(response.data[0].estado, 'Expirada');
  assert.equal(orders.rows[1][20], 'Expirada');
  assert.equal(history.getLastRow(), 2);
  assert.equal(history.rows[1][2], 'OI-89');
  assert.equal(history.rows[1][3], 'Borrador');
  assert.equal(history.rows[1][4], 'Expirada');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});
