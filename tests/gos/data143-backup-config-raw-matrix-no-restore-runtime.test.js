const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function createBackup(headers, row) {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(headers);
  config.appendRow(row);

  const output = env.context.doPost({
    postData: { contents: JSON.stringify({ action: 'generateBackup', payload: {} }) }
  });
  const result = JSON.parse(output.getContent());
  assert.equal(result.status, 'success');

  const backupFolder = env.rootFolder.getFoldersByName('Backups').next();
  assert.equal(backupFolder.files.length, 1);
  const snapshot = JSON.parse(backupFolder.files[0].content);

  const restoreOutput = env.context.doPost({
    postData: { contents: JSON.stringify({ action: 'restoreBackup', payload: { filename: result.filename } }) }
  });

  return {
    result,
    snapshot,
    restoreResult: JSON.parse(restoreOutput.getContent()),
    config
  };
}

test('DATA-143: BackupManager preserves Configuracion raw matrix in canonical and reordered layouts', () => {
  const canonicalHeaders = ['Categoría', 'Clave', 'Valor', 'Estado'];
  const canonicalRow = ['Sistema', 'RadioLlegada', '200', 'Activo'];
  const canonical = createBackup(canonicalHeaders, canonicalRow);

  assert.deepEqual(canonical.snapshot.data.Configuracion, [canonicalHeaders, canonicalRow]);
  assert.equal(canonical.restoreResult.status, 'error');
  assert.equal(canonical.restoreResult.message, 'Acción no soportada');

  const reorderedHeaders = ['Valor', 'Estado', 'Clave', 'Categoría'];
  const reorderedRow = ['200', 'Activo', 'RadioLlegada', 'Sistema'];
  const reordered = createBackup(reorderedHeaders, reorderedRow);

  assert.deepEqual(reordered.snapshot.data.Configuracion, [reorderedHeaders, reorderedRow]);
  assert.equal(reordered.restoreResult.status, 'error');
  assert.equal(reordered.restoreResult.message, 'Acción no soportada');
});
