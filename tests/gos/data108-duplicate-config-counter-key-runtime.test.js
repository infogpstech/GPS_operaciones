const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-108 runtime: getNextId increments the first duplicate counter key without detecting ambiguity', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.context.findOrCreateSheet('Configuracion', [
    'Categoría', 'Clave', 'Valor', 'Estado'
  ]);
  config.appendRow(['Sistema', 'Counter_TST', 0, 'Activo']);
  config.appendRow(['Sistema', 'Counter_TST', 100, 'Activo']);

  const generated = env.context.getNextId('TST');
  const year = new Date().getFullYear();

  assert.equal(generated, 'TST-' + year + '-000001');
  assert.equal(config.rows[1][2], 1);
  assert.equal(config.rows[2][2], 100);
  assert.equal(config.rows.filter((row) => row[1] === 'Counter_TST').length, 2);
});
