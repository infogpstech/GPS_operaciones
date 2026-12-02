const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'services/gos/gos-core.js'), 'utf8');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const instructions = fs.readFileSync(path.join(root, 'Instrucciones.md'), 'utf8');

function functionBlock(source, name) {
  const start = source.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `missing function: ${name}`);
  const end = source.indexOf('\nfunction ', start + 12);
  return source.slice(start, end > start ? end : source.length);
}

test('DATA-166 baseline: initializeSystem creates tables assigned to multiple service owners', () => {
  const block = functionBlock(core, 'initializeSystem');
  for (const table of [
    'Roles',
    'Sectores',
    'Usuarios_Sectores',
    'RecepcionVehiculos',
    'UbicacionesGuardadas',
    'Indisponibilidad',
    'Ordenes_Trabajo',
    'Firmas_Tecnicos',
    'Historial_Viajes_Especiales'
  ]) {
    assert.ok(block.includes(`sheet: "${table}"`), `bootstrap no longer references ${table}`);
  }
});

test('DATA-166 baseline: saveVehicleReception writes Reception and Orders-owned data in one handler', () => {
  const block = functionBlock(core, 'handleSaveVehicleReception');
  assert.match(block, /findOrCreateSheet\("RecepcionVehiculos"/);
  assert.match(block, /handleUpdateOrderStatus\(/);
  assert.match(block, /findOrCreateSheet\("Ordenes_Trabajo"/);
  assert.match(block, /otSheet\.getRange\(otRow,/);
});

test('DATA-166 baseline: BackupManager reads tables across multiple owners directly', () => {
  const start = core.indexOf('const BackupManager = {');
  const end = core.indexOf('\nconst Database = {', start + 20);
  assert.ok(start >= 0 && end > start, 'BackupManager block must exist');
  const block = core.slice(start, end);
  for (const table of [
    'Ordenes',
    'Configuracion',
    'Usuarios_Sectores',
    'RecepcionVehiculos',
    'UbicacionesGuardadas',
    'Indisponibilidad',
    'Ordenes_Trabajo',
    'Historial_Viajes_Especiales'
  ]) {
    assert.ok(block.includes(`"${table}"`), `backup inventory missing ${table}`);
  }
  assert.match(block, /Database\.getTableValues\(sheetName\)/);
});

test('DATA-166 baseline: technician signature binary is stored in the Reception sheet', () => {
  const block = functionBlock(core, 'handleSaveTechnicianSignature');
  assert.match(block, /findOrCreateSheet\("Firmas_Tecnicos"/);
  assert.match(block, /setValue\(firma\)/);
  assert.match(block, /appendRow\(\[tecnico, firma\]\)/);
});

test('DATA-166 F-44: client portal token is checked against the selected order', () => {
  const block = functionBlock(core, 'handleGetClientPortalData');
  assert.match(block, /const \{ ot, token \} = payload/);
  assert.match(block, /savedToken\.toString\(\)\.trim\(\) !== token\.toString\(\)\.trim\(\)/);
  assert.match(instructions, /F-44: portal QR con acceso no predecible y limitado a una orden/);
});

test('DATA-166 baseline risk: UI falls back to a predictable portal token when order token is absent', () => {
  const fallbacks = [...main.matchAll(/order\.token \|\| 'tok_' \+ order\.id/g)];
  assert.ok(fallbacks.length > 0, 'expected legacy tok_<orderId> fallback to be documented');
  const createOrder = functionBlock(core, 'handleCreateOrder');
  assert.match(createOrder, /payload\.token \|\| Utilities\.getUuid\(\)/);
});

test('DATA-166 baseline: Files folder creation reads the shared Admin configuration handler', () => {
  const block = functionBlock(core, 'handleGetOrCreateOrderFolder');
  assert.match(block, /handleGetSystemConfig\(\)\.data/);
  assert.match(block, /RootFolderId/);
});
