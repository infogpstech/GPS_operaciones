const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(reportHeaders, reportRow) {
  const env = createAppsScriptEnvironment(core);
  env.context.getUserRole = () => 'Desarrollador';
  env.context.handleGetUserSector = () => ({ sector: 'Norte' });

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Técnico Asignado', 'Sector']);
  orders.appendRow(['OI-130-A', 'Ana', 'Norte']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(['Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones']);
  history.appendRow(['2026-12-01', '17:00', 'OI-130-A', 'Pendiente', 'Instalando', 'Sistema', 'inicio']);
  history.appendRow(['2026-12-01', '19:00', 'OI-130-A', 'Instalando', 'Finalizada', 'Sistema', 'fin']);

  const report = env.gos.insertSheet('Reporte_Horas_Extras');
  report.appendRow(reportHeaders);
  report.appendRow(reportRow);
  return { env, report };
}

function generate(env) {
  return env.context.handleGetOvertimeReport({
    monthStr: '2026-12',
    requestorUsername: 'admin'
  });
}

test('DATA-130 runtime: overtime report deduplication depends on Mes remaining in column A', () => {
  const canonical = prepare(
    ['Mes', 'Técnico', 'Horas Extras', 'Fecha Generación'],
    ['2026-12', 'Ana', 2, '2026-12-02']
  );
  const canonicalResult = generate(canonical.env);
  assert.equal(canonicalResult.status, 'success');
  assert.equal(canonicalResult.data.length, 1);
  assert.equal(canonical.report.getLastRow(), 2);

  const reordered = prepare(
    ['Técnico', 'Mes', 'Horas Extras', 'Fecha Generación'],
    ['Ana', '2026-12', 2, '2026-12-02']
  );
  const reorderedResult = generate(reordered.env);
  assert.equal(reorderedResult.status, 'success');
  assert.equal(reorderedResult.data.length, 1);
  assert.equal(reordered.report.getLastRow(), 3);
  assert.equal(reordered.report.rows[2][0], '2026-12');
});
