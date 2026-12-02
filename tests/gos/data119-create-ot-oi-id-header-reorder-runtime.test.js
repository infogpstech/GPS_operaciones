const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(headers, existingRow) {
  const env = createAppsScriptEnvironment(core);
  env.context.handleUpdateOrderStatus = () => ({ status: 'success' });

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'VIN']);
  orders.appendRow(['OI-119-A', 'VIN-119']);

  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'OT_Auto_Numeration', 'inactive', 'Activo']);
  config.appendRow(['Sistema', 'OT_Generation_Method', 'manual', 'Activo']);

  const ots = env.gos.insertSheet('Ordenes_Trabajo');
  ots.appendRow(headers);
  ots.appendRow(existingRow);

  return { env, ots };
}

test('DATA-119 runtime: createOT deduplication depends on OI_ID remaining in column B', () => {
  const canonical = prepare(
    ['ID', 'OI_ID', 'Estado'],
    ['OT-EXISTING', 'OI-119-A', 'Recepción']
  );
  const canonicalResult = canonical.env.context.handleCreateOT({
    oiId: 'OI-119-A',
    enteredVin: 'VIN-119',
    manualOtId: 'OT-MANUAL'
  });

  assert.equal(canonicalResult.status, 'success');
  assert.equal(canonicalResult.otId, 'OT-EXISTING');
  assert.equal(canonical.ots.getLastRow(), 2);

  const reordered = prepare(
    ['ID', 'Estado', 'OI_ID'],
    ['OT-EXISTING', 'Recepción', 'OI-119-A']
  );
  const reorderedResult = reordered.env.context.handleCreateOT({
    oiId: 'OI-119-A',
    enteredVin: 'VIN-119',
    manualOtId: 'OT-MANUAL'
  });

  assert.equal(reorderedResult.status, 'success');
  assert.equal(reorderedResult.otId, 'OT-MANUAL');
  assert.equal(reordered.ots.getLastRow(), 3);
  assert.equal(reordered.ots.rows[2][1], 'OI-119-A');
  assert.equal(reordered.ots.rows[2][2], 'Recepción');
});
