const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('DATA-106 runtime: statistics aggregate different zones and services under the same four-field key', () => {
  const env = createAppsScriptEnvironment(core);

  const first = env.context.handleUpdateStatistics({
    marca: 'Marca sintética',
    modelo: 'Modelo sintético',
    tecnico: 'Tecnico-A',
    tipoTrabajo: 'Instalación',
    tiempoMinutos: 60,
    zona: 'Zona A',
    servicio: 'Básico'
  });
  const second = env.context.handleUpdateStatistics({
    marca: 'Marca sintética',
    modelo: 'Modelo sintético',
    tecnico: 'Tecnico-A',
    tipoTrabajo: 'Instalación',
    tiempoMinutos: 90,
    zona: 'Zona B',
    servicio: 'Full'
  });

  const statistics = env.gos.getSheetByName('Estadisticas');
  assert.equal(first.status, 'success');
  assert.equal(second.status, 'success');
  assert.deepEqual(statistics.rows[0], [
    'Marca', 'Modelo', 'Técnico', 'Tipo Trabajo',
    'Cantidad', 'Promedio', 'Última Act', 'Zona', 'Servicio'
  ]);
  assert.equal(statistics.getLastRow(), 2);
  assert.equal(statistics.rows[1][4], 2);
  assert.equal(statistics.rows[1][5], 75);
  assert.equal(statistics.rows[1][7], 'Zona A');
  assert.equal(statistics.rows[1][8], 'Básico');
});
