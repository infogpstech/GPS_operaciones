# GOS-DATA-160 — auditoría de contrato de migración de identidad F33-COMP-01 / H-101

**Fecha:** 2026-12-02 · **Rama:** `v1_work` · **Estado:** auditoría estática completada; migración/esquema/despliegue bloqueados.

## 1. Alcance y restricciones
Reconciliar ownership de Usuarios/Credenciales, consumidores actuales y compatibilidad antes de migrar Users externo. Trabajo documental/test-first: no exportar ni modificar Users real; no Google Sheets/Drive; no handlers, frontend, endpoints ni mocks compartidos; no despliegues. `main` intacta. F-33, Gate 0, H-101/GOS-RV-045 y Beta siguen bloqueados.

## 2. Fuentes
Instrucciones.md, README.MD, plan_migracion_usuarios_GOS_AUTH_ADMIN_2026-12-01.md, reconciliacion_usuarios_seguridad_simple_GOS_DATA36_2026-12-01.md, auditorías DATA-155/156/157/159, matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md, schema_registry_preliminar_GOS_F33_2026-12-01.md, servicios `gos-core.js`, `main.js`, `api-config.js` y pruebas DATA-120/123/124/125/126/158.

## 3. Estado observado
- `getGpsPediaUsersSheet()` abre Users externo. `getUserRole`, `handleGetUsersList`, `handleCreateUser`, `handleUpdateUser`, `handleDeleteUser`, `handleVerifyPassword` y `handleChangePassword` consumen esa fuente; CRUD/credenciales realizan escrituras.
- `Usuarios_Sectores` mantiene username/sector en texto sin ID. `handleGetUserSector` consulta esa relación, luego `Tecnicos` y un sector predeterminado. `main.js` también asigna un sector predeterminado si falla la consulta.
- `handleLockSlot` consulta una hoja local `Usuarios` con `Nombre_Usuario`/`Sector` y fallback. SchemaRegistry la clasifica como recurso auxiliar no registrado.
- Login frontend sigue en `AUTH/login`; CRUD, getUserSector, changePassword y verifyPassword usan `GOS_CORE`. `api-config.js` declara AUTH/CATALOG/WRITE/USERS/FEEDBACK/GOS_CORE, no GOS-Admin/GOS-Auth. No se verificó el ServiceRouter de ocho deployments ni el código desplegado de AUTH.
- La UI consume `result.user`: `Nombre_Usuario`, `Nombre_Completo`, `Privilegios`, `Sector`, `ID`. El listado administrativo necesita además `id`, `nombre_usuario`, `nombre_completo`, `privilegios`, `sector`, `telefono`, `correo_electronico`. DATA-158 prueba solo el perfil mínimo, no ambas proyecciones.
- DATA-159 demuestra que 64 hex no prueba procedencia SHA-256. DATA-158-R4 exige etiqueta en fixture/manifiesto sintético, inexistente en Users externo. El plan que habla de hash “reconocible” debe interpretarse con esta limitación.
- `handleChangePassword` solo verifica `currentPassword` si el cliente lo envía. La UI lo envía, pero el handler no lo exige.
- `handleDeleteUser` elimina físicamente la fila externa y desactiva la relación por username.

## 4. Hallazgos
### H-160-01 — H-101 activo: Users externo con escrituras GOS
Consumidores directos identificados en DATA-155 y `gos-core.js`; GOS no es propietario de esa hoja. Bloquea F33-COMP-01 y GOS-RV-045.

### H-160-02 — Fuentes de identidad/sector fragmentadas
Users externo, Usuarios_Sectores, Usuarios local y fallback Tecnicos/sector predeterminado no forman una fuente canónica. Futuro owner propuesto: GOS-Admin para perfil/roles/sectores/relaciones; GOS-Auth para credenciales.

### H-160-03 — Proyección administrativa no probada
DATA-158 cubre perfil de login, pero no el contrato completo de listado administrativo. Derivar prueba sintética de ambas proyecciones y exclusión de credenciales.

### H-160-04 — Procedencia de hashes reales ausente
64-hex no demuestra SHA-256; la clasificación de DATA-158-R4 es sintética. Sin evidencia verificable por cuenta, ResetRequerido; no inferir por regex ni copiar valores.

### H-160-05 — GOS-Admin/GOS-Auth no materializados
Rutas y configuración siguen en AUTH/GOS_CORE; no hay evidencia de ServiceRouter ni deployments GOS independientes. No realizar cutover ni retirar endpoints.

### H-160-06 — currentPassword opcional en handler
El contrato DATA-36 requiere contraseña actual para cambio propio; el handler legacy permite omitirla. Derivar prueba negativa test-only; no corregir producción en esta fase.

### H-160-07 — Baja física y relación por username
La baja elimina fila externa y cambia estado de relación textual. Futuro contrato debe preservar identidad con IDs estables y baja lógica.

### H-160-08 — Consumidores indirectos
`handleGetOvertimeReport` usa `getUserRole`; `handleLockSlot` usa Usuarios local. DATA-93/94 y DATA-84 ya caracterizan parte del flujo. No reabrir H-102-SEC ni implementar RBAC backend: fuera de alcance y supersedido por normativa.

## 5. Decisiones reconciliadas
1. GOS-Admin: Usuarios, Roles, Permisos, Sectores y Usuarios_Sectores. GOS-Auth: Credenciales, hash sencillo y operaciones de contraseña.
2. No sesiones/tokens/claims, KDF costosa, salt obligatorio, bloqueo avanzado ni autorización por rol/sector en cada petición.
3. Conservar temporalmente contratos frontend mediante proyecciones explícitas sin credenciales.
4. No dual-write ni fallback permanente a GPSpedia tras corte.
5. No migrar ni exportar datos hasta autorización, esquema F-33 aprobado, staging aislado, pruebas, respaldo/rollback y aceptación.
6. Credenciales sin procedencia verificable pasan a ResetRequerido.

## 6. Tareas derivadas
- **DATA-161:** pruebas sintéticas de perfil de login y listado administrativo, exclusión de credenciales, sector ausente sin fallback y cambio de contraseña sin currentPassword. Test-only, sin producción/mocks compartidos.
- **DATA-162:** auditar mapa final de acciones/router y consumidores antes del cutover, tras aprobar F-33.
- **DATA-163:** inventario de procedencia de credenciales solo con autorización y entorno restringido fuera del repositorio.
- GOS-RV-045/H-101 no se cierra hasta migración autorizada, validación piloto y rollback.

## 7. Dictamen
F33-COMP-01: caracterización directa existente, requisito global PARCIAL/BLOQUEADO por H-101. Inspección estática; no handlers ejecutados contra Google, datos exportados, deployments contactados ni código modificado. DATA-160 cierra la auditoría documental, no aprueba esquema, migración ni despliegue.
