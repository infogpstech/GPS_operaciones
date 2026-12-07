const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');

function createCapacityEnvironment(technicians = [], unavailability = []) {
  const env = createAppsScriptEnvironment(core);
  const techSheet = env.gos.insertSheet('Tecnicos');
  techSheet.appendRow(['ID', 'Nombre', 'Lat', 'Lng', 'UltimaAct', 'Sector']);
  technicians.forEach(row => techSheet.appendRow(row));

  const unavailableSheet = env.gos.insertSheet('Indisponibilidad');
  unavailableSheet.appendRow([
    'ID', 'Técnico', 'Fecha Inicio', 'Fecha Fin',
    'Es Parcial', 'Hora Retorno', 'División', 'Estado'
  ]);
  unavailability.forEach(row => unavailableSheet.appendRow(row));
  return env;
}

test('DATA-169 capacity: an empty technician catalog returns zero, never a fictitious default', () => {
  const env = createCapacityEnvironment();
  const result = env.context.handleGetDivisionTechniciansCount({ sector: 'Sector Nuevo' });
  assert.equal(result.status, 'success');
  assert.equal(result.count, 0);
});

test('DATA-169 capacity: a sector without registered technicians returns zero', () => {
  const env = createCapacityEnvironment([
    ['T-001', 'Técnico A', '', '', '', 'Sector Existente']
  ]);
  const result = env.context.handleGetDivisionTechniciansCount({ sector: 'Sector Nuevo' });
  assert.equal(result.status, 'success');
  assert.equal(result.count, 0);
});

test('DATA-169 capacity: all technicians unavailable for the requested slot returns zero', () => {
  const env = createCapacityEnvironment(
    [['T-001', 'Técnico A', '', '', '', 'Sector A']],
    [['I-001', 'Técnico A', '2026-12-08', '2026-12-08', 'No', '', 'Sector A', 'Activo']]
  );
  const result = env.context.handleGetDivisionTechniciansCount({
    sector: 'Sector A',
    date: '2026-12-08',
    slot: '08:00 - 10:00'
  });
  assert.equal(result.status, 'success');
  assert.equal(result.count, 0);
});

test('DATA-169 capacity: an available technician contributes exactly one slot', () => {
  const env = createCapacityEnvironment([
    ['T-001', 'Técnico A', '', '', '', 'Sector A'],
    ['T-002', 'Técnico B', '', '', '', 'Sector A']
  ]);
  const result = env.context.handleGetDivisionTechniciansCount({
    sector: 'Sector A',
    date: '2026-12-08',
    slot: '08:00 - 10:00'
  });
  assert.equal(result.status, 'success');
  assert.equal(result.count, 2);
});

test('DATA-169 frontend: capacity fallbacks do not invent four technicians or one available slot', () => {
  assert.doesNotMatch(main, /let maxTechCount = 4/);
  assert.doesNotMatch(main, /techCountRes\.count \|\| 4/);
});

test('DATA-169 capacity: the frontend does not substitute a default sector when the profile has none', () => {
  assert.doesNotMatch(main, /const sector = AppState\.user\?\.Sector \|\| ['"]San Pedro Sula['"]/);
  assert.match(main, /const sector = AppState\.user\?\.Sector \|\| ''/);
});
