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

test('DATA-138 runtime: getNextId creates counters by physical position when Configuracion is reordered', () => {
  const canonicalHeaders = ['Categoría', 'Clave', 'Valor', 'Estado'];
  const canonical = prepare(canonicalHeaders);
  const firstCanonical = canonical.env.context.getNextId('TST');
  const secondCanonical = canonical.env.context.getNextId('TST');
  const year = new Date().getFullYear();

  assert.equal(firstCanonical, 'TST-' + year + '-000001');
  assert.equal(secondCanonical, 'TST-' + year + '-000002');
  assert.equal(valueByHeader(canonical.config, canonicalHeaders, 1, 'Clave'), 'Counter_TST');
  assert.equal(valueByHeader(canonical.config, canonicalHeaders, 1, 'Valor'), 2);

  const reorderedHeaders = ['Valor', 'Estado', 'Clave', 'Categoría'];
  const reordered = prepare(reorderedHeaders);
  const firstReordered = reordered.env.context.getNextId('TST');
  const secondReordered = reordered.env.context.getNextId('TST');

  assert.equal(firstReordered, 'TST-' + year + '-000001');
  assert.equal(secondReordered, firstReordered);
  assert.equal(reordered.config.getLastRow(), 3);
  assert.equal(valueByHeader(reordered.config, reorderedHeaders, 1, 'Clave'), 1);
  assert.equal(valueByHeader(reordered.config, reorderedHeaders, 1, 'Valor'), 'Sistema');
  assert.equal(valueByHeader(reordered.config, reorderedHeaders, 2, 'Clave'), 1);
  assert.equal(valueByHeader(reordered.config, reorderedHeaders, 2, 'Valor'), 'Sistema');
});
