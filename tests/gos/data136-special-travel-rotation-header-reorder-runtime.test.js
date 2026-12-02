const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(technicianHeaders, technicianRows, historyHeaders, historyRows) {
  const env = createAppsScriptEnvironment(core);
  const technicians = env.gos.insertSheet('Tecnicos');
  technicians.appendRow(technicianHeaders);
  technicianRows.forEach(row => technicians.appendRow(row));

  const history = env.gos.insertSheet('Historial_Viajes_Especiales');
  history.appendRow(historyHeaders);
  historyRows.forEach(row => history.appendRow(row));
  return env;
}

function assertRotation(result) {
  assert.equal(result.status, 'success');
  assert.equal(result.moto.lastAssigned, 'Ana');
  assert.equal(result.moto.nextEligible, 'Beto');
  assert.equal(result.moto.counts.Ana, 1);
  assert.equal(result.moto.counts.Beto, 0);
  assert.equal(result.largo.lastAssigned, 'Beto');
  assert.equal(result.largo.nextEligible, 'Ana');
  assert.equal(result.largo.counts.Ana, 0);
  assert.equal(result.largo.counts.Beto, 1);
}

test('DATA-136 runtime: special travel rotation resolves technician and history headers', () => {
  const canonical = prepare(
    ['Nombre', 'Sector', 'Estado'],
    [
      ['Ana', 'Norte', 'Activo'],
      ['Beto', 'Norte', 'Activo']
    ],
    ['ID', 'Fecha', 'Técnico', 'Tipo Viaje', 'Destino', 'OrdenID'],
    [
      ['HVE-136-1', '2026-12-01', 'Ana', 'Viaje en moto', 'Zona A', 'OI-136-1'],
      ['HVE-136-2', '2026-12-02', 'Beto', 'Viaje largo', 'Zona B', 'OI-136-2']
    ]
  );
  assertRotation(canonical.context.handleGetSpecialTravelHistory({ division: 'Norte' }));

  const reordered = prepare(
    ['Estado', 'Nombre', 'Sector'],
    [
      ['Activo', 'Ana', 'Norte'],
      ['Activo', 'Beto', 'Norte']
    ],
    ['Tipo Viaje', 'Técnico', 'Fecha', 'OrdenID', 'Destino', 'ID'],
    [
      ['Viaje en moto', 'Ana', '2026-12-01', 'OI-136-1', 'Zona A', 'HVE-136-1'],
      ['Viaje largo', 'Beto', '2026-12-02', 'OI-136-2', 'Zona B', 'HVE-136-2']
    ]
  );
  assertRotation(reordered.context.handleGetSpecialTravelHistory({ division: 'Norte' }));
});
