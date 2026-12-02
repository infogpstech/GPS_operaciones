const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const instructions = read('Instrucciones.md');
const plan = read('plan_de_trabajo_gos.md');
const architecture = read('arquitectura_servicios_GOS.md');
const trace = read('matriz_trazabilidad_revalidacion_GOS_2026-11-30.md');
const ownership = read('matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md');
const revalidation = read('auditoria_revalidacion_integral_2026-11-30.md');
const migration = read('plan_migracion_usuarios_GOS_AUTH_ADMIN_2026-12-01.md');
const structure = read('arquitectura_estructura_GOS.md');

test('DATA-135: plan and architecture follow the current basic security policy', () => {
  assert.match(instructions, /Los servidores GOS funcionan como una capa ligera de comunicación con Google Sheets/i);
  assert.match(instructions, /No deben gestionar sesiones, autenticar usuarios, validar roles/i);
  assert.match(instructions, /Un hash sencillo es el nivel solicitado/i);
  const planAddendum = plan.slice(plan.lastIndexOf('## Addendum normativo DATA-135'));
  const architectureAddendum = architecture.slice(architecture.lastIndexOf('## Addendum normativo DATA-135'));
  assert.match(planAddendum, /Esos diseños no son tareas vigentes/i);
  assert.match(architectureAddendum, /no emite sesiones, tokens ni claims/i);
  assert.match(architectureAddendum, /Ningún servicio valida sesión, identidad, rol o sector del solicitante por petición/i);
  assert.doesNotMatch(architecture, /Antes de habilitar datos\/acciones sensibles se debe definir un mecanismo de confianza/i);
  assert.doesNotMatch(architecture, /debe evaluarse una validación única en el gateway/i);
  assert.doesNotMatch(plan, /GOS-RV-040 debe cerrar el mecanismo de baja latencia/i);
  assert.ok(!trace.includes('Vincular con F-33 y GOS-RV-040/045'));
  assert.ok(!plan.includes('mantener controles de acceso en los límites sensibles'));
  assert.ok(!plan.includes('ownership/RBAC'));
  assert.ok(!plan.includes('hash unidireccional con salt por usuario'));
  assert.ok(!plan.includes('manteniendo la prohibición de Drive'));
  assert.ok(!plan.includes('Deshabilitar escritura de archivos Drive'));
  assert.ok(plan.includes('los servicios GOS pueden guardar documentos/archivos en la carpeta oficial GOS'));
  assert.doesNotMatch(architecture, /contexto firmado y autorización de acción\/alcance/i);
  assert.doesNotMatch(architecture, /GOS-Auth es el único emisor del contexto de sesión/i);
  assert.doesNotMatch(architecture, /puntos de entrada sensibles sí aplican autorización apropiada/i);
  assert.doesNotMatch(architecture, /GOS-Auth será propietario exclusivo de credenciales, login, hash\\+salt y bloqueo temporal/i);
  assert.doesNotMatch(plan, /Hash\+salt y bloqueo temporal/i);
  assert.doesNotMatch(plan, /mantener sesión simple sin revalidación repetitiva/i);
  assert.doesNotMatch(trace, /Hash\+salt\/bloqueo \| No cumplido/i);
});

test('DATA-135: traceability and ownership matrices no longer require signed context or claims', () => {
  const traceAddendum = trace.slice(trace.lastIndexOf('## Addendum DATA-135'));
  const ownershipAddendum = ownership.slice(ownership.lastIndexOf('## Addendum normativo DATA-135'));
  const revalidationAddendum = revalidation.slice(revalidation.lastIndexOf('## Addendum normativo DATA-135'));
  assert.match(traceAddendum, /quedan supersedidas por Instrucciones.md/i);
  assert.match(ownershipAddendum, /no hay entidad Sesiones, tokens, claims/i);
  assert.match(revalidationAddendum, /quedan supersedidas por la política simple de Instrucciones.md/i);
  const migrationAddendum = migration.slice(migration.lastIndexOf('## Addendum'));
  assert.match(migrationAddendum, /no KDF costosa, salt obligatorio, bloqueo avanzado/i);
  assert.ok(migration.includes('GOS-RV-040 está resuelto a nivel de política simple'));
  assert.ok(structure.includes('GOS-RV-040 está resuelto a nivel de política simple'));
});

test('DATA-135: H-102 security finding is distinct from vehicle consultation H-102/GOS-RV-080', () => {
  assert.match(plan, /H-102-SEC[\s\S]*H-102\/GOS-RV-080 corresponde a consulta vehicular/i);
  assert.match(trace, /H-102-SEC[\s\S]*H-102\/GOS-RV-080/i);
  assert.match(ownership, /H-102-SEC identifica legado de roles en servidor; H-102\/GOS-RV-080 es consulta vehicular/i);
});
