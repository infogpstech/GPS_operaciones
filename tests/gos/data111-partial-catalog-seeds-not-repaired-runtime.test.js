const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-111 runtime: bootstrap skips missing catalog seeds when a catalog is only partially populated', () => {
  const env = createAppsScriptEnvironment(core);
  const states = env.gos.insertSheet('Estados');
  states.appendRow(['ID', 'Nombre', 'Color', 'Estado']);
  states.appendRow(['EST001', 'Pendiente', '#6c757d', 'Activo']);

  const result = env.context.initializeSystem();

  assert.equal(result.status, 'success');
  assert.equal(states.getLastRow(), 2);
  assert.deepEqual(states.rows[1], ['EST001', 'Pendiente', '#6c757d', 'Activo']);
  assert.equal(states.rows.some((row) => row[0] === 'EST002'), false);
  assert.equal(states.rows.some((row) => row[0] === 'EST011'), false);
});
