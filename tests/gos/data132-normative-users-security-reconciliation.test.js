const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const core = read('services/gos/gos-core.js');
const instructions = read('Instrucciones.md');
const readme = read('README.MD');
const reconciliation = read('reconciliacion_usuarios_seguridad_simple_GOS_DATA36_2026-12-01.md');

test('DATA-132: current policy assigns role and permission presentation to the frontend', () => {
  assert.match(instructions, /La organización de roles, privilegios, permisos, responsabilidades y visibilidad de acciones se administra en el frontend/i);
  assert.match(instructions, /No deben gestionar sesiones, autenticar usuarios, validar roles/i);
  assert.match(reconciliation, /Los handlers no llaman `getUserRole` para autorizar/i);
  assert.match(reconciliation, /No crear tabla de sesiones, tokens internos, claims firmadas/i);
});

test('DATA-132: external Users dependency and writes remain a valid GOS ownership blocker', () => {
  assert.match(readme, /Spreadsheet propio de GOS/i);
  assert.match(readme, /AUTH, WRITE, USERS y FEEDBACK heredados no deben convertirse en dependencias de escritura de GOS/i);
  const sheetStart = core.indexOf('function getGpsPediaUsersSheet()');
  const sheetEnd = core.indexOf('\nfunction ', sheetStart + 12);
  assert.ok(sheetStart >= 0 && sheetEnd > sheetStart);
  assert.match(core.slice(sheetStart, sheetEnd), /SpreadsheetApp\.openById\(GPSPEDIA_SPREADSHEET_ID\)/);
  const handlers = [
    ['function handleCreateUser(', 'function handleUpdateUser(', /getGpsPediaUsersSheet\(\)[\s\S]*appendRow\(/],
    ['function handleUpdateUser(', 'function handleDeleteUser(', /getGpsPediaUsersSheet\(\)[\s\S]*setValue\(/],
    ['function handleDeleteUser(', 'function handleVerifyPassword(', /getGpsPediaUsersSheet\(\)[\s\S]*deleteRow\(/],
    ['function handleChangePassword(', '// HORAS EXTRAS Y REPORTE MENSUAL', /getGpsPediaUsersSheet\(\)[\s\S]*setValue\(/]
  ];
  for (const [start, end, pattern] of handlers) {
    const from = core.indexOf(start);
    const to = core.indexOf(end, from + start.length);
    assert.ok(from >= 0 && to > from, `handler boundary missing: ${start}`);
    assert.match(core.slice(from, to), pattern);
  }
});

test('DATA-132: existing server role lookups are legacy nonconformity, not a requirement to add backend RBAC', () => {
  const roleStart = core.indexOf('function getUserRole(');
  const roleEnd = core.indexOf('function handleCreateUser(', roleStart);
  assert.ok(roleStart >= 0 && roleEnd > roleStart);
  assert.match(core.slice(roleStart, roleEnd), /getGpsPediaUsersSheet\(\)/);
  const createStart = core.indexOf('function handleCreateUser(');
  const createEnd = core.indexOf('function handleUpdateUser(', createStart);
  const updateStart = createEnd;
  const updateEnd = core.indexOf('function handleDeleteUser(', updateStart);
  const deleteStart = updateEnd;
  const deleteEnd = core.indexOf('function handleVerifyPassword(', deleteStart);
  assert.match(core.slice(createStart, createEnd), /getUserRole\(requestorUsername\)/);
  assert.match(core.slice(updateStart, updateEnd), /getUserRole\(requestorUsername\)/);
  assert.match(core.slice(deleteStart, deleteEnd), /getUserRole\(requestorUsername\)/);
  assert.match(instructions, /No deben gestionar sesiones, autenticar usuarios, validar roles/i);
  assert.match(reconciliation, /es un valor declarado por la interfaz/i);
});
