const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const core = read('services/gos/gos-core.js');
const main = read('main.js');
const api = read('Utilidades/api-config.js');
const portal = read('Interfaces/HTML/portal.html');

test('baseline: doPost dispatcher has 50 unique actions', () => {
  const start = core.indexOf('function doPost(e)');
  assert.notEqual(start, -1, 'doPost must exist');
  const dispatcher = core.slice(start);
  const actions = [...dispatcher.matchAll(/case\s+['"]([^'"]+)['"]\s*:/g)].map((m) => m[1]);
  assert.equal(actions.length, 50);
  assert.equal(new Set(actions).size, 50);
});

test('baseline: initializer declares 17 tables', () => {
  const start = core.indexOf('function initializeSystem()');
  const end = core.indexOf('function getHeaderMap', start);
  assert.ok(start >= 0 && end > start);
  const initializer = core.slice(start, end);
  const names = [...initializer.matchAll(/sheet:\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(names.length, 17);
  assert.equal(new Set(names).size, 17);
});

test('baseline: literal sheet calls reconcile to 28 resources', () => {
  const initStart = core.indexOf('function initializeSystem()');
  const initEnd = core.indexOf('function getHeaderMap', initStart);
  const initializer = core.slice(initStart, initEnd);
  const initialized = new Set([...initializer.matchAll(/sheet:\s*"([^"]+)"/g)].map((m) => m[1]));
  const called = new Set([...core.matchAll(/findOrCreateSheet\(\s*"([^"]+)"/g)].map((m) => m[1]));
  assert.equal(called.size, 24);
  assert.equal([...initialized].filter((name) => called.has(name)).length, 13);
  assert.equal(new Set([...initialized, ...called]).size, 28);
});

test('baseline: main.js has 106 innerHTML assignment sinks to classify', () => {
  const sinks = [...main.matchAll(/\.innerHTML\s*(?:\+?=)/g)];
  assert.equal(sinks.length, 106);
});

const unconsumedActions = [
  'updateOTConfig', 'deleteTechnicianSignature', 'getOTDetails', 'getSavedSignatures',
  'getTechnicalConsultation', 'getSpecialTravelHistory', 'generateBackup',
  'initializeSystem', 'getAgendaConfig', 'updateStatistics', 'archiveOldOrders',
  'updateUserSector'
];
const frontendFiles = [
  'main.js', 'index.html', 'portal.html', 'Interfaces/HTML/portal.html',
  'Motores de negocio/agenda.js', 'Motores de negocio/autenticacion.js',
  'Motores de negocio/busqueda.js', 'Motores de negocio/consultas.js',
  'Motores de negocio/despachador.js', 'Motores de negocio/planificacion.js',
  'Motores de negocio/reportes.js', 'Motores de negocio/sincronizacion.js',
  'Utilidades/api-config.js', 'Utilidades/helpers.js',
  'Legacy/auth/auth.js', 'Legacy/catalog/catalog.js', 'Legacy/feedback/feedback.js',
  'Legacy/gpspedia/auth.js', 'Legacy/gpspedia/main.js', 'Legacy/users/users.js',
  'Legacy/write/write.js'
];
const frontendSources = frontendFiles.map(read).join('\\n');
const unconsumedAudit = read('auditoria_acciones_sin_consumidor_GOS_F33_2026-12-01.md');

test('baseline: twelve backend actions have no literal reference in the scanned frontend tree', () => {
  for (const action of unconsumedActions) {
    assert.equal(frontendSources.includes(action), false, action + ' now appears in a frontend file; update the consumer audit');
    assert.equal(unconsumedAudit.includes('`' + action + '`'), true, action + ' must remain classified in the audit');
  }
});
test('baseline policy conformance: routeAction sends only action and payload', () => {
  assert.match(api, /body:\s*JSON\.stringify\(\{\s*action,\s*payload\s*\}\)/);
  assert.doesNotMatch(api, /sessionContext|signedContext|authContext/);
});

test('baseline risk marker: GOS core still opens the external Users sheet', () => {
  assert.match(core, /SpreadsheetApp\.openById\(GPSPEDIA_SPREADSHEET_ID\)\.getSheetByName\("Users"\)/);
});

test('baseline risk marker: local Usuarios is accessed without declared headers', () => {
  assert.match(core, /findOrCreateSheet\("Usuarios"\)/);
  assert.doesNotMatch(core, /findOrCreateSheet\("Usuarios",\s*\[/);
});

test('baseline risk marker: changePassword permits omission of currentPassword', () => {
  assert.match(core, /if\s*\(currentPassword\s*&&\s*!verifyPassword\(currentPassword/);
});

test('baseline risk marker: verifyPassword accepts a plaintext fallback', () => {
  assert.match(core, /inputPassword\.toString\(\)\s*===\s*storedPassword\.toString\(\)/);
});

test('baseline: no installable Apps Script trigger declaration is versioned in GOS core', () => {
  assert.doesNotMatch(core, /ScriptApp\.newTrigger|newTrigger\s*\(|timeBased\s*\(/);
});


test('baseline policy conformance: dispatcher does not validate a trusted session before dispatch', () => {
  const start = core.indexOf('function doPost(e)');
  const dispatcher = core.slice(start);
  const switchIndex = dispatcher.indexOf('switch (request.action)');
  assert.ok(switchIndex > 0);
  const beforeDispatch = dispatcher.slice(0, switchIndex);
  assert.doesNotMatch(beforeDispatch, /verifySignedContext|validateSessionContext|authorizeAction/);
});

test('baseline risk guard: only getTechnicalConsultation is excluded from ScriptLock', () => {
  const start = core.indexOf('function doPost(e)');
  const end = core.indexOf('function calculateEstimatedDuration', start);
  assert.ok(start >= 0 && end > start);
  const doPost = core.slice(start, end);
  assert.match(doPost, /if\s*\(\s*request\.action\s*!==\s*'getTechnicalConsultation'\s*\)\s*\{/);
  const exclusions = [...doPost.matchAll(/request\.action\s*!==/g)];
  assert.equal(exclusions.length, 1, 'review every additional action excluded from the global lock');
});


const data42ContractDraft = read('propuesta_identidad_relaciones_GOS_DATA42_2026-12-01.md');
test('documentation contract: DATA-42 draft lists every inventoried GOS resource and preserves approval gates', () => {
  const resources = [
    'Roles', 'Estados', 'Prioridades', 'TiposTrabajo', 'Servicios', 'Turnos', 'Permisos',
    'Auditoria', 'Logs', 'Sectores', 'Usuarios_Sectores', 'RecepcionVehiculos',
    'UbicacionesGuardadas', 'Indisponibilidad', 'Ordenes_Trabajo', 'Firmas_Tecnicos',
    'Historial_Viajes_Especiales', 'Configuracion', 'Ordenes', 'Historial_Estados',
    'Tecnicos', 'Estadisticas', 'Ordenes_Archivo', 'Notificaciones', 'Clientes',
    'Reporte_Horas_Extras', 'Usuarios local GOS', 'Log_Rendimiento'
  ];
  for (const resource of resources) assert.ok(data42ContractDraft.includes(resource), resource + ' must be included in the DATA-42 draft');
  for (const gate of ['NO APROBADA', 'NO IMPLEMENTADA', 'no se consultó Spreadsheet', 'no se ejecuta bootstrap']) {
    assert.ok(data42ContractDraft.includes(gate), gate + ' must remain explicit');
  }
});
