const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(headers, row) {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(headers);
  config.appendRow(row);
  return { env, config };
}

test('DATA-122 runtime: OT configuration readers and writers depend on B/C order', () => {
  const canonical = prepare(
    ['Categoría', 'Clave', 'Valor', 'Estado'],
    ['Sistema', 'OT_Base_Number', '2200', 'Activo']
  );

  const canonicalRead = canonical.env.context.handleGetOTConfig();
  assert.equal(canonicalRead.status, 'success');
  assert.equal(canonicalRead.data.OT_Base_Number, 2200);

  const canonicalUpdate = canonical.env.context.handleUpdateOTConfig({ baseNumber: 3000 });
  assert.equal(canonicalUpdate.status, 'success');
  assert.equal(canonical.config.rows[1][2], '3000');
  assert.equal(canonical.config.getLastRow(), 2);

  const reordered = prepare(
    ['Categoría', 'Valor', 'Clave', 'Estado'],
    ['Sistema', '2200', 'OT_Base_Number', 'Activo']
  );

  const reorderedRead = reordered.env.context.handleGetOTConfig();
  assert.equal(reorderedRead.status, 'success');
  assert.equal(reorderedRead.data.OT_Base_Number, 1000);

  const reorderedUpdate = reordered.env.context.handleUpdateOTConfig({ baseNumber: 3000 });
  assert.equal(reorderedUpdate.status, 'success');
  assert.equal(reordered.config.rows[1][1], '2200');
  assert.equal(reordered.config.getLastRow(), 3);
  assert.equal(reordered.config.rows[2][1], 'OT_Base_Number');
  assert.equal(reordered.config.rows[2][2], '3000');
});
