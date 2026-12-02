const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

function prepare(headers, rows) {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(headers);
  rows.forEach(row => config.appendRow(row));

  const alternateRoot = new env.rootFolder.constructor('alternate-root');
  const requestedIds = [];
  env.context.DriveApp.getFolderById = (id) => {
    requestedIds.push(id);
    if (id === 'DRIVE_TEST') return env.rootFolder;
    if (id === 'DRIVE_ALT') return alternateRoot;
    throw new Error('Unexpected Drive destination: ' + id);
  };

  return { env, config, alternateRoot, requestedIds };
}

function runIndirectConsumers(headers, rows) {
  const fixture = prepare(headers, rows);
  const agenda = fixture.env.context.handleGetAgendaConfig();
  const folder = fixture.env.context.handleGetOrCreateOrderFolder({
    orderId: 'OI-144-A',
    cliente: 'Cliente sintético DATA-144'
  });
  return { ...fixture, agenda, folder };
}

test('DATA-144: indirect system-config consumers read semantic values with canonical and reordered headers', () => {
  const canonical = runIndirectConsumers(
    ['Categoría', 'Clave', 'Valor', 'Estado'],
    [
      ['Agenda', 'HoraTurno', '09:00', 'Activo'],
      ['Agenda', 'CantidadTecnicos', '6', 'Activo'],
      ['Sistema', 'RootFolderId', 'DRIVE_ALT', 'Activo']
    ]
  );

  const reordered = runIndirectConsumers(
    ['Valor', 'Estado', 'Clave', 'Categoría'],
    [
      ['09:00', 'Activo', 'HoraTurno', 'Agenda'],
      ['6', 'Activo', 'CantidadTecnicos', 'Agenda'],
      ['DRIVE_ALT', 'Activo', 'RootFolderId', 'Sistema']
    ]
  );

  for (const result of [canonical, reordered]) {
    assert.equal(result.agenda.status, 'success');
    assert.deepEqual(JSON.parse(JSON.stringify(result.agenda.data)), {
      turnos: ['09:00'],
      cantidadTecnicos: 6
    });
    assert.equal(result.folder.status, 'success');
    assert.ok(result.requestedIds.includes('DRIVE_ALT'));
    assert.equal(result.alternateRoot.getFoldersByName('2026').hasNext(), true);
  }
});
