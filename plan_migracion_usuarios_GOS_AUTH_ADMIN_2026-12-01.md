> **AVISO NORMATIVO — SUPERSEDIDO EL 2026-12-03:** Este plan se conserva como inventario histórico. Las fases de inspección, exportación, importación, conciliación o corte desde Users GPSpedia quedan CANCELADAS. GOS tendrá usuarios/perfiles propios en GOS-Admin y credenciales propias en GOS-Auth. La única integración externa permitida es CATALOG read-only.

# Plan de migración de identidad, usuarios y credenciales GOS — GOS-Auth / GOS-Admin

**Fecha:** 2026-12-01  
**Base:** arquitectura_servicios_GOS.md, matriz RBAC, auditoría del backend y frontend.  
**Estado:** PLAN HISTÓRICO PARCIALMENTE SUPERSEDIDO (2026-12-03). Se conserva como inventario de hallazgos y propuesta de identidad propia GOS; queda CANCELADA toda migración, inspección, exportación o importación desde Users de GPSpedia.

> Directiva vigente: GOS tendrá usuarios propios. GOS-Admin será propietario de perfiles y administración; GOS-Auth será propietario de credenciales. No consultar ni migrar Users de GPSpedia. La única integración externa es CATALOG read-only. Las fases históricas de migración externa no deben ejecutarse.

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

## 5. Creación nativa de usuarios GOS — reemplaza cualquier migración externa

No existe fase de inspección, exportación, importación, sincronización ni corte desde Users de GPSpedia.
1. Crear esquema Usuarios bajo GOS-Admin, Credenciales bajo GOS-Auth y Usuarios_Sectores bajo GOS-Admin, con IDs estables y constraints aprobadas en F-33/DATA-169.
2. Definir contratos para alta inicial de administradores, creación de usuarios, asignación de rol/sector, cambio y restablecimiento de contraseña. Los registros se crean de nuevo dentro de GOS; no se importan perfiles ni hashes desde GPSpedia.
3. Resolver handleLockSlot, reportes y consumidores que consultan Users externo o Usuarios auxiliar: usar el contrato GOS propietario correspondiente, sin fallback externo.
4. Probar solo con fixtures sintéticos y Spreadsheet falso/aislado. No usar usuarios, contraseñas, hashes ni datos personales reales.
5. Eliminar del runtime GOS helpers, endpoints, configuraciones y referencias a AUTH/USERS/WRITE/FEEDBACK de GPSpedia. CATALOG permanece separado y read-only.
6. No cerrar H-101/GOS-RV-045 hasta demostrar mediante búsqueda global y pruebas que no queda consumidor de Users externo ni escritura a GPSpedia.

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


## DIRECTIVA VIGENTE — IDENTIDAD PROPIA GOS; USERS GPSpedia EXCLUIDO (2026-12-03)
El usuario aclaró: «el servicio de user externo ya no debe estar, la plataforma debe de tener su propio servicio de users, lo unico que debe de utilizar de gpspedia es el catalogo».
GOS tendrá su propio subsistema con persistencia GOS: GOS-Admin administra Usuarios, perfiles, roles, permisos y sectores; GOS-Auth administra Credenciales y autenticación. No se crea un noveno deployment GOS-Users por inferencia. La única integración externa permitida es GPSpedia/CATALOG read-only; quedan excluidos AUTH, USERS, WRITE, FEEDBACK y la hoja Users.
La selección inicial D23=A para inspección read-only queda REVOCADA/SUPERSEDIDA. Prohibido conectar, inspeccionar, consultar, exportar, copiar, importar, sincronizar, modificar, borrar o migrar Users de GPSpedia. Las cuentas se crearán nativamente en GOS, sin migración.
H-101/GOS-RV-045 sigue abierto como deuda de código: retirar dependencias externas y sustituirlas por contratos GOS-Admin/GOS-Auth, incluyendo consumidores indirectos como lockSlot y reportes. No tocar GPSpedia ni datos reales; probar con fixtures sintéticos. No cerrar hasta demostrar cero dependencias externas.
