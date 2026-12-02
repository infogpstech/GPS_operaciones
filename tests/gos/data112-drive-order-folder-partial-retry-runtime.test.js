const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-112 runtime: retry reuses an incomplete order folder without repairing missing subfolders', () => {
  const env = createAppsScriptEnvironment(core);
  let failOnce = true;

  const wrapFolder = (folder) => {
    const createFolder = folder.createFolder.bind(folder);
    folder.createFolder = (name) => {
      if (folder.name.startsWith('Orden_') && name === 'PDF' && failOnce) {
        failOnce = false;
        throw new Error('synthetic PDF subfolder creation failure');
      }
      const child = createFolder(name);
      wrapFolder(child);
      return child;
    };
  };
  wrapFolder(env.rootFolder);

  const payload = { orderId: 'OI-112-A', cliente: 'Cliente sintético DATA-112' };
  const first = env.context.handleGetOrCreateOrderFolder(payload);
  assert.equal(first.status, 'error');
  assert.match(first.message, /synthetic PDF subfolder creation failure/);

  const yearFolder = env.rootFolder.folders[0];
  const monthFolder = yearFolder.folders[0];
  const orderFolder = monthFolder.folders[0];
  assert.equal(orderFolder.name.startsWith('Orden_OI-112-A_'), true);
  assert.deepEqual(orderFolder.folders.map((folder) => folder.name), ['Fotografías']);

  const second = env.context.handleGetOrCreateOrderFolder(payload);
  assert.equal(second.status, 'success');
  assert.deepEqual(orderFolder.folders.map((folder) => folder.name), ['Fotografías']);
});
