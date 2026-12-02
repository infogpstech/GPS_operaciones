# GOS-DATA-97 — Auditoría global de referencias de almacenamiento y límites de despliegue (2026-12-02)

## 1. Objetivo
Completar la búsqueda global pendiente en archivos/servicios para determinar si existen hojas auxiliares dinámicas adicionales y delimitar qué fuentes pertenecen realmente al almacenamiento GOS.

## 2. Fuentes activas de GOS inspeccionadas
Se inspeccionaron main.js, services/gos/gos-core.js, services/gos/despachador.js, Utilidades/api-config.js, Utilidades/helpers.js, Motores de negocio (agenda, autenticación, búsqueda, consultas, despachador, planificación, reportes y sincronización), index.html, portal.html, Interfaces/HTML/portal.html, migracion.html y service-worker.js.
Resultado: services/gos/gos-core.js es el único módulo activo GOS inspeccionado que invoca directamente SpreadsheetApp/DriveApp/PropertiesService/LockService. Los demás módulos consultan la API o coordinan UI; no realizan acceso directo a Sheets/Drive.

## 3. Inventario dinámico dentro de gos-core.js
- initializeSystem declara 17 hojas por nombre dinámico desde su arreglo config.
- findOrCreateSheet contiene 24 nombres locales literales observados, incluyendo Usuarios (hoja local auxiliar).
- logToSheet recibe nombre dinámico, pero todos los call sites observados usan solo Auditoria o Logs.
- Database acepta tableName dinámico; sus métodos se invocan desde BackupManager con una lista fija de 10 tablas. No se encontraron otros call sites que pasen nombres arbitrarios.
- BackupManager lee únicamente las 10 hojas fijas configuradas; BackupStorageDestination escribe respaldos en la carpeta propia GOS, conforme a Instrucciones.md.
- getUserRole lee Users desde el Spreadsheet externo GPSpedia. Además, handleGetUsersList/handleVerifyPassword leen esa hoja; handleCreateUser usa appendRow; handleUpdateUser/handleChangePassword usan setValue; handleDeleteUser usa deleteRow.
- Unión de initializeSystem + nombres locales literales + logToSheet: 27 tablas locales registradas, más Users externo = 28 recursos del catálogo. Usuarios local es un recurso adicional auxiliar/no aprobado, ya caracterizado en DATA-84.

## 4. Hallazgo normativo crítico — Users externo y roles de servidor
- main.js consume activamente getUsersList/createUser/updateUser/deleteUser/verifyPassword/changePassword y getOvertimeReport.
- GOS core lee y escribe Users externo mediante los handlers indicados; esto contradice README.MD, que exige independencia de GPSpedia y prohíbe convertir USERS heredado en dependencia de escritura.
- getUserRole y getOvertimeReport aplican controles de rol en servidor; esto contradice Instrucciones.md §3, que indica que el servidor no autentica ni valida roles/permisos por solicitud.
- H-101 EXTERNAL-USERS-WRITE y H-102 SERVER-ROLE-CHECKS son bloqueadores normativos. DATA-92/93 caracterizan el comportamiento actual, no lo aprueban. No se modificó código ni se accedió a GPSpedia real.

## 5. Fuentes separadas del almacenamiento GOS
- services/GPSpedia/catalog.js contiene acceso directo al Spreadsheet de GPSpedia/CATALOG y funciones de escritura del feed. No se encontró importación explícita desde los puntos de entrada/módulos activos de GOS.
- La auditoría previa auditoria_fuentes_CATALOG_2026-11-30.md (H-99/H-100) confirma que el repositorio no identifica deployment ni manifiesto de CATALOG; su procedencia externa sigue sin verificarse. No atribuir sus hojas al SchemaRegistry GOS ni modificar/desplegar ese archivo.
- Legacy/catalog, Legacy/users, Legacy/write, Legacy/auth, Legacy/feedback y Legacy/utilities contienen accesos directos a SpreadsheetApp/DriveApp, pero pertenecen a código Legacy. README.MD prohíbe convertir AUTH/WRITE/USERS/FEEDBACK heredados en dependencias de escritura de GOS. No se encontraron imports desde el flujo activo inspeccionado.
- El único appsscript.json encontrado está en Legacy/imagen; no hay .clasp.json ni manifiesto/deployment de GOS/GPSpedia-CATALOG en el árbol revisado.

## 6. Resultado frente al SchemaRegistry
No se encontraron nuevas hojas auxiliares dinámicas activas de GOS aparte de Usuarios local. Los nombres dinámicos actuales quedan acotados a initializeSystem, Auditoria/Logs y la lista fija de BackupManager. El wrapper Database sigue aceptando cualquier tableName, por lo que cualquier nuevo call site debe agregarse a la matriz antes de aprobar cambios.

## 7. Límites
La búsqueda es estática sobre el snapshot v1_work. No demuestra qué código está desplegado en Apps Script, qué Script Properties/IDs están activos ni si hay consumidores externos. No se consultó Google Sheets/Drive real, no se verificaron triggers live y no se modificaron CATALOG/Legacy.

## 8. Dictamen
- DATA-97 resuelve la búsqueda global de recursos activos en el repositorio: no hay hojas GOS adicionales no inventariadas, aparte de Usuarios local ya registrada como auxiliar no aprobada.
- El SchemaRegistry conserva 28 recursos actuales (27 locales + Users externo) y 4 entidades candidatas; Usuarios local no se cuenta como tabla aprobada. El uso de Users externo no cumple el contrato normativo vigente.
- H-99/H-100 de procedencia/deployment CATALOG siguen abiertos por depender de verificación externa.
- Gate 0/F-33 permanece bloqueado por H-101/H-102 y las decisiones D96; no implementar, desplegar ni ejecutar Beta.

**Estado: AUDITORÍA ESTÁTICA COMPLETADA; TEST DE INVENTARIO PENDIENTE.**

## Test estático añadido (2026-12-02)
- Test: tests/gos/data97-active-storage-inventory.test.js; cubre límite de módulos activos, reconciliación de 17 hojas initializeSystem + 24 nombres literales + Auditoria/Logs + 10 tablas fijas BackupManager, y marcador H-101/H-102.
- El test codifica el conflicto externo Users y los checks de rol como hallazgo normativo conocido, no como comportamiento aprobado.
- CI pendiente.


## Revisión del test DATA-97 (2026-12-01)
- Revisión del tercer caso encontró patrones de aserción que no coincidían con la redacción real de Instrucciones.md/README.MD y una selección de función por prefijo que podía capturar handleUpdateUserSector.
- Se corrigieron las expresiones para comprobar el texto normativo vigente, se delimitaron handlers por nombre exacto y se añadieron aserciones de getUserRole y handleGetOvertimeReport.
- La corrección es exclusivamente test-only; no modifica el hallazgo H-101/H-102 ni aprueba el comportamiento observado.
- CI y Code Review continúan pendientes; no declarar la prueba validada hasta obtener evidencia reproducible.


### Ajuste adicional de delimitación
La segunda revisión detectó que el selector de handleCreateUser todavía terminaba en la primera coincidencia del prefijo handleUpdateUser, que corresponde a handleUpdateUserSector. Se cambió a límites exactos con paréntesis. La corrección solo afecta tests/gos/data97-active-storage-inventory.test.js; CI/Code Review siguen pendientes.
