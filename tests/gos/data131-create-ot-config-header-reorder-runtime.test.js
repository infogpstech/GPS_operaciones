const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(configHeaders, configRows) {
  const env = createAppsScriptEnvironment(core);
  env.context.handleUpdateOrderStatus = () => ({ status: 'success' });

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'VIN']);
  orders.appendRow(['OI-131-A', 'VIN-131']);

  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(configHeaders);
  configRows.forEach(row => config.appendRow(row));

  return { env, config };
}

function createOT(env) {
  return env.context.handleCreateOT({
    oiId: 'OI-131-A',
    enteredVin: 'VIN-131'
  });
}

test('DATA-131 runtime: createOT reads OT numbering config by B/C positions', () => {
  const canonical = prepare(
    ['Categoría', 'Clave', 'Valor', 'Estado'],
    [
      ['Sistema', 'OT_Auto_Numeration', 'active', 'Activo'],
      ['Sistema', 'OT_Generation_Method', 'automatic', 'Activo'],
      ['Sistema', 'OT_Base_Number', '2400', 'Activo']
    ]
  );

  const canonicalResult = createOT(canonical.env);
  assert.equal(canonicalResult.status, 'success');
  assert.equal(canonicalResult.otId, 'OT-2401');
  assert.equal(canonical.config.rows[3][2], 2401);
  assert.equal(canonical.config.getLastRow(), 4);

  const reordered = prepare(
    ['Categoría', 'Valor', 'Clave', 'Estado'],
    [
      ['Sistema', 'active', 'OT_Auto_Numeration', 'Activo'],
      ['Sistema', 'automatic', 'OT_Generation_Method', 'Activo'],
      ['Sistema', '2400', 'OT_Base_Number', 'Activo']
    ]
  );

  const reorderedResult = createOT(reordered.env);
  assert.equal(reorderedResult.status, 'success');
  assert.equal(reorderedResult.otId, 'OT-1001');
  assert.equal(reordered.config.getLastRow(), 5);
  assert.equal(reordered.config.rows[3][1], '2400');
  assert.equal(reordered.config.rows[4][1], 'OT_Base_Number');
  assert.equal(reordered.config.rows[4][2], '1001');
});
