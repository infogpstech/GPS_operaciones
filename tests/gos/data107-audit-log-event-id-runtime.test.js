const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-107 runtime: Auditoria and Logs append records without event IDs and use the fixed SISTEMA actor', () => {
  const env = createAppsScriptEnvironment(core);
  const initialized = env.context.initializeSystem();
  assert.equal(initialized.status, 'success');

  env.context.logToSheet('Auditoria', 'Orders', 'update', 'success', '', 'Evento sintético DATA-107');
  env.context.logToSheet('Logs', 'Orders', 'read', 'error', 'Error sintético DATA-107', 'Stack sintético');

  const audit = env.gos.getSheetByName('Auditoria');
  const logs = env.gos.getSheetByName('Logs');
  assert.deepEqual(audit.rows[0], [
    'Fecha', 'Usuario', 'Módulo', 'Acción', 'Resultado', 'Detalles'
  ]);
  assert.deepEqual(logs.rows[0], [
    'Fecha', 'Usuario', 'Módulo', 'Nivel', 'Mensaje', 'Stack'
  ]);
  assert.equal(audit.rows[0].includes('ID'), false);
  assert.equal(logs.rows[0].includes('ID'), false);
  assert.equal(audit.getLastRow(), 2);
  assert.equal(logs.getLastRow(), 2);
  assert.equal(audit.rows[1][1], 'SISTEMA');
  assert.equal(logs.rows[1][1], 'SISTEMA');
  assert.equal(audit.rows[1][5], 'Evento sintético DATA-107');
  assert.equal(logs.rows[1][4], 'Error sintético DATA-107');
});
