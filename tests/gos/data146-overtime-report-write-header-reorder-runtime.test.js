const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(reportHeaders) {
  const env = createAppsScriptEnvironment(core);
  env.context.getUserRole = () => 'Desarrollador';
  env.context.handleGetUserSector = () => ({ sector: 'Norte' });

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Técnico Asignado', 'Sector']);
  orders.appendRow(['OI-146-A', 'Ana', 'Norte']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(['Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones']);
  history.appendRow(['2026-12-01', '17:00', 'OI-146-A', 'Pendiente', 'Instalando', 'Sistema', 'inicio']);
  history.appendRow(['2026-12-01', '19:00', 'OI-146-A', 'Instalando', 'Finalizada', 'Sistema', 'fin']);

  const report = env.gos.insertSheet('Reporte_Horas_Extras');
  report.appendRow(reportHeaders);
  const result = env.context.handleGetOvertimeReport({
    monthStr: '2026-12',
    requestorUsername: 'admin'
  });

  return { result, report };
}

function valueByHeader(report, headers, rowIndex, header) {
  return report.rows[rowIndex][headers.indexOf(header)];
}

test('DATA-146: overtime report persistence writes fields by physical position when report headers are reordered', () => {
  const canonicalHeaders = ['Mes', 'Técnico', 'Horas Extras', 'Fecha Generación'];
  const canonical = prepare(canonicalHeaders);

  assert.equal(canonical.result.status, 'success');
  assert.equal(canonical.result.data.length, 1);
  assert.equal(canonical.result.data[0].tecnico, 'Ana');
  assert.equal(canonical.result.data[0].horas_extras, 2);
  assert.equal(canonical.report.getLastRow(), 2);
  assert.equal(valueByHeader(canonical.report, canonicalHeaders, 1, 'Mes'), '2026-12');
  assert.equal(valueByHeader(canonical.report, canonicalHeaders, 1, 'Técnico'), 'Ana');
  assert.equal(valueByHeader(canonical.report, canonicalHeaders, 1, 'Horas Extras'), 2);
  assert.ok(valueByHeader(canonical.report, canonicalHeaders, 1, 'Fecha Generación'));

  const reorderedHeaders = ['Mes', 'Horas Extras', 'Técnico', 'Fecha Generación'];
  const reordered = prepare(reorderedHeaders);

  assert.equal(reordered.result.status, 'success');
  assert.equal(reordered.result.data.length, 1);
  assert.equal(reordered.report.getLastRow(), 2);
  assert.equal(valueByHeader(reordered.report, reorderedHeaders, 1, 'Mes'), '2026-12');
  assert.equal(valueByHeader(reordered.report, reorderedHeaders, 1, 'Técnico'), 2);
  assert.equal(valueByHeader(reordered.report, reorderedHeaders, 1, 'Horas Extras'), 'Ana');
  assert.ok(valueByHeader(reordered.report, reorderedHeaders, 1, 'Fecha Generación'));

  const dateFirstHeaders = ['Fecha Generación', 'Mes', 'Técnico', 'Horas Extras'];
  const dateFirst = prepare(dateFirstHeaders);

  assert.equal(dateFirst.result.status, 'success');
  assert.equal(dateFirst.result.data.length, 1);
  assert.equal(dateFirst.report.getLastRow(), 2);
  assert.equal(valueByHeader(dateFirst.report, dateFirstHeaders, 1, 'Fecha Generación'), '2026-12');
  assert.equal(valueByHeader(dateFirst.report, dateFirstHeaders, 1, 'Mes'), 'Ana');
  assert.equal(valueByHeader(dateFirst.report, dateFirstHeaders, 1, 'Técnico'), 2);
  assert.ok(valueByHeader(dateFirst.report, dateFirstHeaders, 1, 'Horas Extras'));
});
