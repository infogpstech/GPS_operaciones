const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function runReport(historyHeaders, historyRows) {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'username', 'password', 'privilegios']);
  users.appendRow([1, 'admin-data116', 'hash', 'administrador']);

  const orders = env.context.findOrCreateSheet('Ordenes', [
    'ID', 'Técnico Asignado', 'Sector'
  ]);
  orders.appendRow(['OI-116-A', 'Tecnico-A', 'Sector A']);

  const history = env.context.findOrCreateSheet('Historial_Estados', historyHeaders);
  historyRows.forEach((row) => history.appendRow(row));

  const output = env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getOvertimeReport',
        payload: { monthStr: '2026-12', requestorUsername: 'admin-data116' }
      })
    }
  });
  return JSON.parse(output.getContent());
}

test('DATA-116 runtime: overtime report depends on positional Historial_Estados columns after header reorder', () => {
  const canonical = runReport(
    ['Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones'],
    [
      ['2026-12-01', '17:30', 'OI-116-A', 'Pendiente', 'Instalando', 'admin-data116', ''],
      ['2026-12-01', '18:30', 'OI-116-A', 'Instalando', 'Finalizada', 'admin-data116', '']
    ]
  );
  const reordered = runReport(
    ['Estado Nuevo', 'Usuario', 'OrdenID', 'Fecha', 'Estado Anterior', 'Hora', 'Observaciones'],
    [
      ['Instalando', 'admin-data116', 'OI-116-A', '2026-12-01', 'Pendiente', '17:30', ''],
      ['Finalizada', 'admin-data116', 'OI-116-A', '2026-12-01', 'Instalando', '18:30', '']
    ]
  );

  assert.equal(canonical.status, 'success');
  assert.equal(canonical.data.length, 1);
  assert.equal(canonical.data[0].tecnico, 'Tecnico-A');
  assert.equal(canonical.data[0].horas_extras, 1);
  assert.equal(reordered.status, 'success');
  assert.deepEqual(reordered.data, []);
});
