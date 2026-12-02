# GOS-DATA-157 — brechas de simulación de migración de Usuarios/Credenciales

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría test-first completada; simulación específica pendiente.

## 1. Alcance y fuentes
Se revisan `simulacion_migracion_reversible_GOS_DATA43_2026-12-01.md`, `tests/gos/data43-migration-simulation.test.js`, `tests/gos/data48-sector-user-contract.test.js`, `reconciliacion_usuarios_seguridad_simple_GOS_DATA36_2026-12-01.md`, `plan_migracion_usuarios_GOS_AUTH_ADMIN_2026-12-01.md` y el mapa frontend DATA-156. No se accede a Users real, no se exportan cuentas y no se cambia código productivo.

## 2. Cobertura existente

- DATA-43 simula resolución única de referencias, referencias ambiguas/ausentes, snapshot, no mutación de origen y rollback JSON. Incluye una relación sector-usuario genérica, pero no implementa un flujo de migración de credenciales.
- DATA-48 caracteriza duplicados normalizados de username, relaciones activas/inactivas y referencias vacías, de forma aislada.
- DATA-120/123/124/125/126 caracterizan los consumidores heredados Users; DATA-155 consolidó su cobertura.
- DATA-36 define el diseño reconciliado: Usuarios bajo GOS-Admin, Credenciales bajo GOS-Auth, hash sencillo, no sesiones/tokens, no RBAC servidor y migración reversible sin escritura real.

## 3. Brechas verificadas

### H-157-01 — Separación de perfil y credenciales no simulada
DATA-43 no construye por separado Usuarios y Credenciales ni comprueba que PasswordHash nunca aparezca en el perfil o en la salida destinada a la UI.

### H-157-02 — Clasificación de credenciales heredadas ausente
No hay casos para hash SHA-256 reconocido, texto plano, valor vacío o formato desconocido. La regla vigente requiere conservar solo hashes reconocidos compatibles y marcar el resto como ResetRequerido; nunca copiar texto claro a la nueva tabla ni a excepciones/logs.

### H-157-03 — Duplicidad de identidad no integrada con migración
DATA-48 detecta usernames normalizados ambiguos, pero DATA-43 no bloquea la migración de perfiles duplicados ni genera un informe sintético de excepciones por identidad.

### H-157-04 — Relación Usuario-Sector sin prueba de migración integral
La simulación genérica no valida cardinalidad aprobada, relación activa/inactiva, referencias a sectores inexistentes ni que relaciones ambiguas queden sin resolver. No se debe fijar cardinalidad ni inventar IDs de esquema antes de F-33.

### H-157-05 — Compatibilidad frontend no cubierta por el patrón
DATA-156 identifica propiedades consumidas por main.js: Nombre_Usuario, Nombre_Completo, Privilegios, Sector e ID, además del objeto de listado administrativo. No existe una prueba de adaptador que conserve la forma legacy de result.user sin filtrar credenciales.

### H-157-06 — Rollback no cubre el paquete de identidad
DATA-43 comprueba un snapshot genérico de órdenes/usuarios/relaciones, pero no demuestra round-trip de Usuarios + Credenciales + Usuarios_Sectores ni la ausencia de secretos en el snapshot/documentación. No es evidencia de restauración en Sheets/Drive real.

## 4. Tarea test-only derivada

Preparar una simulación independiente en memoria que:
1. Reciba perfiles sintéticos, credenciales legacy sintéticas y relaciones usuario-sector sintéticas.
2. Use una función de generación de IDs inyectada por el test; no aprobar prefijos/formato ni sustituir el contrato F-33.
3. Separe el perfil (GOS-Admin) de la credencial (GOS-Auth).
4. Clasifique hash reconocido como migrable y plaintext/vacío/desconocido como ResetRequerido, sin copiar el valor claro a la salida.
5. Rechace o aisle usernames normalizados duplicados; no resuelva referencias sectoriales ambiguas/ausentes.
6. Mantenga los objetos fuente intactos y produzca excepciones sin secretos.
7. Permita rollback exacto del snapshot sintético y compruebe compatibilidad del perfil mínimo consumido por la UI.

La simulación no define esquema definitivo, no ejecuta hash real ni KDF, no valida Google Apps Script, y no lee/escribe Users real.

## 5. Restricciones y aceptación

- Test-only, Node built-in y datos sintéticos.
- No modificar `gos-core.js`, `main.js`, `api-config.js`, mocks compartidos ni servicios.
- No usar secretos reales ni registrar hashes/contraseñas reales.
- No añadir sesión, token, KDF, salt obligatorio, bloqueo avanzado ni RBAC de servidor.
- Aceptación: separación de datos; clasificación correcta; duplicados y referencias ambiguas explícitos; cero secretos en salida; fuente inmutable; rollback sintético exacto; compatibilidad de perfil; CI y Code Review.
- Gate 0/F-33, H-101, GOS-RV-045 y Beta permanecen bloqueados.

## 6. Dictamen
La simulación DATA-43 es útil para relaciones genéricas, pero no cubre suficientemente la migración de identidad/credenciales. Se autoriza únicamente preparar una caracterización test-only aislada conforme a DATA-36. No se autoriza migración, SchemaRegistry productivo ni cambios funcionales.
