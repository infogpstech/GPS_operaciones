const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-101 runtime: BackupManager returns error and does not fall back when the official Drive destination fails', () => {
  const env = createAppsScriptEnvironment(core);
  const requestedIds = [];
  env.context.DriveApp.getFolderById = (id) => {
    requestedIds.push(id);
    throw new Error('synthetic official backup folder unavailable');
  };

  const output = env.context.doPost({ postData: { contents: JSON.stringify({ action: 'generateBackup', payload: {} }) } });
  const result = JSON.parse(output.getContent());

  assert.equal(result.status, 'error');
  assert.match(result.message, /Failed to save to backup storage destination/);
  assert.deepEqual(requestedIds, ['DRIVE_TEST']);
  assert.equal(env.rootFolder.getFoldersByName('Backups').hasNext(), false);
  assert.ok(env.logs.some((entry) =>
    entry[0] === 'error' &&
    String(entry[1]).includes('Error in BackupStorageDestination.save:') &&
    String(entry[2]).includes('synthetic official backup folder unavailable')
  ));
  const logsSheet = env.gos.getSheetByName('Logs');
  assert.ok(logsSheet);
  assert.ok(logsSheet.rows.some((row) => String(row[3]).includes('error')));
});
