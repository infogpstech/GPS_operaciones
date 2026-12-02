const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-102 runtime: archive retry duplicates a copied order after source deletion fails', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'Fecha', 'Estado']);
  const oldDate = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  orders.appendRow(['OI-102-A', oldDate, 'Finalizada']);

  const originalDeleteRow = orders.deleteRow.bind(orders);
  let failOnce = true;
  orders.deleteRow = (row) => {
    if (failOnce) {
      failOnce = false;
      throw new Error('synthetic source deletion failure');
    }
    return originalDeleteRow(row);
  };

  assert.throws(() => env.context.handleArchiveOldOrders(), /synthetic source deletion failure/);
  const archive = env.gos.getSheetByName('Ordenes_Archivo');
  assert.ok(archive);
  assert.equal(archive.getLastRow(), 1);
  assert.equal(orders.getLastRow(), 2);

  orders.deleteRow = originalDeleteRow;
  const retry = env.context.handleArchiveOldOrders();
  assert.equal(retry.status, 'success');
  assert.equal(retry.archivedCount, 1);
  assert.equal(archive.getLastRow(), 2);
  assert.deepEqual(archive.rows[0], archive.rows[1]);
  assert.equal(archive.rows[0][0], 'OI-102-A');
  assert.equal(orders.getLastRow(), 1);
});
