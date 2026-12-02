const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-100 runtime: BackupManager reports success after omitting a table whose read failed', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID']);
  orders.appendRow(['OI-100-A']);
  orders.getDataRange = () => {
    throw new Error('synthetic table read failure');
  };

  const output = env.context.doPost({ postData: { contents: JSON.stringify({ action: 'generateBackup', payload: {} }) } });
  const result = JSON.parse(output.getContent());
  assert.equal(result.status, 'success');

  const backupFolder = env.rootFolder.getFoldersByName('Backups').next();
  assert.equal(backupFolder.files.length, 1);
  const backup = JSON.parse(backupFolder.files[0].content);
  const backedUpTables = Object.keys(backup.data);

  assert.equal(backedUpTables.includes('Ordenes'), false);
  assert.equal(backedUpTables.length, 9);
  assert.ok(backedUpTables.includes('Clientes'));
  assert.ok(env.logs.some((entry) =>
    entry[0] === 'warn' &&
    String(entry[1]).includes('Could not backup sheet Ordenes') &&
    String(entry[1]).includes('synthetic table read failure')
  ));
  assert.equal(env.gos.getSheetByName('Ordenes').rows[1][0], 'OI-100-A');
});
