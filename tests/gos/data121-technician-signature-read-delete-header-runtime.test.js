const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(headers, row) {
  const env = createAppsScriptEnvironment(core);
  const signatures = env.gos.insertSheet('Firmas_Tecnicos');
  signatures.appendRow(headers);
  signatures.appendRow(row);
  return { env, signatures };
}

test('DATA-121 runtime: technician signature readers and deletion depend on A/B order', () => {
  const canonical = prepare(
    ['Tecnico', 'Firma'],
    ['Ana Técnica', 'signature-data']
  );

  const canonicalSignature = canonical.env.context.handleGetTechnicianSignature({ tecnico: 'Ana Técnica' });
  assert.equal(canonicalSignature.status, 'success');
  assert.equal(canonicalSignature.firma, 'signature-data');

  const canonicalList = canonical.env.context.handleGetSavedSignatures();
  assert.equal(canonicalList.status, 'success');
  assert.equal(canonicalList.data[0], 'Ana Técnica');

  const canonicalDelete = canonical.env.context.handleDeleteTechnicianSignature({ tecnico: 'Ana Técnica' });
  assert.equal(canonicalDelete.status, 'success');
  assert.equal(canonical.signatures.getLastRow(), 1);

  const reordered = prepare(
    ['Firma', 'Tecnico'],
    ['signature-data', 'Ana Técnica']
  );

  const reorderedSignature = reordered.env.context.handleGetTechnicianSignature({ tecnico: 'Ana Técnica' });
  assert.equal(reorderedSignature.status, 'success');
  assert.equal(reorderedSignature.firma, null);

  const reorderedList = reordered.env.context.handleGetSavedSignatures();
  assert.equal(reorderedList.status, 'success');
  assert.equal(reorderedList.data[0], 'signature-data');

  const reorderedDelete = reordered.env.context.handleDeleteTechnicianSignature({ tecnico: 'Ana Técnica' });
  assert.equal(reorderedDelete.status, 'error');
  assert.equal(reordered.signatures.getLastRow(), 2);
});
