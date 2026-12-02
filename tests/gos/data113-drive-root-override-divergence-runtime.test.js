const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-113 runtime: order folders honor operational RootFolderId while backups use the structural root', () => {
  const env = createAppsScriptEnvironment(core);
  const alternateRoot = new env.rootFolder.constructor('alternate-root');
  const requestedIds = [];
  env.context.DriveApp.getFolderById = (id) => {
    requestedIds.push(id);
    if (id === 'DRIVE_TEST') return env.rootFolder;
    if (id === 'DRIVE_ALT') return alternateRoot;
    throw new Error('Unexpected Drive destination: ' + id);
  };

  const config = env.context.findOrCreateSheet('Configuracion', [
    'Categoría', 'Clave', 'Valor', 'Estado'
  ]);
  config.appendRow(['Sistema', 'RootFolderId', 'DRIVE_ALT', 'Activo']);

  const folderResult = env.context.handleGetOrCreateOrderFolder({
    orderId: 'OI-113-A',
    cliente: 'Cliente sintético DATA-113'
  });
  assert.equal(folderResult.status, 'success');
  assert.ok(requestedIds.includes('DRIVE_ALT'));
  assert.equal(alternateRoot.getFoldersByName('Backups').hasNext(), false);

  const backupOutput = env.context.doPost({
    postData: {
      contents: JSON.stringify({ action: 'generateBackup', payload: {} })
    }
  });
  const backupResult = JSON.parse(backupOutput.getContent());
  assert.equal(backupResult.status, 'success');
  assert.ok(requestedIds.includes('DRIVE_TEST'));
  assert.equal(env.rootFolder.getFoldersByName('Backups').hasNext(), true);
  assert.equal(alternateRoot.getFoldersByName('Backups').hasNext(), false);
});
