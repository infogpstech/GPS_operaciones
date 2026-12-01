# GOS-DATA-40 — Revalidación Gate 0/F-33 tras DATA-34 a DATA-39

**Fecha:** 2026-12-01  
**Estado:** MATRIZ RECONCILIADA; GATE 0/F-33 SIGUE BLOQUEADO.  
**Base:** `07ac3f9141727706643e06366f652c0cde0a3619` en `v1_work`.  
**Solicitud:** «Continua».

## 1. Evidencia incorporada

| Tarea | Resultado | Límite |
|---|---|---|
| DATA-34 | Fronteras de persistencia, Users externo, raíz Drive y rutas legacy auditadas | Sin Google runtime |
| DATA-35 | Database read wrappers caracterizados; CI 85/85 | No corregido en producción |
| DATA-36 | Migración de Usuarios/Credenciales reconciliada con política simple | Sin exportación/migración real |
| DATA-37 | Overrides Drive caracterizados; CI 87/87 | Raíz oficial real no verificada |
| DATA-38 | Router GOS y Legacy separados | No se cambiaron endpoints/deployments |
| DATA-39 | Etiquetas de tests corregidas; CI 87/87 | Sin cambios funcionales |

D39 Pages run 46742692573: build, deploy y report-build-status SUCCESS.

## 2. Reconciliación de casos AUTH

Quedan **SUPERSEDIDOS POR POLÍTICA VIGENTE 2026-12-01**:
- F33-AUTH-04: KDF costosa/salt obligatorio.
- F33-AUTH-05: sesión firmada, claims, audience y expiración.
- F33-AUTH-06: RBAC/actor/sector autorizados por el backend.
- F33-AUTH-08: localStorage manipulado como prueba de sesión de servidor.

F33-AUTH-03 se reemplaza por hash sencillo SHA-256 conforme a política, sin texto claro. Cuentas heredadas en texto plano/desconocidas requieren cambio de contraseña antes del corte; retirar el fallback plaintext después de migrar.

Permanecen válidos F33-AUTH-01 (username duplicado), F33-AUTH-02 (sector ausente/desconocido, sin default), F33-AUTH-07 (rollback/fuente legacy intacta) y F33-AUTH-09 (no registrar secretos).

## 3. Nuevos criterios

| ID | Caso | Resultado esperado | Bloqueo |
|---|---|---|---|
| F33-SCH-14 | Database read de hoja inexistente | No crear hoja; devolver RESOURCE_NOT_FOUND/SCHEMA_INVALID | Sí |
| F33-DRV-06 | Backup y creación de carpetas | Usar raíz oficial estructural; ignorar RootFolderId operativo/overrides no aprobados | Sí |
| F33-API-03 | Router GOS vs Legacy | GOS_AUTH login, GOS_ADMIN CRUD, CATALOG read-only; Legacy conserva router propio | Sí |
| F33-USR-01 | Users externo/Usuarios local/Usuarios_Sectores | Una fuente GOS con IDs/FKs estables y migración reversible | Sí |
| F33-SEC-01 | Tests sin sesión/middleware | Etiquetar como conformidad de política | No — D39 completado |

## 4. Bloqueos que permanecen

1. SchemaRegistry canónico de todas las tablas/entidades, tipos, IDs, claves únicas, nullable y FKs.
2. Consumidores posicionales y migración a encabezados/SchemaRegistry.
3. Seeds aprobadas; impedir usuarios/relaciones demostrativas.
4. Database read-only sin FindOrCreate.
5. Migración real Usuarios/Credenciales, sin inspección autorizada de datos externos.
6. Raíz Drive GOS oficial y permisos efectivos no verificados.
7. BackupManager: cobertura, checksum, restauración aislada y fallos parciales.
8. Locks, inicialización anidada, concurrencia y recuperación.
9. Triggers instalables reales y consumidores externos.
10. Deployments GOS_AUTH/GOS_ADMIN y demás servicios independientes no verificados.
11. Pruebas runtime Apps Script, rollback y entorno aislado autorizado.

## 5. Dictamen

**GOS-DATA-40: REVALIDACIÓN DOCUMENTAL COMPLETADA. Gate 0/F-33 NO LIBERADO.** Las pruebas mock no equivalen a aceptación F-33 ni autorizan crear hojas, carpetas, triggers, migrar usuarios o desplegar Apps Script.

Siguiente prioridad: GOS-DATA-41 — consolidar inventario canónico de tablas/columnas/IDs/relaciones con procedencia por handler.
