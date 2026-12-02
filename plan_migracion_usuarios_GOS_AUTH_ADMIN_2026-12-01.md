# Plan de migración de identidad, usuarios y credenciales GOS — GOS-Auth / GOS-Admin

**Fecha:** 2026-12-01  
**Base:** arquitectura_servicios_GOS.md, matriz RBAC, auditoría del backend y frontend.  
**Estado:** contrato de migración propuesto; no se ha exportado ni migrado información real.

## 1. Estado actual verificado

### Frontend
- main.js ejecuta AUTH/login y guarda result.user en localStorage mediante AppState.setUser.
- La restauración de sesión lee el objeto localStorage y muestra la aplicación sin validación backend de sesión.
- routeAction envía únicamente action y payload; no adjunta un contexto de identidad verificable.
- Después del login, el frontend solicita el sector por GOS_CORE/getUserSector enviando el username.
- El formulario exige currentPassword para cambio de contraseña, pero esa obligación no está garantizada por el handler.

### Backend
- getGpsPediaUsersSheet abre la hoja Users del Spreadsheet externo.
- getUserRole, getUsersList, createUser, updateUser, deleteUser, verifyPassword y changePassword dependen de esa hoja.
- Contrato externo implícito A:H: ID, username, hash/contraseña, privilegios, teléfono, correo, nombre completo y campo reservado.
- createUser asigna ID = data.length; updateUser escribe columnas B:G por índice fijo.
- verifyPassword acepta SHA-256 sin salt y también compara contra texto plano.
- changePassword permite omitir currentPassword.
- Usuarios_Sectores es local GOS, pero se relaciona por username/sector en texto y no tiene ID.
- handleLockSlot consulta Usuarios local, hoja sin encabezados, y espera Nombre_Usuario/Sector; si no encuentra, usa San Pedro Sula como fallback.
- getUserSector puede usar Tecnicos como fuente alternativa y devolver un sector predeterminado; no es una fuente de identidad confiable.
- No existe una separación de perfil de usuario y credenciales en el esquema actual.

## 2. Propiedad y límites

| Dato/operación | Propietario único | Lectura permitida |
|---|---|---|
| Perfil de usuario, estado, nombre y contacto | GOS-Admin | GOS-Auth y dominios por proyección |
| Roles, permisos, sectores y relaciones | GOS-Admin | GOS-Auth y dominios autorizados |
| Hash, salt, intentos fallidos, bloqueo y cambio de contraseña | GOS-Auth | Solo GOS-Auth |
| Sesión/contexto firmado | GOS-Auth emite | Los ocho deployments verifican localmente |
| Auditoría de administración/seguridad | GOS-Admin | Lectura restringida a administradores autorizados |

GOS-Admin nunca almacena hash/salt. GOS-Auth no administra perfiles, roles ni sectores. Ningún servicio GOS consulta la hoja Users de GPSpedia después de la migración. CATALOG permanece como única integración externa read-only.

## 3. Esquema objetivo propuesto

### 3.1 Usuarios — propietario GOS-Admin

| Campo | Tipo lógico | Regla |
|---|---|---|
| ID | string | PK estable e inmutable |
| Username | string | Requerido; único tras normalización |
| NombreCompleto | string | Requerido |
| RoleID | string | FK a Roles.ID |
| Estado | enum | Activo, Inactivo, Suspendido |
| Telefono | string | Opcional; normalizado |
| Correo | string | Opcional; normalizado |
| FechaCreacion | timestamp | Server-side |
| FechaActualizacion | timestamp | Server-side |
| VersionPermisos | integer | Incrementa al cambiar rol/permisos/sector |

No almacenar contraseña, hash, salt ni token en Usuarios.

### 3.2 Credenciales — propietario GOS-Auth

| Campo | Tipo lógico | Regla |
|---|---|---|
| ID | string | PK propio |
| UsuarioID | string | FK única a Usuarios.ID |
| PasswordHash | string | Derivado con KDF aprobada |
| Salt | string | Aleatorio individual |
| KDFVersion | string | Identifica algoritmo/parámetros |
| IntentosFallidos | integer | Server-side |
| BloqueadoHasta | timestamp/null | Bloqueo temporal |
| FechaCambioPassword | timestamp | Server-side |
| UltimoLogin | timestamp/null | Server-side |
| EstadoCredencial | enum | Activa, ResetRequerido, Bloqueada |

La contraseña nunca se devuelve ni se registra. No usar SHA-256 simple sin salt ni almacenar texto plano.

### 3.3 Usuarios_Sectores — propietario GOS-Admin

| Campo | Tipo lógico | Regla |
|---|---|---|
| ID | string | PK propio |
| UsuarioID | string | FK Usuarios.ID |
| SectorID | string | FK Sectores.ID |
| Estado | enum | Activo/Inactivo |
| FechaAsignacion | timestamp | Server-side |
| FechaFin | timestamp/null | Para historial |

Si un usuario puede pertenecer a varios sectores, la relación será N:M y el contexto firmado incluirá solo los sectores autorizados. Si la política es una sola división, se valida cardinalidad 0..1 y se impide duplicado.

### 3.4 Roles / Permisos / Sectores

- Roles: ID, NombreNormalizado único, Nivel, Estado.
- Permisos: ID, RoleID, Módulo, Acción, Alcance, Estado; unicidad RoleID+Módulo+Acción+Alcance.
- Sectores: ID, NombreNormalizado único, Estado.
- Los nombres visibles no se usan como claves foráneas.

## 4. Contrato de credenciales y autenticación

1. GOS-Auth recibe username/password sobre TLS, aplica normalización consistente y consulta su propia tabla Credenciales más el estado del perfil GOS-Admin.
2. El verificador compara usando una KDF con salt individual y versión. El algoritmo y costo deben ser compatibles con Apps Script y medirse con un test de rendimiento aislado antes de aprobarlo.
3. Tras varios intentos fallidos se aplica bloqueo temporal en Credenciales, con límite y ventana definidos en política de seguridad.
4. El cambio propio exige contraseña actual. El restablecimiento administrativo es un flujo separado, auditable y no equivale a cambio propio.
5. GOS-Auth emite un contexto firmado con sub/UsuarioID, roleId, sectorIds, permisos/versión, sessionId, issuedAt, expiresAt, audience y versión de esquema.
6. No hay llamadas de introspección ni refresh entre servicios. Cada deployment GOS verifica localmente la firma, expiración, audiencia y permisos requeridos una vez al recibir la petición pública. La UI no es frontera de seguridad.
7. El token/contexto no contiene contraseña, hash, salt ni datos personales innecesarios. El frontend conserva solo el contexto firmado y un perfil mínimo de presentación.
8. El tiempo de vida y la política de cambio de permisos deben limitar la ventana de claims antiguos. La revocación distribuida no se asume; el mecanismo criptográfico y la caducidad deben aprobarse en la prueba técnica de Apps Script.
9. El mecanismo de firma no se implementa hasta demostrar en Apps Script la API criptográfica disponible, protección de secretos por ScriptProperties, verificación en los ocho proyectos y rotación segura. No poner secretos en frontend ni repositorio.

## 5. Migración desde Users externo

### Fase A — preparación sin escritura
1. Obtener autorización y exportación controlada, de solo lectura, del origen Users y Usuarios_Sectores; no guardar contraseñas ni hashes en logs, commits ni informes.
2. Capturar conteos, duplicados, usernames normalizados, IDs, roles, sectores y estado; los datos reales permanecen en un archivo/entorno restringido fuera del repositorio.
3. Mapear privilegios heredados a Roles.ID y sector a Sectores.ID. Registros sin rol/sector inequívoco pasan a revisión manual; no asignar sector predeterminado.
4. Clasificar credenciales heredadas: hash SHA-256 reconocible, texto plano, formato desconocido, vacía.
5. Preparar una tabla de correspondencia legacy ID -> UsuarioID GOS, sin publicar valores.

### Fase B — carga aislada
1. Crear Usuarios, Credenciales, Usuarios_Sectores y catálogos GOS en un Spreadsheet aislado.
2. Generar IDs GOS estables; no reutilizar data.length como ID.
3. Migrar perfiles y relaciones; validar unicidad, FK, cardinalidad, estado y conteos.
4. Para hashes SHA-256 heredados, permitir una verificación transitoria única y rehash con KDF nueva al login exitoso, si la compatibilidad se prueba. Para texto plano o formato desconocido, no copiar la contraseña en claro: marcar ResetRequerido y exigir restablecimiento seguro.
5. Nunca copiar credenciales a Usuarios ni mantener dual-write con GPSpedia.
6. Probar login, bloqueo, cambio propio, reset administrativo, usuario inactivo, rol/sector cambiado y cuentas duplicadas con datos sintéticos.

### Fase C — corte
1. Validar cuentas de prueba por cada rol y sector, incluyendo privilegios denegados.
2. Hacer Code Review, comparación contra exportación restringida y confirmar respaldo/rollback.
3. Cambiar ServiceRouter para que login vaya a GOS-Auth y CRUD vaya a GOS-Admin; no usar AUTH/USERS/WRITE/FEEDBACK.
4. GOS-Auth y los otros siete deployments validan el contexto firmado localmente; routeAction adjunta el contexto a las acciones GOS.
5. Mantener la fuente legacy intacta y fuera del flujo activo; no borrar ni modificar registros en GPSpedia.
6. Si falla el corte, volver a la versión anterior de la aplicación como rollback controlado; no agregar fallback permanente a GPSpedia en el nuevo runtime.

## 6. Contratos de API propuestos

| Dominio | Acción | Entrada mínima | Resultado |
|---|---|---|---|
| GOS-Auth | login | username, password | contexto firmado + perfil mínimo |
| GOS-Auth | logout | contexto firmado | cierre local/limpieza cliente; revocación distribuida no asumida |
| GOS-Auth | changeOwnPassword | currentPassword, newPassword | confirmación sin datos sensibles |
| GOS-Auth | verifyIdentity | contexto + reautenticación puntual | prueba de identidad para acción de firma sensible |
| GOS-Auth | adminResetCredential | UsuarioID, motivo, autorización Admin | ResetRequerido / credencial temporal segura |
| GOS-Admin | listUsers | filtros permitidos | proyección por rol/sector |
| GOS-Admin | createUser | perfil, RoleID, SectorID(s) | UsuarioID |
| GOS-Admin | updateUserProfile | UsuarioID, campos permitidos | perfil actualizado |
| GOS-Admin | deactivateUser | UsuarioID, motivo | baja lógica y aumento de VersionPermisos |
| GOS-Admin | assignSector | UsuarioID, SectorID | relación versionada |
| GOS-Admin | setRole | UsuarioID, RoleID | cambio auditado |

Todos los comandos mutadores requieren contexto verificado, permiso, alcance, validación de campos, idempotency key cuando aplique y auditoría. Los payloads no pueden declarar actor/rol/sector como autoridad.

## 7. Pruebas bloqueantes

- KDF: salt individual, hash inválido, migración legacy, comparación constante, coste Apps Script.
- Auth: username inexistente, inactivo, password incorrecto, bloqueo temporal, reintento, cambio/reset.
- Sesión: firma alterada, expiración, audience incorrecta, claims faltantes, versión/permiso antiguo, sesión de otro usuario.
- RBAC: cada rol y sector, acceso cruzado, escalamiento de privilegios, payload actor falsificado.
- Migración: duplicados, IDs repetidos, roles no mapeados, sector ausente, relación huérfana, hash plaintext, rollback.
- Frontend: localStorage manipulado, sesión expirada, logout, cambio de usuario y routeAction sin contexto.
- Independencia: ninguna llamada runtime a AUTH/USERS/WRITE/FEEDBACK de GPSpedia; solo CATALOG read-only.
- Auditoría: no registrar password, hash, salt, token ni PII innecesaria.

## 8. Dictamen

La separación de propiedad GOS-Auth/GOS-Admin y el plan de migración quedan documentados. No se exportaron ni migraron usuarios reales. La KDF, firma, expiración y cutover deben demostrarse con harness y pruebas aisladas. **GOS-RV-040 está resuelto a nivel de política simple. GOS-RV-045 (migración de usuarios) y Gate 0/F-33 siguen bloqueados para implementación funcional.**


---

## Addendum normativo — simplificación de autenticación y migración (2026-12-01)

Este addendum prevalece sobre las secciones anteriores que contradigan `Instrucciones.md` vigente.

1. Se elimina del diseño objetivo sesión/contexto firmado, claims, sessionId, audience, expiración/revocación distribuida, middleware y verificación local en cada deployment.
2. GOS-Auth se limita a login/verificación/cambio de contraseña con hash sencillo SHA-256 conforme a la política; no KDF costosa, salt obligatorio, bloqueo avanzado ni rondas adicionales. Documentar la limitación del hash y no guardar texto claro.
3. GOS-Admin mantiene perfiles, roles, permisos, sectores y Usuarios_Sectores. El frontend organiza visibilidad/acciones. Los handlers no autorizan por rol/sector ni confían en requestorUsername como actor.
4. Credenciales se reduce a ID, UsuarioID, PasswordHash, HashVersion, Estado y Fecha_Cambio. No incluir sesiones, tokens, claims, KDFVersion, contador de intentos ni BloqueadoHasta.
5. Usuarios y Usuarios_Sectores conservan IDs estables/FKs. lockSlot deja de usar Usuarios local sin esquema y no asigna sector por defecto cuando falte relación.
6. Login devuelve perfil mínimo compatible con result.user; AppState/localStorage es estado de interfaz, no sesión validada. No repetir llamadas de autenticación.
7. El cambio propio exige currentPassword y newPassword. No se incorpora autorización de rol en el servidor.
8. La migración sin escritura, staging aislado, IDs estables, comparación, rollback y no dual-write permanecen vigentes. No exportar/migrar datos reales sin autorización.
9. El token del portal público es un enlace de alcance limitado, no una sesión interna; sigue bajo su auditoría específica.

El expediente `reconciliacion_usuarios_seguridad_simple_GOS_DATA36_2026-12-01.md` contiene el contrato actualizado.
