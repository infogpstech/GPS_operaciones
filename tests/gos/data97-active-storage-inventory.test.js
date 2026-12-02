const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const core = read('services/gos/gos-core.js');
const main = read('main.js');
const schema = read('schema_registry_preliminar_GOS_F33_2026-12-01.md');

const activeFiles = [
  'main.js',
  'services/gos/gos-core.js',
  'services/gos/despachador.js',
  'Utilidades/api-config.js',
  'Utilidades/helpers.js',
  'Motores de negocio/agenda.js',
  'Motores de negocio/autenticacion.js',
  'Motores de negocio/busqueda.js',
  'Motores de negocio/consultas.js',
  'Motores de negocio/despachador.js',
  'Motores de negocio/planificacion.js',
  'Motores de negocio/reportes.js',
  'Motores de negocio/sincronizacion.js',
  'index.html',
  'portal.html',
  'Interfaces/HTML/portal.html',
  'migracion.html',
  'service-worker.js'
];

test('DATA-97 static inventory: only the GOS core directly accesses storage APIs', () => {
  const storageApi = /\b(?:SpreadsheetApp|DriveApp|PropertiesService|LockService)\b/;
  const directAccess = activeFiles.filter((file) => storageApi.test(read(file)));
  assert.deepEqual(directAccess, ['services/gos/gos-core.js']);

  const activeSource = activeFiles.map(read).join('\n');
  assert.doesNotMatch(activeSource, /(?:from\s+|require\s*\()\s*['"][^'"]*(?:services\/GPSpedia\/catalog\.js|Legacy\/)/);
  assert.match(read('services/GPSpedia/catalog.js'), /SpreadsheetApp/);
  assert.match(read('Legacy/catalog/catalog.js'), /(?:SpreadsheetApp|DriveApp)/);
});

test('DATA-97 static inventory: dynamic sheet call sites reconcile to SchemaRegistry', () => {
  const initMatch = core.match(/function initializeSystem\(\)\s*\{\s*const config\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(initMatch, 'initializeSystem config must remain statically auditable');
  const initialized = [...initMatch[1].matchAll(/\{\s*sheet:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.equal(initialized.length, 17);

  const literalNames = [...core.matchAll(/(?:findOrCreateSheet|getSheetByName|insertSheet)\s*\(\s*['"`]([^'"`]+)['"`]/g)]
    .map((m) => m[1]);
  const localLiteral = new Set(literalNames.filter((name) => name !== 'Users'));
  assert.equal(localLiteral.size, 24);

  const logTargets = [...core.matchAll(/logToSheet\s*\(\s*['"`]([^'"`]+)['"`]/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(logTargets)].sort(), ['Auditoria', 'Logs']);

  const backupMatch = core.match(/const sheetsToBackup\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(backupMatch, 'BackupManager table list must remain fixed');
  const backupNames = [...backupMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
  assert.equal(backupNames.length, 10);
  assert.equal([...core.matchAll(/Database\.getTableValues\s*\(/g)].length, 1);

  const expectedLocal = new Set([...initialized, ...localLiteral, ...logTargets].filter((name) => name !== 'Usuarios'));
  assert.equal(expectedLocal.size, 27);
  const start = schema.indexOf('## Registro de 28 tablas actuales');
  const end = schema.indexOf('## Entidades candidatas', start);
  assert.ok(start >= 0 && end > start);
  const registryBlock = schema.slice(start, end);
  const rows = registryBlock.split('\n').filter((line) => line.startsWith('|') && !/^\|\s*-/.test(line));
  const registryNames = rows.slice(1).map((line) => line.split('|')[1].trim());
  assert.equal(registryNames.length, 28);
  const registeredLocal = new Set(registryNames.filter((name) => name !== 'Users (hoja GPSPEDIA externa)'));
  assert.deepEqual([...expectedLocal].sort(), [...registeredLocal].sort());
  assert.match(schema, /Usuarios \(hoja local GOS\)/);
});

test('DATA-97 static inventory: external Users writes and legacy server role lookups conflict with current GOS policy', () => {
  const instructions = read('Instrucciones.md');
  const readme = read('README.MD');
  const userGetter = core.slice(core.indexOf('function getGpsPediaUsersSheet'), core.indexOf('function ', core.indexOf('function getGpsPediaUsersSheet') + 12));
  assert.match(userGetter, /SpreadsheetApp\.openById/);
  const createStart = core.indexOf('function handleCreateUser(');
  const createEnd = core.indexOf('function handleUpdateUser(', createStart);
  const create = core.slice(createStart, createEnd);
  const updateStart = core.indexOf('function handleUpdateUser(');
  const updateEnd = core.indexOf('function handleDeleteUser(', updateStart);
  const update = core.slice(updateStart, updateEnd);
  const remove = core.slice(core.indexOf('function handleDeleteUser'), core.indexOf('function handleVerifyPassword'));
  const changePassword = core.slice(core.indexOf('function handleChangePassword'), core.indexOf('function ', core.indexOf('function handleChangePassword') + 12));
  assert.match(create, /appendRow/);
  assert.match(update, /setValue/);
  assert.match(remove, /deleteRow/);
  assert.match(changePassword, /setValue/);
  for (const action of ['getUsersList', 'createUser', 'updateUser', 'deleteUser', 'verifyPassword', 'changePassword', 'getOvertimeReport']) {
    assert.ok(main.includes(action), `main.js must expose/consume ${action}`);
  }
  assert.match(instructions, /no deben gestionar sesiones, autenticar usuarios, validar roles/i);
  assert.match(readme, /AUTH,\s*WRITE,\s*USERS\s+y\s+FEEDBACK heredados no deben convertirse en dependencias de escritura de GOS/i);

  const roleLookupStart = core.indexOf('function getUserRole(');
  const roleLookupEnd = core.indexOf('function handleCreateUser(', roleLookupStart);
  const roleLookup = core.slice(roleLookupStart, roleLookupEnd);
  assert.match(roleLookup, /getGpsPediaUsersSheet\(\)/);
  assert.match(roleLookup, /data\[i\]\[3\]/);
  assert.match(create, /getUserRole\(requestorUsername\)/);
  assert.match(update, /getUserRole\(requestorUsername\)/);
  assert.match(remove, /getUserRole\(requestorUsername\)/);

  const overtimeStart = core.indexOf('function handleGetOvertimeReport(');
  const overtimeEnd = core.indexOf('\nfunction ', overtimeStart + 12);
  const overtime = core.slice(overtimeStart, overtimeEnd < 0 ? undefined : overtimeEnd);
  assert.match(overtime, /getUserRole\(requestorUsername\)/);
  assert.match(overtime, /if\s*\(!isJefe\s*&&\s*!isDev\)/);
});
