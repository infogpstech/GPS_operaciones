const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createAppsScriptEnvironment } = require('./mocks/apps-script');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');

test('runtime characterization: initializeSystem creates 17 sheets and seeds idempotently', () => {
  const env = createAppsScriptEnvironment(core);
  const first = env.context.initializeSystem();
  assert.equal(first.status, 'success');
  assert.equal(env.gos.getSheets().length, 17);
  const before = Object.fromEntries(env.gos.getSheets().map((sheet) => [sheet.name, sheet.getLastRow()]));
  const second = env.context.initializeSystem();
  assert.equal(second.status, 'success');
  const after = Object.fromEntries(env.gos.getSheets().map((sheet) => [sheet.name, sheet.getLastRow()]));
  assert.deepEqual(after, before);
  assert.equal(env.gos.getSheetByName('Sectores').getLastRow(), 6);
  assert.equal(env.gos.getSheetByName('Usuarios_Sectores').getLastRow(), 4);
  assert.equal(env.gos.getSheetByName('TiposTrabajo').getLastRow(), 7);
});

test('runtime characterization: existing incomplete sheet is not repaired by findOrCreateSheet', () => {
  const env = createAppsScriptEnvironment(core);
  const sheet = env.gos.insertSheet('Estados');
  sheet.appendRow(['ID', 'Nombre']);
  env.context.findOrCreateSheet('Estados', ['ID', 'Nombre', 'Color', 'Estado']);
  assert.deepEqual(sheet.rows[0], ['ID', 'Nombre']);
});

test('runtime characterization: duplicate headers silently map to the last column', () => {
  const env = createAppsScriptEnvironment(core);
  const sheet = env.gos.insertSheet('DuplicateHeaders');
  sheet.appendRow(['ID', 'ID', 'Nombre']);
  const map = env.context.getHeaderMap(sheet);
  assert.equal(map.ID, 2);
});

test('runtime characterization: populated Configuracion skips missing system tables', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.context.findOrCreateSheet('Configuracion', ['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'RootFolderId', 'DRIVE_TEST', 'Activo']);
  const result = env.context.handleGetSystemConfig();
  assert.equal(result.status, 'success');
  assert.equal(env.gos.getSheetByName('Sectores'), null);
});

test('runtime characterization: getNextId does not check collisions in target entities', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.context.findOrCreateSheet('Configuracion', ['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'Counter_TST', 0, 'Activo']);
  const target = env.context.findOrCreateSheet('TestIds', ['ID']);
  const year = new Date().getFullYear();
  target.appendRow(['TST-' + year + '-000001']);
  const generated = env.context.getNextId('TST');
  assert.equal(generated, target.rows[1][0]);
});

test('runtime characterization: saveOTDetails accepts any existing OT header', () => {
  const env = createAppsScriptEnvironment(core);
  const sheet = env.context.findOrCreateSheet('Ordenes_Trabajo', ['ID', 'OI_ID', 'Estado', 'Info_Interna']);
  sheet.appendRow(['OT-1', 'OI-1', 'Recepción', '']);
  const result = env.context.handleSaveOTDetails({
    otId: 'OT-1',
    updates: { Info_Interna: 'dato interno', Estado: 'Finalizada' }
  });
  assert.equal(result.status, 'success');
  assert.equal(sheet.rows[1][3], 'dato interno');
  assert.equal(sheet.rows[1][2], 'Finalizada');
});

test('runtime characterization: changePassword accepts no currentPassword', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'Username', 'Password', 'Role', 'Phone', 'Email', 'FullName', 'Reserved']);
  users.appendRow([1, 'alice', 'legacy-hash', 'Tecnico', '', '', 'Alice', '']);
  const result = env.context.handleChangePassword({ username: 'alice', newPassword: 'new-password' });
  assert.equal(result.status, 'success');
  assert.notEqual(users.rows[1][2], 'legacy-hash');
});

test('runtime characterization: verifyPassword accepts a plaintext stored value', () => {
  const env = createAppsScriptEnvironment(core);
  assert.equal(env.context.verifyPassword('plain-secret', 'plain-secret'), true);
});

test('runtime characterization: BackupManager writes only ten of the 28 inventoried resources', () => {
  const env = createAppsScriptEnvironment(core);
  const request = { postData: { contents: JSON.stringify({ action: 'generateBackup', payload: {} }) } };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  assert.equal(response.status, 'success');
  const backupFolder = env.rootFolder.getFoldersByName('Backups').next();
  assert.equal(backupFolder.files.length, 1);
  const backup = JSON.parse(backupFolder.files[0].content);
  assert.equal(Object.keys(backup.data).length, 10);
});

test('runtime isolation: SpreadsheetApp.openById rejects unknown spreadsheet IDs', () => {
  const env = createAppsScriptEnvironment(core);
  assert.throws(() => env.context.SpreadsheetApp.openById('UNAUTHORIZED_TEST_ID'), /Unexpected Spreadsheet destination/);
  assert.equal(env.context.SpreadsheetApp.openById('GOS_TEST'), env.gos);
  assert.equal(env.context.SpreadsheetApp.openById('LEGACY_USERS_TEST'), env.users);
});


test('runtime characterization: unlockSlot removes a reservation using date/slot only, without owner validation', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'Fecha', 'Hora', 'Estado']);
  orders.appendRow(['LOCK-2026-12-02-08:00-alice', '2026-12-02', '08:00', 'Reservando']);
  const result = env.context.handleUnlockSlot({ date: '2026-12-02', slot: '08:00' });
  assert.equal(result.status, 'success');
  assert.equal(orders.getLastRow(), 1);
});


test('runtime characterization: doPost acquires and releases ScriptLock for unsupported actions', () => {
  const env = createAppsScriptEnvironment(core);
  const request = { postData: { contents: JSON.stringify({ action: 'unsupportedSyntheticAction', payload: {} }) } };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  assert.equal(response.status, 'error');
  assert.equal(response.message, 'Acción no soportada');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});


test('runtime characterization: lockSlot empty fixture returns success and releases ScriptLock', () => {
  const env = createAppsScriptEnvironment(core);
  const request = { postData: { contents: JSON.stringify({ action: 'lockSlot', payload: { date: '2026-12-02', slot: '08:00', username: 'synthetic-user' } }) } };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  assert.equal(response.status, 'success');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
  assert.deepEqual(env.lockState.waitTimeouts, [10000]);
});

test('runtime characterization: doPost stops dispatch when ScriptLock acquisition fails', () => {
  const env = createAppsScriptEnvironment(core, { lockWaitError: 'synthetic lock timeout' });
  const request = { postData: { contents: JSON.stringify({ action: 'lockSlot', payload: { date: '2026-12-02', slot: '08:00', username: 'synthetic-user' } }) } };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  assert.equal(response.status, 'error');
  assert.equal(response.message, 'synthetic lock timeout');
  assert.equal(env.lockState.waitAttempts, 1);
  assert.deepEqual(env.lockState.waitTimeouts, [10000]);
  assert.equal(env.lockState.acquired, 0);
  assert.equal(env.lockState.releaseAttempts, 0);
  assert.equal(env.lockState.released, 0);
  assert.equal(env.gos.getSheetByName('Ordenes'), null);
});

test('runtime characterization: doPost logs ScriptLock release failure without replacing handler response', () => {
  const env = createAppsScriptEnvironment(core, { lockReleaseError: 'synthetic release failure' });
  const request = { postData: { contents: JSON.stringify({ action: 'lockSlot', payload: { date: '2026-12-02', slot: '08:00', username: 'synthetic-user' } }) } };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  assert.equal(response.status, 'success');
  assert.equal(env.lockState.waitAttempts, 1);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.releaseAttempts, 1);
  assert.equal(env.lockState.released, 0);
  assert.ok(env.logs.some((entry) => entry[0] === 'error' && String(entry[1]).includes('Error al liberar LockService:')));
});

test('runtime characterization: doPost releases ScriptLock when a handler throws', () => {
  const env = createAppsScriptEnvironment(core);
  const request = { postData: { contents: JSON.stringify({ action: 'lockSlot' }) } };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  assert.equal(response.status, 'error');
  assert.match(response.message, /payload|undefined/i);
  assert.equal(env.lockState.waitAttempts, 1);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.releaseAttempts, 1);
  assert.equal(env.lockState.released, 1);
  assert.equal(env.gos.getSheetByName('Ordenes'), null);
});

test('runtime characterization: doPost does not attempt ScriptLock release when JSON parsing fails', () => {
  const env = createAppsScriptEnvironment(core);
  const output = env.context.doPost({ postData: { contents: '{' } });
  const response = JSON.parse(output.getContent());
  assert.equal(response.status, 'error');
  assert.equal(env.lockState.waitAttempts, 0);
  assert.deepEqual(env.lockState.waitTimeouts, []);
  assert.equal(env.lockState.acquired, 0);
  assert.equal(env.lockState.releaseAttempts, 0);
  assert.equal(env.lockState.released, 0);
});

test('runtime characterization: getTechnicalConsultation bypasses ScriptLock', () => {
  const env = createAppsScriptEnvironment(core);
  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'getTechnicalConsultation',
        payload: { categoria: 'Moto', marca: 'Marca de prueba', modelo: 'Modelo de prueba', detallesTecnicos: '' }
      })
    }
  };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  assert.equal(response.status, 'success');
  assert.equal(response.data.apagadoRemoto, 'Sí');
  assert.equal(response.data.microfono, 'Sí');
  assert.equal(response.data.apertura, 'No');
  assert.equal(response.data.botonPanico, 'No');
  assert.equal(env.lockState.waitAttempts, 0);
  assert.equal(env.lockState.acquired, 0);
  assert.equal(env.lockState.releaseAttempts, 0);
  assert.equal(env.lockState.released, 0);
});

test('runtime characterization: initializeSystem leaves a partial bootstrap after a sheet creation failure', () => {
  const env = createAppsScriptEnvironment(core);
  const originalInsertSheet = env.gos.insertSheet.bind(env.gos);
  env.gos.insertSheet = (name) => {
    if (name === 'Prioridades') throw new Error('synthetic sheet creation failure');
    return originalInsertSheet(name);
  };

  assert.throws(() => env.context.initializeSystem(), /synthetic sheet creation failure/);
  assert.deepEqual(env.gos.getSheets().map((sheet) => sheet.name), ['Roles', 'Estados']);

  env.gos.insertSheet = originalInsertSheet;
  const retry = env.context.initializeSystem();
  assert.equal(retry.status, 'success');
  assert.equal(env.gos.getSheets().length, 17);
  assert.equal(new Set(env.gos.getSheets().map((sheet) => sheet.name)).size, 17);
});

test('runtime characterization: initializeSystem does not repair existing malformed sheet headers', () => {
  const env = createAppsScriptEnvironment(core);
  const sectors = env.gos.insertSheet('Sectores');
  sectors.appendRow(['legacy_key', 'wrong_header']);

  const result = env.context.initializeSystem();
  assert.equal(result.status, 'success');
  assert.deepEqual(sectors.getRange(1, 1, 1, 2).getValues(), [['legacy_key', 'wrong_header']]);
  assert.equal(sectors.getLastRow(), 6);
});

test('runtime characterization: initializeSystem retry skips incomplete sector seeds after partial append failure', () => {
  const env = createAppsScriptEnvironment(core);
  const originalInsertSheet = env.gos.insertSheet.bind(env.gos);
  env.gos.insertSheet = (name) => {
    const sheet = originalInsertSheet(name);
    if (name === 'Sectores') {
      const append = sheet.appendRow.bind(sheet);
      sheet.appendRow = (row) => {
        if (row[0] === 'SEC003') throw new Error('synthetic sector seed failure');
        return append(row);
      };
    }
    return sheet;
  };

  assert.throws(() => env.context.initializeSystem(), /synthetic sector seed failure/);
  const sectors = env.gos.getSheetByName('Sectores');
  assert.deepEqual(sectors.rows.slice(1), [
    ['SEC001', 'San Pedro Sula', 'Activo'],
    ['SEC002', 'Tegucigalpa', 'Activo']
  ]);

  env.gos.insertSheet = originalInsertSheet;
  const retry = env.context.initializeSystem();
  assert.equal(retry.status, 'success');
  assert.deepEqual(sectors.rows.slice(1), [
    ['SEC001', 'San Pedro Sula', 'Activo'],
    ['SEC002', 'Tegucigalpa', 'Activo']
  ]);
});

test('runtime characterization: getNextId repeats identifiers when Configuracion headers are incompatible', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Legacy', 'KeyName', 'CounterValue', 'Status']);

  const first = env.context.getNextId('TEST');
  const second = env.context.getNextId('TEST');
  assert.equal(first, second);
  assert.equal(config.getLastRow(), 3);
  assert.deepEqual(config.rows.slice(1).map((row) => row[2]), [1, 1]);
});

test('runtime characterization: getNextId updates only the first duplicate counter key', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'Counter_TEST', 4, 'Activo']);
  config.appendRow(['Sistema', 'Counter_TEST', 9, 'Activo']);

  const nextId = env.context.getNextId('TEST');
  assert.match(nextId, new RegExp('^TEST-' + new Date().getFullYear() + '-000005$'));
  assert.deepEqual(config.rows.slice(1).map((row) => row[2]), [5, 9]);
});

test('runtime characterization: getHeaderMap resolves duplicate column names to the last occurrence', () => {
  const env = createAppsScriptEnvironment(core);
  const sheet = env.gos.insertSheet('DuplicateHeaders');
  sheet.appendRow(['ID', 'Estado', 'Estado']);
  const headerMap = env.context.getHeaderMap(sheet);
  assert.equal(headerMap.ID, 1);
  assert.equal(headerMap.Estado, 3);
});

test('runtime characterization: getHeaderMap throws when a header cell is not a string', () => {
  const env = createAppsScriptEnvironment(core);
  const sheet = env.gos.insertSheet('NonStringHeader');
  sheet.appendRow(['ID', 7, 'Estado']);
  assert.throws(() => env.context.getHeaderMap(sheet), /trim/);
});

test('runtime characterization: initializeSystem inserts demonstration user-sector mappings into an empty sheet', () => {
  const env = createAppsScriptEnvironment(core);
  const result = env.context.initializeSystem();
  const mappings = env.gos.getSheetByName('Usuarios_Sectores');
  assert.equal(result.status, 'success');
  assert.deepEqual(mappings.rows.slice(1), [
    ['tecnico', 'San Pedro Sula', 'Activo'],
    ['tecnico_exterior', 'Tegucigalpa', 'Activo'],
    ['supervisor', 'La Ceiba', 'Activo']
  ]);
});

test('runtime characterization: repeated initializeSystem calls do not duplicate complete default catalogs', () => {
  const env = createAppsScriptEnvironment(core);
  assert.equal(env.context.initializeSystem().status, 'success');
  const names = ['Sectores', 'Usuarios_Sectores', 'TiposTrabajo', 'Estados', 'Prioridades', 'Servicios', 'Turnos'];
  const firstSnapshot = Object.fromEntries(names.map((name) => [
    name,
    env.gos.getSheetByName(name).rows.map((row) => [...row])
  ]));

  assert.equal(env.context.initializeSystem().status, 'success');
  for (const name of names) {
    assert.deepEqual(
      env.gos.getSheetByName(name).rows,
      firstSnapshot[name],
      'expected no duplicate seed rows in ' + name
    );
  }
});

test('runtime characterization: getSystemConfig skips bootstrap when Configuracion already contains parameters', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'ExistingFlag', 'enabled', 'Activo']);

  const result = env.context.handleGetSystemConfig();
  assert.equal(result.status, 'success');
  assert.equal(result.data.Sistema.ExistingFlag, 'enabled');
  assert.equal(env.gos.getSheetByName('Roles'), null);
  assert.equal(env.gos.getSheetByName('Sectores'), null);
});

test('runtime characterization: getSystemConfig does not retry bootstrap after configuration defaults persist through failure', () => {
  const env = createAppsScriptEnvironment(core);
  const originalInsertSheet = env.gos.insertSheet.bind(env.gos);
  env.gos.insertSheet = (name) => {
    if (name === 'Prioridades') throw new Error('synthetic bootstrap failure');
    return originalInsertSheet(name);
  };

  assert.throws(() => env.context.handleGetSystemConfig(), /synthetic bootstrap failure/);
  const config = env.gos.getSheetByName('Configuracion');
  assert.equal(config.getLastRow(), 9);
  assert.ok(env.gos.getSheetByName('Roles'));
  assert.ok(env.gos.getSheetByName('Estados'));
  assert.equal(env.gos.getSheetByName('Prioridades'), null);

  env.gos.insertSheet = originalInsertSheet;
  const retry = env.context.handleGetSystemConfig();
  assert.equal(retry.status, 'success');
  assert.equal(env.gos.getSheetByName('Prioridades'), null);
  assert.equal(env.gos.getSheetByName('Sectores'), null);
});

test('runtime characterization: getSystemConfig overwrites a falsy first duplicate value', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'MultiValue', '', 'Activo']);
  config.appendRow(['Sistema', 'MultiValue', 'second', 'Activo']);
  config.appendRow(['Sistema', 'ZeroValue', 0, 'Activo']);
  config.appendRow(['Sistema', 'ZeroValue', 2, 'Activo']);

  const result = env.context.handleGetSystemConfig();
  assert.equal(result.status, 'success');
  assert.equal(result.data.Sistema.MultiValue, 'second');
  assert.equal(result.data.Sistema.ZeroValue, 2);
});

test('runtime characterization: getSystemConfig excludes inactive configuration rows', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'EnabledValue', 'visible', 'Activo']);
  config.appendRow(['Sistema', 'DisabledValue', 'hidden', 'Inactivo']);

  const result = env.context.handleGetSystemConfig();
  assert.equal(result.status, 'success');
  assert.equal(result.data.Sistema.EnabledValue, 'visible');
  assert.equal(Object.hasOwn(result.data.Sistema, 'DisabledValue'), false);
});

test('runtime characterization: getSystemConfig groups repeated truthy values in row order', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Agenda', 'Turno', '08:00', 'Activo']);
  config.appendRow(['Agenda', 'Turno', '10:00', 'Activo']);
  config.appendRow(['Agenda', 'Turno', '13:00', 'Activo']);

  const result = env.context.handleGetSystemConfig();
  assert.equal(result.status, 'success');
  assert.deepEqual(Array.from(result.data.Agenda.Turno), ['08:00', '10:00', '13:00']);
});

test('runtime characterization: getSystemConfig category __proto__ mutates returned object prototype', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'Visible', 'yes', 'Activo']);
  config.appendRow(['__proto__', 'InjectedFlag', 'inherited', 'Activo']);

  const result = env.context.handleGetSystemConfig();
  assert.equal(result.status, 'success');
  assert.equal(result.data.Sistema.Visible, 'yes');
  assert.equal(result.data.Sistema.InjectedFlag, 'inherited');
  assert.equal(Object.hasOwn(result.data.Sistema, 'InjectedFlag'), false);
});

test('runtime characterization: getOTConfig allows a later inactive duplicate to override active settings', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'OT_Base_Number', '2500', 'Activo']);
  config.appendRow(['Sistema', 'OT_Base_Number', '9000', 'Inactivo']);

  const result = env.context.handleGetOTConfig();
  assert.equal(result.status, 'success');
  assert.equal(result.data.OT_Base_Number, 9000);
});

test('runtime characterization: updateOTConfig changes only the first duplicate row', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'OT_Base_Number', '2500', 'Activo']);
  config.appendRow(['Sistema', 'OT_Base_Number', '9000', 'Activo']);

  const result = env.context.handleUpdateOTConfig({ baseNumber: 4000 });
  assert.equal(result.status, 'success');
  assert.equal(config.rows[1][2], '4000');
  assert.equal(config.rows[2][2], '9000');
  assert.equal(env.context.handleGetOTConfig().data.OT_Base_Number, 9000);
});

test('security characterization: doPost accepts updateOTConfig without identity or session credentials', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);

  const request = {
    postData: {
      contents: JSON.stringify({ action: 'updateOTConfig', payload: { baseNumber: 4321 } })
    }
  };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());

  assert.equal(response.status, 'success');
  assert.equal(config.rows[1][1], 'OT_Base_Number');
  assert.equal(config.rows[1][2], '4321');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});

test('security characterization: doPost trusts a claimed administrator username to delete a user', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'Username', 'Password', 'Role', 'Phone', 'Email', 'FullName', 'Reserved']);
  users.appendRow([1, 'admin', 'hashed-admin-password', 'administrador', '', '', 'Admin', '']);
  users.appendRow([2, 'victim', 'hashed-victim-password', 'Tecnico', '', '', 'Victim', '']);

  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'deleteUser',
        payload: { requestorUsername: 'admin', username: 'victim' }
      })
    }
  };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());

  assert.equal(response.status, 'success');
  assert.equal(users.getLastRow(), 2);
  assert.equal(users.rows[1][1], 'admin');
});

test('security characterization: doPost updates a user sector without requestor identity', () => {
  const env = createAppsScriptEnvironment(core);
  const mappings = env.gos.insertSheet('Usuarios_Sectores');
  mappings.appendRow(['Usuario', 'Sector', 'Estado']);
  mappings.appendRow(['victim', 'San Pedro Sula', 'Activo']);

  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'updateUserSector',
        payload: { username: 'victim', sector: 'Tegucigalpa' }
      })
    }
  };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());

  assert.equal(response.status, 'success');
  assert.equal(mappings.rows[1][1], 'Tegucigalpa');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});

test('security characterization: saveVehicleReception records a reception for a nonexistent order', () => {
  const env = createAppsScriptEnvironment(core);
  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'saveVehicleReception',
        payload: { orderId: 'ORDER-NOT-FOUND', tecnico: 'Unverified Technician' }
      })
    }
  };
  const output = env.context.doPost(request);
  const response = JSON.parse(output.getContent());
  const receptions = env.gos.getSheetByName('RecepcionVehiculos');

  assert.equal(response.status, 'success');
  assert.equal(receptions.getLastRow(), 2);
  assert.equal(receptions.rows[1][1], 'ORDER-NOT-FOUND');
  assert.equal(receptions.rows[1][2], 'Unverified Technician');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});

test('data integrity characterization: saveVehicleReception creates duplicate records for repeated submissions', () => {
  const env = createAppsScriptEnvironment(core);
  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'saveVehicleReception',
        payload: { orderId: 'ORDER-REPEAT', tecnico: 'Technician A' }
      })
    }
  };

  const first = JSON.parse(env.context.doPost(request).getContent());
  const second = JSON.parse(env.context.doPost(request).getContent());
  const receptions = env.gos.getSheetByName('RecepcionVehiculos');

  assert.equal(first.status, 'success');
  assert.equal(second.status, 'success');
  assert.notEqual(first.id, second.id);
  assert.equal(receptions.getLastRow(), 3);
  assert.equal(receptions.rows[1][1], 'ORDER-REPEAT');
  assert.equal(receptions.rows[2][1], 'ORDER-REPEAT');
});


test('data integrity characterization: handleCreateOT consumes OT counter when returning an existing OT', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'VIN']);
  orders.appendRow(['OI-RETRY', 'VIN-123']);

  const config = env.context.findOrCreateSheet('Configuracion', ['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'OT_Auto_Numeration', 'active', 'Activo']);
  config.appendRow(['Sistema', 'OT_Generation_Method', 'automatic', 'Activo']);
  config.appendRow(['Sistema', 'OT_Base_Number', 1000, 'Activo']);

  const workOrders = env.context.findOrCreateSheet('Ordenes_Trabajo', ['ID', 'OI_ID', 'Estado']);
  workOrders.appendRow(['OT-1001', 'OI-RETRY', 'Recepción']);

  const first = env.context.handleCreateOT({ oiId: 'OI-RETRY', enteredVin: 'VIN-123' });
  const counterAfterFirst = config.rows[3][2];
  const second = env.context.handleCreateOT({ oiId: 'OI-RETRY', enteredVin: 'VIN-123' });

  assert.equal(first.status, 'success');
  assert.equal(first.otId, 'OT-1001');
  assert.equal(second.status, 'success');
  assert.equal(second.otId, 'OT-1001');
  assert.equal(counterAfterFirst, 1001);
  assert.equal(config.rows[3][2], 1002);
  assert.equal(workOrders.getLastRow(), 2);
});


test('data integrity characterization: handleCreateOT allows a manual OT ID already used by another OI', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'VIN', 'Estado']);
  orders.appendRow(['OI-MANUAL-1', 'VIN-111', 'Pendiente']);
  orders.appendRow(['OI-MANUAL-2', 'VIN-222', 'Pendiente']);

  const config = env.context.findOrCreateSheet('Configuracion', ['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'OT_Auto_Numeration', 'inactive', 'Activo']);
  config.appendRow(['Sistema', 'OT_Generation_Method', 'manual', 'Activo']);

  const workOrders = env.context.findOrCreateSheet('Ordenes_Trabajo', ['ID', 'OI_ID', 'Estado']);
  workOrders.appendRow(['OT-MANUAL-777', 'OI-MANUAL-1', 'Recepción']);

  const result = env.context.handleCreateOT({
    oiId: 'OI-MANUAL-2',
    enteredVin: 'VIN-222',
    manualOtId: 'OT-MANUAL-777'
  });

  assert.equal(result.status, 'success');
  assert.equal(result.otId, 'OT-MANUAL-777');
  assert.equal(workOrders.getLastRow(), 3);
  assert.deepEqual(workOrders.rows.slice(1).map((row) => row[0]), [
    'OT-MANUAL-777',
    'OT-MANUAL-777'
  ]);
});


test('data integrity characterization: handleCreateOT misses an existing OT when OI_ID column is reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.context.findOrCreateSheet('Ordenes', ['ID', 'VIN', 'Estado']);
  orders.appendRow(['OI-REORDER', 'VIN-REORDER', 'Pendiente']);

  const config = env.context.findOrCreateSheet('Configuracion', ['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'OT_Auto_Numeration', 'active', 'Activo']);
  config.appendRow(['Sistema', 'OT_Generation_Method', 'automatic', 'Activo']);
  config.appendRow(['Sistema', 'OT_Base_Number', 1000, 'Activo']);

  const workOrders = env.gos.insertSheet('Ordenes_Trabajo');
  workOrders.appendRow(['ID', 'Estado', 'OI_ID']);
  workOrders.appendRow(['OT-EXISTING', 'Recepción', 'OI-REORDER']);

  const result = env.context.handleCreateOT({
    oiId: 'OI-REORDER',
    enteredVin: 'VIN-REORDER'
  });

  assert.equal(result.status, 'success');
  assert.equal(result.otId, 'OT-1001');
  assert.equal(workOrders.getLastRow(), 3);
  assert.equal(workOrders.rows[1][2], 'OI-REORDER');
  assert.equal(workOrders.rows[2][1], 'OI-REORDER');
  assert.equal(workOrders.rows[2][2], 'Recepción');
});


test('data integrity characterization: archiveOldOrders leaves a partial archive copy when append fails and duplicates it on retry', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Estado']);
  orders.appendRow(['OI-ARCHIVE-1', '2020-01-01', 'Finalizada']);
  orders.appendRow(['OI-ARCHIVE-2', '2020-01-02', 'Finalizada']);

  const archive = env.gos.insertSheet('Ordenes_Archivo');
  archive.appendRow(['ID', 'Fecha', 'Estado']);
  const appendOriginal = archive.appendRow.bind(archive);
  let appendCalls = 0;
  archive.appendRow = (row) => {
    appendCalls++;
    if (appendCalls === 2) throw new Error('synthetic archive append failure');
    return appendOriginal(row);
  };

  const request = {
    postData: {
      contents: JSON.stringify({ action: 'archiveOldOrders', payload: {} })
    }
  };
  const first = JSON.parse(env.context.doPost(request).getContent());

  assert.equal(first.status, 'error');
  assert.equal(orders.getLastRow(), 3);
  assert.equal(archive.getLastRow(), 2);

  const retry = JSON.parse(env.context.doPost(request).getContent());
  assert.equal(retry.status, 'success');
  assert.equal(orders.getLastRow(), 1);
  assert.deepEqual(archive.rows.slice(1).map((row) => row[0]), [
    'OI-ARCHIVE-1',
    'OI-ARCHIVE-1',
    'OI-ARCHIVE-2'
  ]);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});

test('data integrity characterization: archiveOldOrders can leave source and archive inconsistent when deletion fails', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Estado']);
  orders.appendRow(['OI-DELETE-1', '2020-01-01', 'Finalizada']);
  orders.appendRow(['OI-DELETE-2', '2020-01-02', 'Finalizada']);

  const archive = env.gos.insertSheet('Ordenes_Archivo');
  archive.appendRow(['ID', 'Fecha', 'Estado']);
  const deleteOriginal = orders.deleteRow.bind(orders);
  let deleteCalls = 0;
  orders.deleteRow = (row) => {
    deleteCalls++;
    if (deleteCalls === 2) throw new Error('synthetic source delete failure');
    return deleteOriginal(row);
  };

  const request = {
    postData: {
      contents: JSON.stringify({ action: 'archiveOldOrders', payload: {} })
    }
  };
  const first = JSON.parse(env.context.doPost(request).getContent());

  assert.equal(first.status, 'error');
  assert.equal(orders.getLastRow(), 2);
  assert.equal(archive.getLastRow(), 3);
  assert.deepEqual(archive.rows.slice(1).map((row) => row[0]), [
    'OI-DELETE-1',
    'OI-DELETE-2'
  ]);

  const retry = JSON.parse(env.context.doPost(request).getContent());
  assert.equal(retry.status, 'success');
  assert.equal(orders.getLastRow(), 1);
  assert.deepEqual(archive.rows.slice(1).map((row) => row[0]), [
    'OI-DELETE-1',
    'OI-DELETE-2',
    'OI-DELETE-1'
  ]);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});


test('data integrity characterization: BackupManager reports success after omitting a table whose read fails', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Estado']);
  orders.appendRow(['OI-BACKUP-1', '2026-01-01', 'Finalizada']);

  const clients = env.gos.insertSheet('Clientes');
  clients.appendRow(['ID', 'Nombre']);
  clients.appendRow(['CLI-1', 'Cliente de prueba']);
  clients.getDataRange = () => {
    throw new Error('synthetic Clientes read failure');
  };

  const request = {
    postData: {
      contents: JSON.stringify({ action: 'generateBackup', payload: {} })
    }
  };
  const response = JSON.parse(env.context.doPost(request).getContent());
  const backupFolder = env.rootFolder.folders.find((folder) => folder.name === 'Backups');
  assert.equal(response.status, 'success');
  assert.ok(backupFolder);
  assert.equal(backupFolder.files.length, 1);

  const backup = JSON.parse(backupFolder.files[0].content);
  assert.equal(backup.data.Ordenes[1][0], 'OI-BACKUP-1');
  assert.equal(Object.hasOwn(backup.data, 'Clientes'), false);
  assert.equal(env.logs.some((entry) => entry[0] === 'warn' && String(entry[1]).includes('Clientes')), true);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});

test('data integrity characterization: BackupManager is statically limited to ten named resources', () => {
  const start = core.indexOf('const BackupManager');
  const end = core.indexOf('const Database', start);
  assert.ok(start >= 0 && end > start);
  const manager = core.slice(start, end);
  const listStart = manager.indexOf('const sheetsToBackup = [');
  const listEnd = manager.indexOf('];', listStart);
  assert.ok(listStart >= 0 && listEnd > listStart);
  const names = [...manager.slice(listStart, listEnd).matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(names, [
    'Ordenes', 'Clientes', 'Configuracion', 'Sectores', 'Usuarios_Sectores',
    'RecepcionVehiculos', 'UbicacionesGuardadas', 'Indisponibilidad',
    'Ordenes_Trabajo', 'Historial_Viajes_Especiales'
  ]);
  assert.equal(names.length, 10);
});


test('data integrity characterization: retrying updateStatistics increments the aggregate twice', () => {
  const env = createAppsScriptEnvironment(core);
  const stats = env.gos.insertSheet('Estadisticas');
  stats.appendRow(['Marca', 'Modelo', 'Técnico', 'Tipo Trabajo', 'Cantidad', 'Promedio', 'Última Act', 'Zona', 'Servicio']);

  const request = {
    postData: {
      contents: JSON.stringify({
        action: 'updateStatistics',
        payload: {
          marca: 'Toyota',
          modelo: 'Hilux',
          tecnico: 'Tecnico A',
          tiempoMinutos: 45,
          tipoTrabajo: 'Instalación',
          zona: 'San Pedro Sula',
          servicio: 'GPS'
        }
      })
    }
  };

  const first = JSON.parse(env.context.doPost(request).getContent());
  const retry = JSON.parse(env.context.doPost(request).getContent());

  assert.equal(first.status, 'success');
  assert.equal(retry.status, 'success');
  assert.equal(stats.getLastRow(), 2);
  assert.equal(stats.rows[1][4], 2);
  assert.equal(stats.rows[1][5], 45);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});

test('data integrity characterization: updateStatistics merges different zones and services into the first aggregate row', () => {
  const env = createAppsScriptEnvironment(core);
  const stats = env.gos.insertSheet('Estadisticas');
  stats.appendRow(['Marca', 'Modelo', 'Técnico', 'Tipo Trabajo', 'Cantidad', 'Promedio', 'Última Act', 'Zona', 'Servicio']);

  const submit = (payload) => JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({ action: 'updateStatistics', payload })
    }
  }).getContent());

  const first = submit({
    marca: 'Toyota',
    modelo: 'Hilux',
    tecnico: 'Tecnico A',
    tiempoMinutos: 40,
    tipoTrabajo: 'Instalación',
    zona: 'San Pedro Sula',
    servicio: 'GPS'
  });
  const second = submit({
    marca: 'Toyota',
    modelo: 'Hilux',
    tecnico: 'Tecnico A',
    tiempoMinutos: 60,
    tipoTrabajo: 'Instalación',
    zona: 'Tegucigalpa',
    servicio: 'Cámara'
  });

  assert.equal(first.status, 'success');
  assert.equal(second.status, 'success');
  assert.equal(stats.getLastRow(), 2);
  assert.equal(stats.rows[1][4], 2);
  assert.equal(stats.rows[1][5], 50);
  assert.equal(stats.rows[1][7], 'San Pedro Sula');
  assert.equal(stats.rows[1][8], 'GPS');
});


test('data integrity characterization: getAgendaConfig initializes the system as a side effect when Configuracion is absent', () => {
  const env = createAppsScriptEnvironment(core);
  const request = {
    postData: {
      contents: JSON.stringify({ action: 'getAgendaConfig', payload: {} })
    }
  };

  const first = JSON.parse(env.context.doPost(request).getContent());
  assert.equal(first.status, 'success');
  assert.deepEqual(first.data.turnos, ['08:00', '10:00', '13:00', '15:00']);
  assert.equal(first.data.cantidadTecnicos, 4);
  assert.equal(env.gos.getSheets().length, 18);
  assert.equal(env.gos.getSheetByName('Configuracion').getLastRow(), 9);
  assert.equal(env.gos.getSheetByName('Sectores').getLastRow(), 6);
  assert.equal(env.gos.getSheetByName('Usuarios_Sectores').getLastRow(), 4);
  assert.equal(env.gos.getSheetByName('TiposTrabajo').getLastRow(), 7);
  assert.equal(env.gos.getSheetByName('Estados').getLastRow(), 12);

  const second = JSON.parse(env.context.doPost(request).getContent());
  assert.equal(second.status, 'success');
  assert.equal(env.gos.getSheets().length, 18);
  assert.equal(env.gos.getSheetByName('Configuracion').getLastRow(), 9);
  assert.equal(env.gos.getSheetByName('Sectores').getLastRow(), 6);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});

test('data integrity characterization: getAgendaConfig skips system bootstrap when Configuracion already contains data', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Agenda', 'HoraTurno', '09:30', 'Activo']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({ action: 'getAgendaConfig', payload: {} })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.deepEqual(response.data.turnos, ['09:30']);
  assert.equal(response.data.cantidadTecnicos, 4);
  assert.equal(env.gos.getSheets().length, 1);
  assert.equal(env.gos.getSheetByName('Configuracion').getLastRow(), 2);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});


test('data integrity characterization: updateOTConfig duplicates an existing key when Configuracion columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Valor', 'Clave', 'Estado']);
  config.appendRow(['Sistema', '100', 'OT_Base_Number', 'Activo']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'updateOTConfig',
        payload: { baseNumber: 200 }
      })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.equal(config.getLastRow(), 3);
  assert.equal(config.rows[1][1], '100');
  assert.deepEqual(config.rows[2], ['Sistema', 'OT_Base_Number', '200', 'Activo']);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});

test('data integrity characterization: deleteTechnicianSignature cannot locate the technician when signature columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const signatures = env.gos.insertSheet('Firmas_Tecnicos');
  signatures.appendRow(['Firma', 'Tecnico']);
  signatures.appendRow(['data:image/png;base64,TEST_SIGNATURE', 'Tecnico A']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'deleteTechnicianSignature',
        payload: { tecnico: 'Tecnico A' }
      })
    }
  }).getContent());

  assert.equal(response.status, 'error');
  assert.equal(response.message, 'No se encontró firma para el técnico');
  assert.equal(signatures.getLastRow(), 2);
  assert.equal(signatures.rows[1][1], 'Tecnico A');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});


test('data integrity characterization: getOTConfig returns defaults when Configuracion columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Valor', 'Clave', 'Estado']);
  config.appendRow(['Sistema', '2500', 'OT_Base_Number', 'Activo']);
  config.appendRow(['Sistema', 'manual', 'OT_Generation_Method', 'Activo']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({ action: 'getOTConfig', payload: {} })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.equal(response.data.OT_Base_Number, 1000);
  assert.equal(response.data.OT_Generation_Method, 'automatic');
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});

test('data integrity characterization: saveTechnicianSignature writes into wrong fields when signature columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const signatures = env.gos.insertSheet('Firmas_Tecnicos');
  signatures.appendRow(['Firma', 'Tecnico']);
  signatures.appendRow(['old-signature', 'Tecnico A']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'saveTechnicianSignature',
        payload: { tecnico: 'Tecnico A', firma: 'new-signature' }
      })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.equal(signatures.getLastRow(), 3);
  assert.deepEqual(signatures.rows[1], ['old-signature', 'Tecnico A']);
  assert.deepEqual(signatures.rows[2], ['Tecnico A', 'new-signature']);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});

test('data integrity characterization: getTechnicianSignature returns null for an existing signature when columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const signatures = env.gos.insertSheet('Firmas_Tecnicos');
  signatures.appendRow(['Firma', 'Tecnico']);
  signatures.appendRow(['stored-signature', 'Tecnico A']);

  const response = JSON.parse(env.context.doPost({
    postData: {
      contents: JSON.stringify({
        action: 'getTechnicianSignature',
        payload: { tecnico: 'Tecnico A' }
      })
    }
  }).getContent());

  assert.equal(response.status, 'success');
  assert.equal(response.firma, null);
  assert.equal(signatures.getLastRow(), 2);
  assert.equal(env.lockState.acquired, 1);
  assert.equal(env.lockState.released, 1);
});


test('data integrity characterization: getUserRole cannot resolve a user when legacy Users columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['Username', 'ID', 'Password', 'Role', 'Phone', 'Email', 'FullName', 'Reserved']);
  users.appendRow(['alice', 1, 'synthetic-hash', 'Jefe', '', '', 'Alice', '']);

  assert.equal(env.context.getUserRole('alice'), '');
});

test('data integrity characterization: verifyPassword cannot find a user when legacy Users columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['Username', 'ID', 'Role', 'Password', 'Phone', 'Email', 'FullName', 'Reserved']);
  users.appendRow(['alice', 1, 'Tecnico', 'synthetic-secret', '', '', 'Alice', '']);

  const response = env.context.handleVerifyPassword({ username: 'alice', password: 'synthetic-secret' });
  assert.equal(response.status, 'error');
  assert.equal(response.message, 'Contraseña incorrecta');
});

test('data integrity characterization: updateUser writes password and role into wrong columns when Users headers are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'Username', 'Role', 'Password', 'Phone', 'Email', 'FullName', 'Reserved']);
  users.appendRow([7, 'alice', 'Jefe', 'old-hash', '', '', 'Alice', '']);

  env.context.getUserRole = () => 'desarrollador';
  env.context.handleGetUserSector = () => ({ status: 'success', sector: 'Norte' });
  env.context.handleUpdateUserSector = () => ({ status: 'success' });

  const response = env.context.handleUpdateUser({
    requestorUsername: 'admin',
    id: 7,
    username: 'alice',
    password: 'synthetic-new-password',
    privilegios: 'Tecnico',
    telefono: '555',
    correo_electronico: 'alice@example.invalid',
    nombre_completo: 'Alice Example',
    sector: 'Norte'
  });

  assert.equal(response.status, 'success');
  assert.notEqual(users.rows[1][2], 'Jefe');
  assert.equal(users.rows[1][3], 'Tecnico');
  assert.notEqual(users.rows[1][3], 'old-hash');
});

test('data integrity characterization: deleteUser leaves an active sector relation when Usuarios_Sectores columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'Username', 'Password', 'Role', 'Phone', 'Email', 'FullName', 'Reserved']);
  users.appendRow([1, 'admin', 'synthetic-admin-hash', 'Desarrollador', '', '', 'Admin', '']);
  users.appendRow([2, 'alice', 'synthetic-user-hash', 'Tecnico', '', '', 'Alice', '']);

  const sectors = env.gos.insertSheet('Usuarios_Sectores');
  sectors.appendRow(['Sector', 'Estado', 'Usuario']);
  sectors.appendRow(['Norte', 'Activo', 'alice']);

  env.context.getUserRole = () => 'desarrollador';
  env.context.handleGetUserSector = () => ({ status: 'success', sector: 'Norte' });

  const response = env.context.handleDeleteUser({ requestorUsername: 'admin', username: 'alice' });

  assert.equal(response.status, 'success');
  assert.equal(users.getLastRow(), 2);
  assert.deepEqual(sectors.rows[1], ['Norte', 'Activo', 'alice']);
});


test('data integrity characterization: createUser can reuse an existing ID because it derives the next ID from row count', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['ID', 'Username', 'Password', 'Role', 'Phone', 'Email', 'FullName', 'Reserved']);
  users.appendRow([1, 'admin', 'synthetic-admin-hash', 'Desarrollador', '', '', 'Admin', '']);
  users.appendRow([3, 'existing', 'synthetic-user-hash', 'Tecnico', '', '', 'Existing', '']);

  env.context.getUserRole = () => 'desarrollador';
  env.context.handleGetUserSector = () => ({ status: 'success', sector: 'Norte' });
  env.context.handleUpdateUserSector = () => ({ status: 'success' });

  const response = env.context.handleCreateUser({
    requestorUsername: 'admin',
    username: 'new-user',
    password: 'synthetic-password',
    privilegios: 'Tecnico',
    telefono: '',
    correo_electronico: '',
    nombre_completo: 'New User',
    sector: 'Norte'
  });

  assert.equal(response.status, 'success');
  assert.equal(users.rows[3][0], 3);
  assert.equal(users.rows[3][1], 'new-user');
  assert.equal(users.rows[2][0], users.rows[3][0]);
});


test('data integrity characterization: getUsersList mislabels fields when legacy Users columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['Username', 'ID', 'Password', 'Role', 'Phone', 'Email', 'FullName', 'Reserved']);
  users.appendRow(['alice', 1, 'synthetic-hash', 'Tecnico', '', '', 'Alice', '']);

  env.context.getUserRole = () => 'desarrollador';
  env.context.handleGetUserSector = () => ({ status: 'success', sector: 'Norte' });

  const response = env.context.handleGetUsersList({ requestorUsername: 'admin' });
  assert.equal(response.status, 'success');
  assert.deepEqual(JSON.parse(JSON.stringify(response.data)), [{
    id: 'alice',
    nombre_usuario: '1',
    privilegios: 'Tecnico',
    telefono: '',
    correo_electronico: '',
    nombre_completo: 'Alice',
    sector: 'Norte'
  }]);
});

test('data integrity characterization: changePassword cannot locate a user when legacy Users columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const users = env.users.insertSheet('Users');
  users.appendRow(['Username', 'ID', 'Password', 'Role', 'Phone', 'Email', 'FullName', 'Reserved']);
  users.appendRow(['alice', 1, 'synthetic-old-hash', 'Tecnico', '', '', 'Alice', '']);

  const response = env.context.handleChangePassword({
    username: 'alice',
    currentPassword: 'synthetic-old-password',
    newPassword: 'synthetic-new-password'
  });

  assert.equal(response.status, 'error');
  assert.equal(response.message, 'Usuario no encontrado');
  assert.equal(users.rows[1][2], 'synthetic-old-hash');
});


test('data integrity characterization: getOvertimeReport misses matching events when Historial_Estados columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Técnico Asignado', 'Sector']);
  orders.appendRow(['OI-1', '2026-12-01', '08:00', 'Tech A', 'Norte']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(['OrdenID', 'Fecha', 'Hora', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones']);
  history.appendRow(['OI-1', '2026-12-01', '18:00', 'Pendiente', 'Instalando', 'Tech A', '']);
  history.appendRow(['OI-1', '2026-12-01', '19:00', 'Instalando', 'Finalizada', 'Tech A', '']);

  env.context.getUserRole = () => 'desarrollador';
  env.context.handleGetUserSector = () => ({ status: 'success', sector: 'Norte' });

  const response = env.context.handleGetOvertimeReport({ monthStr: '2026-12', requestorUsername: 'admin' });
  assert.equal(response.status, 'success');
  assert.equal(response.data.length, 0);
});

test('data integrity characterization: getOvertimeReport appends a duplicate when Reporte_Horas_Extras columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Técnico Asignado', 'Sector']);
  orders.appendRow(['OI-1', '2026-12-01', '08:00', 'Tech A', 'Norte']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(['Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones']);
  history.appendRow(['2026-12-01', '18:00', 'OI-1', 'Pendiente', 'Instalando', 'Tech A', '']);
  history.appendRow(['2026-12-01', '19:00', 'OI-1', 'Instalando', 'Finalizada', 'Tech A', '']);

  const report = env.gos.insertSheet('Reporte_Horas_Extras');
  report.appendRow(['Técnico', 'Mes', 'Horas Extras', 'Fecha Generación']);
  report.appendRow(['Tech A', '2026-12', 1, '2026-12-01']);

  env.context.getUserRole = () => 'desarrollador';
  env.context.handleGetUserSector = () => ({ status: 'success', sector: 'Norte' });

  const response = env.context.handleGetOvertimeReport({ monthStr: '2026-12', requestorUsername: 'admin' });
  assert.equal(response.status, 'success');
  assert.equal(response.data.length, 1);
  assert.equal(report.getLastRow(), 3);
  assert.equal(report.rows[2][0], '2026-12');
  assert.equal(report.rows[2][1], 'Tech A');
});


test('data integrity characterization: checkAndUpdateJobDelays uses the scheduled-time fallback when history columns are reordered', () => {
  const env = createAppsScriptEnvironment(core);
  class FixedDate extends Date {
    constructor(...args) {
      if (args.length === 0) super('2026-12-01T19:00:00Z');
      else super(...args);
    }
  }
  env.context.Date = FixedDate;

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Tipo Trabajo', 'Observaciones', 'Estado', 'Técnico Asignado']);
  orders.appendRow(['OI-1', '2026-12-01', '08:00', 'Instalación', '', 'Instalando', 'Tech A']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(['Estado Nuevo', 'Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Usuario', 'Observaciones']);
  history.appendRow(['Instalando', '2026-12-01', '18:30', 'OI-1', 'Pendiente', 'Tech A', '']);

  env.context.checkAndUpdateJobDelays();

  assert.equal(orders.rows[1][5], 'Trabajo retrasado');
  const notifications = env.gos.getSheetByName('Notificaciones');
  assert.equal(notifications.getLastRow(), 2);
});

test('data integrity characterization: checkAndUpdateJobDelays uses the recorded start event when history columns are canonical', () => {
  const env = createAppsScriptEnvironment(core);
  class FixedDate extends Date {
    constructor(...args) {
      if (args.length === 0) super('2026-12-01T19:00:00Z');
      else super(...args);
    }
  }
  env.context.Date = FixedDate;

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Tipo Trabajo', 'Observaciones', 'Estado', 'Técnico Asignado']);
  orders.appendRow(['OI-1', '2026-12-01', '08:00', 'Instalación', '', 'Instalando', 'Tech A']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(['Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones']);
  history.appendRow(['2026-12-01', '18:30', 'OI-1', 'Pendiente', 'Instalando', 'Tech A', '']);

  env.context.checkAndUpdateJobDelays();

  assert.equal(orders.rows[1][5], 'Instalando');
  assert.equal(env.gos.getSheetByName('Notificaciones'), null);
});


test('query characterization: getOrders expires an overdue draft and retry does not append a second history event', () => {
  const env = createAppsScriptEnvironment(core);
  class FixedDate extends Date {
    constructor(...args) {
      if (args.length === 0) super('2026-12-01T11:00:00Z');
      else super(...args);
    }
  }
  env.context.Date = FixedDate;
  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Estado', 'Observaciones', 'Tipo Trabajo', 'Técnico Asignado']);
  orders.appendRow(['OI-DRAFT-1', '2026-12-01', '08:00', 'Borrador', '', 'Instalación', 'Tech A']);

  const request = { postData: { contents: JSON.stringify({ action: 'getOrders', payload: {} }) } };
  const first = JSON.parse(env.context.doPost(request).getContent());
  assert.equal(first.status, 'success');
  assert.equal(orders.rows[1][3], 'Expirada');
  const history = env.gos.getSheetByName('Historial_Estados');
  assert.equal(history.getLastRow(), 2);

  const second = JSON.parse(env.context.doPost(request).getContent());
  assert.equal(second.status, 'success');
  assert.equal(history.getLastRow(), 2);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});

test('query characterization: getOvertimeReport persists a monthly result once across repeated requests', () => {
  const env = createAppsScriptEnvironment(core);
  env.context.getUserRole = () => 'desarrollador';
  env.context.handleGetUserSector = () => ({ status: 'success', sector: 'Norte' });

  const orders = env.gos.insertSheet('Ordenes');
  orders.appendRow(['ID', 'Fecha', 'Hora', 'Técnico Asignado', 'Sector']);
  orders.appendRow(['OI-OT-1', '2026-12-01', '08:00', 'Tech A', 'Norte']);

  const history = env.gos.insertSheet('Historial_Estados');
  history.appendRow(['Fecha', 'Hora', 'OrdenID', 'Estado Anterior', 'Estado Nuevo', 'Usuario', 'Observaciones']);
  history.appendRow(['2026-12-01', '18:00', 'OI-OT-1', 'Pendiente', 'Instalando', 'Tech A', '']);
  history.appendRow(['2026-12-01', '19:00', 'OI-OT-1', 'Instalando', 'Finalizada', 'Tech A', '']);

  const request = { postData: { contents: JSON.stringify({
    action: 'getOvertimeReport',
    payload: { monthStr: '2026-12', requestorUsername: 'admin' }
  }) } };
  const first = JSON.parse(env.context.doPost(request).getContent());
  assert.equal(first.status, 'success');
  assert.equal(first.data.length, 1);
  const report = env.gos.getSheetByName('Reporte_Horas_Extras');
  assert.equal(report.getLastRow(), 2);

  const second = JSON.parse(env.context.doPost(request).getContent());
  assert.equal(second.status, 'success');
  assert.equal(second.data.length, 1);
  assert.equal(report.getLastRow(), 2);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});

test('query characterization: getOrCreateOrderFolder reuses the folder tree but writes an audit entry on each request', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'RootFolderId', 'DRIVE_TEST', 'Activo']);

  const request = { postData: { contents: JSON.stringify({
    action: 'getOrCreateOrderFolder',
    payload: { orderId: 'OI-DRIVE-1', cliente: 'Cliente de prueba' }
  }) } };
  const first = JSON.parse(env.context.doPost(request).getContent());
  const second = JSON.parse(env.context.doPost(request).getContent());
  assert.equal(first.status, 'success');
  assert.equal(second.status, 'success');
  assert.equal(env.rootFolder.folders.length, 1);

  const yearFolder = env.rootFolder.folders[0];
  assert.equal(yearFolder.folders.length, 1);
  const monthFolder = yearFolder.folders[0];
  assert.equal(monthFolder.folders.length, 1);
  const orderFolder = monthFolder.folders[0];
  assert.deepEqual(orderFolder.folders.map((folder) => folder.name).sort(), [
    'Documentación', 'Evidencias', 'Fotografías', 'PDF'
  ]);

  const audit = env.gos.getSheetByName('Auditoria');
  assert.equal(audit.getLastRow(), 2);
  assert.equal(env.lockState.acquired, 2);
  assert.equal(env.lockState.released, 2);
});


test('runtime characterization: Database.getTableValues creates a missing sheet during read', () => {
  const env = createAppsScriptEnvironment(core);
  assert.equal(env.gos.getSheetByName('ReadOnlyValuesMissing'), null);

  const values = vm.runInContext("Database.getTableValues('ReadOnlyValuesMissing')", env.context);
  const created = env.gos.getSheetByName('ReadOnlyValuesMissing');

  assert.ok(created);
  assert.equal(created.getLastRow(), 0);
  assert.equal(values.length, 1);
  assert.equal(values[0][0], '');
});

test('runtime characterization: Database.getColHeaders creates a missing sheet during read', () => {
  const env = createAppsScriptEnvironment(core);
  assert.equal(env.gos.getSheetByName('ReadOnlyHeadersMissing'), null);

  const headers = vm.runInContext("Database.getColHeaders('ReadOnlyHeadersMissing')", env.context);
  const created = env.gos.getSheetByName('ReadOnlyHeadersMissing');

  assert.ok(created);
  assert.equal(created.getLastRow(), 0);
  assert.equal(Object.keys(headers).length, 0);
});


test('runtime characterization: BackupStorageDestination accepts ROOT_FOLDER_ID Script Properties override', () => {
  const env = createAppsScriptEnvironment(core);
  env.properties.ROOT_FOLDER_ID = 'UNAPPROVED_DRIVE_DESTINATION';
  let requestedFolderId = null;
  env.context.DriveApp.getFolderById = (folderId) => {
    requestedFolderId = folderId;
    return env.rootFolder;
  };

  const saved = vm.runInContext("BackupStorageDestination.save('backup-test.json', '{}')", env.context);

  assert.equal(saved, true);
  assert.equal(requestedFolderId, 'UNAPPROVED_DRIVE_DESTINATION');
  assert.equal(env.rootFolder.folders.length, 1);
  assert.equal(env.rootFolder.folders[0].name, 'Backups');
});

test('runtime characterization: getOrCreateOrderFolder prefers operational RootFolderId over structural root', () => {
  const env = createAppsScriptEnvironment(core);
  const config = env.gos.insertSheet('Configuracion');
  config.appendRow(['Categoría', 'Clave', 'Valor', 'Estado']);
  config.appendRow(['Sistema', 'RootFolderId', 'UNAPPROVED_CONFIG_DESTINATION', 'Activo']);
  let requestedFolderId = null;
  env.context.DriveApp.getFolderById = (folderId) => {
    requestedFolderId = folderId;
    return env.rootFolder;
  };

  const request = { postData: { contents: JSON.stringify({
    action: 'getOrCreateOrderFolder',
    payload: { orderId: 'OI-ROOT-TEST', cliente: 'Cliente de prueba' }
  }) } };
  const result = JSON.parse(env.context.doPost(request).getContent());

  assert.equal(result.status, 'success');
  assert.equal(requestedFolderId, 'UNAPPROVED_CONFIG_DESTINATION');
  assert.equal(env.rootFolder.folders.length, 1);
});
