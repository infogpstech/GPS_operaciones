const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-103 runtime: repeated client creation appends rows without a client ID', () => {
  const env = createAppsScriptEnvironment(core);
  const payload = {
    nombre: 'Cliente sintético DATA-103',
    empresa: 'Empresa de prueba',
    telefono: '555-0103',
    correo: 'data103@example.invalid',
    rtn: 'RTN-SYNTHETIC-103',
    direccion: 'Dirección sintética',
    observaciones: 'Registro de caracterización'
  };

  const first = env.context.handleCreateClient(payload);
  const second = env.context.handleCreateClient(payload);
  const clients = env.gos.getSheetByName('Clientes');

  assert.equal(first.status, 'success');
  assert.equal(second.status, 'success');
  assert.ok(clients);
  assert.deepEqual(clients.rows[0], [
    'Nombre', 'Empresa', 'Teléfono', 'Correo',
    'RTN', 'Dirección', 'Observaciones', 'Fecha Registro'
  ]);
  assert.equal(clients.rows[0].includes('ID'), false);
  assert.equal(clients.getLastRow(), 3);
  assert.equal(clients.rows[1][0], payload.nombre);
  assert.equal(clients.rows[2][0], payload.nombre);
  assert.deepEqual(clients.rows[1].slice(0, 7), clients.rows[2].slice(0, 7));
});
