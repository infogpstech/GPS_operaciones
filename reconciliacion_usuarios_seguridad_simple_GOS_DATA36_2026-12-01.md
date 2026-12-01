# GOS-DATA-36 — Reconciliación de usuarios y credenciales con la política vigente

**Fecha:** 2026-12-01  
**Estado:** DISEÑO RECONCILIADO; migración e implementación pendientes de F-33.  
**Base:** `e6a7f3755991ead6439519e6d4a41aa4739d73e0` en `v1_work`.  
**Solicitud:** «Continua».

## 1. Motivo

El plan de migración, la investigación RBAC y la matriz de permisos contienen decisiones anteriores que exigen KDF costosa, salt individual, contexto firmado, sesiones, claims, middleware y autorización en servidor. La política vigente de `Instrucciones.md` reemplaza expresamente esos requisitos: seguridad proporcional y simple; roles/permisos/visibilidad organizados por frontend; servidores como capa ligera de comunicación con Sheets; sin sesiones, middleware, RBAC de servidor, KDF costosa ni validaciones remotas repetidas.

La independencia de GOS respecto de GPSpedia y la necesidad de una fuente propia de usuarios/credenciales siguen vigentes. Migrar usuarios no significa implementar autenticación avanzada.

## 2. Estado actual observado

- `main.js` llama `AUTH/login`, guarda `result.user` en AppState/localStorage y utiliza el perfil para la interfaz.
- `Utilidades/api-config.js` conserva AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE.
- `getGpsPediaUsersSheet()` abre la hoja externa Users. Listado, rol, creación, actualización, eliminación, verificación y cambio de contraseña dependen de esa fuente.
- El contrato externo es posicional A:H; createUser genera ID con `data.length`, updateUser escribe por índices fijos y deleteUser elimina la fila.
- `hashPassword` usa SHA-256 simple; `verifyPassword` también admite coincidencia en texto plano.
- `changePassword` verifica `currentPassword` solo si el cliente lo envía.
- `Usuarios_Sectores` usa username/sector como texto, sin IDs de relación.
- `handleLockSlot` abre una hoja local `Usuarios` sin encabezados declarados y usa un sector por defecto cuando no encuentra al usuario.
- `handleGetUserSector` consulta Usuarios_Sectores y después Tecnicos, con fallback de sector.
- No se exportaron datos reales ni se inspeccionó la hoja externa.

## 3. Decisiones vigentes

### Separación de datos, no de sesiones
- GOS-Admin es propietario de perfiles, roles, permisos, sectores y relaciones usuario-sector.
- GOS-Auth es propietario de verificación/cambio de contraseña y del hash sencillo.
- No crear tabla de sesiones, tokens internos, claims firmadas, sessionId, audience, expiración/revocación distribuida ni middleware.
- GOS-Auth puede devolver un perfil mínimo al iniciar sesión. Si consulta a GOS-Admin, será una lectura puntual al login, no una verificación repetida por acción.
- AppState/localStorage es estado de interfaz; no es sesión criptográficamente validada ni protección contra llamadas directas.

### Responsabilidad del frontend y servidores
- La UI utiliza roles y permisos para mostrar/ocultar opciones y organizar acciones.
- Los handlers no llaman `getUserRole` para autorizar, ni validan sesión, firma, rol, privilegio o sector del solicitante.
- `requestorUsername`, si se conserva temporalmente para trazabilidad, es un valor declarado por la interfaz, no un actor autenticado.
- La matriz RBAC se conserva como matriz funcional de frontend, no como controles para los servidores.
- Se mantienen validaciones técnicas mínimas: estructura/tipos del payload, campos requeridos, IDs únicos, FKs, existencia de hojas/rangos y prevención de corrupción accidental.

### Hash de contraseña
- Mantener el nivel simple solicitado: SHA-256 según el mecanismo actual; no añadir KDF costosa, iteraciones deliberadas ni arquitectura criptográfica avanzada.
- No guardar ni registrar contraseñas en texto claro.
- Documentar que SHA-256 simple no es resistente a ataques de diccionario si se obtiene el hash; no presentarlo como seguridad avanzada.
- Clasificar formatos heredados: SHA-256 reconocible, texto plano, vacío o desconocido.
- No copiar contraseñas en claro a hojas GOS, archivos, logs, commits o reportes. Las cuentas cuyo origen solo tenga texto plano o formato desconocido requieren cambio de contraseña antes del corte.
- Después del corte, retirar el fallback que compara la contraseña ingresada directamente con el valor almacenado.
- El cambio propio exige `currentPassword` y `newPassword`; si falta la actual, debe fallar.

## 4. Esquema propuesto, pendiente F-33

Todas las hojas deberán cumplir el contrato global: ID estable, encabezados normalizados, relaciones por IDs, estilo y filtro. Los campos son propuesta, no se inicializan en esta tarea.

**Usuarios — GOS-Admin:** ID, Nombre_Usuario (único normalizado), Nombre_Completo, RoleID, Estado, Telefono, Correo_Electronico, Fecha_Creacion, Fecha_Actualizacion. No guardar contraseña/hash/token.

**Credenciales — GOS-Auth:** ID, UsuarioID (FK única a Usuarios.ID), PasswordHash, HashVersion, Estado (Activa/ResetRequerido), Fecha_Cambio. No crear columnas de sesión, token, claims, KDF, bloqueo avanzado ni revocación.

**Usuarios_Sectores — GOS-Admin:** ID, UsuarioID, SectorID, Estado, Fecha_Asignacion, Fecha_Fin. Definir cardinalidad permitida; no usar nombres visibles como FK.

Roles, Permisos y Sectores permanecen como catálogos de GOS-Admin consumidos por la UI. Los permisos describen visibilidad/funciones del frontend, no un motor RBAC en handlers.

## 5. Contratos propuestos

| Servicio | Acción | Entrada | Resultado |
|---|---|---|---|
| GOS-Auth | login | username, password | verifica hash/estado y devuelve perfil mínimo `user`; no emite token |
| GOS-Auth | changePassword | username, currentPassword, newPassword | exige contraseña actual y guarda nuevo hash |
| GOS-Auth | verifyPassword | username, password | confirmación simple; no crea sesión |
| GOS-Admin | getUsersList | filtros UI opcionales | perfiles mínimos; nunca hashes |
| GOS-Admin | createUser | perfil, RoleID, SectorID | valida campos, unicidad y relaciones |
| GOS-Admin | updateUser | UsuarioID y allowlist | actualiza perfil |
| GOS-Admin | deactivateUser | UsuarioID | baja lógica para preservar referencias |
| GOS-Admin | getUserSector | UsuarioID/clave normalizada | devuelve relación operativa existente |

Conservar temporalmente la forma de `result.user` y las propiedades que consume `main.js` mediante adaptador frontend. El perfil puede exponer nombres legacy mientras el esquema persiste RoleID/SectorID.

## 6. Correcciones necesarias en la migración

1. Sustituir Users externo por Usuarios/Credenciales GOS; GOS no escribe en GPSpedia.
2. Eliminar la doble fuente externa/local. lockSlot y getUserSector deben usar Usuarios_Sectores canónico.
3. Si falta sector, devolver error de dato incompleto; no fallback a Tecnicos ni “San Pedro Sula”.
4. Reemplazar IDs basados en `data.length` por generador estable F-33.
5. Reemplazar índices físicos por encabezados/SchemaRegistry.
6. Eliminar comprobaciones de rol/privilegios del servidor en getUsersList/createUser/updateUser/deleteUser; la UI controla visibilidad.
7. Conservar validaciones técnicas de campos, IDs, FKs y tipos.
8. Migrar login a GOS-Auth y CRUD a GOS-Admin; retirar servicios legacy solo tras verificar consumidores. CATALOG sigue read-only.
9. El token del portal público queda fuera de este diseño: es un enlace limitado a una orden, no una sesión interna.

## 7. Migración reversible

**A — inventario read-only:** obtener autorización para inspeccionar Users, Usuarios_Sectores, Usuarios local, Roles y Sectores; registrar conteos, duplicados, IDs, roles y sectores sin copiar credenciales a documentos; resolver manualmente cuentas/sectores ambiguos.

**B — entorno aislado:** crear esquema de prueba con IDs/FKs estables; migrar perfiles y relaciones; copiar únicamente hashes reconocidos compatibles; marcar ResetRequerido para plaintext/vacío/desconocido; validar conteos, unicidad, relaciones y respuesta; sin dual-write ni escritura GPSpedia.

**C — corte:** enrutar login a GOS-Auth y CRUD a GOS-Admin; conservar `result.user` para compatibilidad; verificar que no quedan consumidores GOS de AUTH/USERS/WRITE/FEEDBACK; mantener fuente legacy intacta; rollback revirtiendo frontend/rutas sin pérdida.

No se exportan, cargan ni migran datos reales en esta tarea.

## 8. Pruebas futuras

- Login correcto/incorrecto, usuario inexistente/inactivo y hash incorrecto.
- Cambio propio sin currentPassword debe fallar.
- Ninguna respuesta incluye PasswordHash.
- Hash heredado reconocido y ResetRequerido para plaintext/desconocido; no se copia texto claro.
- Username/ID duplicado, FKs huérfanas y cardinalidad inválida.
- Usuario sin sector: error explícito, sin fallback a Tecnicos ni sector predeterminado.
- Compatibilidad del objeto `result.user`.
- Handlers sin validación de roles/sesiones/firmas; solo integridad técnica.
- Sin escrituras GOS a GPSpedia/CATALOG.
- Migración reversible con fuente legacy intacta.

## 9. Dictamen

**GOS-DATA-36: DISEÑO RECONCILIADO CON LA POLÍTICA VIGENTE.** Se mantiene la separación GOS-Admin/GOS-Auth y la migración reversible, pero se eliminan del diseño sesiones firmadas, claims, middleware, RBAC de servidor y KDF costosa. La migración real sigue bloqueada por Gate 0/F-33 y falta de inspección autorizada. No se cambió código ni se migraron usuarios.
