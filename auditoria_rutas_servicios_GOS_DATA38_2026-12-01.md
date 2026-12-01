# GOS-DATA-38 — Inventario de rutas AUTH/USERS/WRITE/FEEDBACK y migración GOS

**Fecha:** 2026-12-01  
**Rama:** `v1_work`  
**Estado:** AUDITORÍA Y CONTRATO DE MIGRACIÓN COMPLETADOS; cambios de endpoints pendientes.  
**Dependencia:** GOS-DATA-34/H-135 y GOS-DATA-36.

## 1. Solicitud
«Continua».

## 2. Hallazgos del frontend GOS

### 2.1 Enrutador GOS
`Utilidades/api-config.js` declara AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE. No declara todavía GOS_AUTH ni GOS_ADMIN.

En `main.js` se localizaron 62 llamadas literales a `routeAction`:
- GOS_CORE: 60 llamadas, 38 acciones distintas.
- AUTH: una llamada a `login`.
- CATALOG: una llamada a `getCatalogData`.
- WRITE/USERS/FEEDBACK: ninguna llamada literal desde `main.js`.

El login actual de GOS usa AUTH externo. Las operaciones de usuarios/contraseñas siguen dentro de GOS_CORE y leen/escriben Users externo de GPSpedia.

### 2.2 Portal
`Interfaces/HTML/portal.html` consulta `GOS_CORE/getClientPortalData`; no utiliza los servicios de identidad de GPSpedia.

## 3. Hallazgos de Legacy GPSpedia

La PWA histórica tiene su propio `Legacy/gpspedia/api-config.js`, distinto de `Utilidades/api-config.js`. Ese módulo define ACTION_TO_SERVICE_MAP y consumidores de:
- AUTH: login y validateSession.
- CATALOG: navegación, catálogo y dropdowns.
- WRITE: sugerencias, verificación de vehículo y altas/actualizaciones de cortes e información complementaria.
- USERS: listado, creación, actualización, eliminación, cambio de contraseña y perfil.
- FEEDBACK: likes, reportes, contacto, inbox, respuestas, resolución y logs.
- UTILITIES: migraciones internas.
- LEGACY: registro de errores frontend.

Consumidores localizados:
- `Legacy/gpspedia/auth.js`: login y validateSession, con su estado local heredado.
- `Legacy/gpspedia/main.js`: envío de formulario de contacto.
- `Legacy/gpspedia/ui.js`: likes, reportes, actividad e inbox/respuestas.
- `Legacy/gpspedia/users.html`: gestión de usuarios mediante routeAction dinámico y logging remoto.
- `Legacy/auth`, `Legacy/users`, `Legacy/write`, `Legacy/feedback`, `Legacy/catalog` y `Legacy/utilities`: código backend de esos servicios.

Por tanto, los servicios heredados no son huérfanos en el repositorio completo. Se usan desde la PWA Legacy, que es una aplicación separada. No se debe eliminar su configuración, endpoints ni módulos como parte de la migración GOS. El estado de sus deployments reales no se verificó.

## 4. Hallazgo H-136 — fronteras de enrutamiento separadas

La presencia de claves AUTH/WRITE/USERS/FEEDBACK en dos archivos de configuración no significa que GOS y GPSpedia compartan el mismo router:
- `Utilidades/api-config.js` sirve al frontend GOS.
- `Legacy/gpspedia/api-config.js` sirve a la PWA GPSpedia heredada.

La limpieza debe hacerse por aplicación. GOS debe migrar su login fuera de AUTH externo y su CRUD/credenciales fuera de GOS_CORE/Users externo; Legacy conserva su propio mapa hasta que exista una migración independiente aprobada.

## 5. Contrato objetivo para GOS

| Servicio | Acción | Propósito |
|---|---|---|
| GOS_AUTH | login | Verificar username/password con hash sencillo y devolver perfil mínimo compatible con result.user; sin sesión/token |
| GOS_AUTH | verifyPassword | Verificación puntual de contraseña; no crea sesión |
| GOS_AUTH | changePassword | Cambio propio con currentPassword obligatorio |
| GOS_ADMIN | getUsersList | Leer perfiles mínimos para UI |
| GOS_ADMIN | createUser | Crear perfil y relación de sector con IDs estables |
| GOS_ADMIN | updateUser | Actualizar campos permitidos del perfil |
| GOS_ADMIN | deactivateUser | Baja lógica conservando referencias |
| GOS_ADMIN | getUserSector | Leer la relación operativa canónica de sector |
| CATALOG | getCatalogData | Única integración GPSpedia permitida desde GOS, read-only |
| GOS_CORE | demás acciones | Mantener temporalmente hasta separar dominios según F-33 |

No se define URL ni se añade endpoint real en esta tarea. Los servicios GOS_AUTH/GOS_ADMIN solo se incorporan a API_ENDPOINTS cuando los deployments estén creados/verificados y la configuración oficial se haya aprobado.

## 6. Migración gradual

1. Mantener AUTH/login actual hasta que GOS_AUTH esté disponible y probado; no dejar el frontend sin login.
2. Crear/verificar los deployments GOS_AUTH y GOS_ADMIN bajo la arquitectura aprobada, sin suponer que ya existen.
3. Añadir GOS_AUTH y GOS_ADMIN a `Utilidades/api-config.js` con sus destinos verificados.
4. Migrar `main.js` login a GOS_AUTH/login, preservando temporalmente `result.user` y los campos usados por AppState/showMainView.
5. Migrar listado/CRUD/perfil/sector a GOS_ADMIN y contraseñas a GOS_AUTH. GOS_CORE deja de escribir Users externo.
6. Mantener CATALOG/getCatalogData como única integración GPSpedia de GOS.
7. Confirmar que ningún archivo del frontend GOS importa la configuración Legacy. Retirar de `Utilidades/api-config.js` las claves no utilizadas solo tras una búsqueda completa de consumidores GOS.
8. No modificar `Legacy/gpspedia/api-config.js`, `Legacy/gpspedia/*` ni los servicios Legacy durante el corte GOS.
9. Verificar el resultado, ejecutar pruebas aisladas y mantener rollback del frontend/enrutador. No eliminar ni modificar datos GPSpedia.

## 7. Pruebas de aceptación futuras

- GOS login llama solo GOS_AUTH; no hace llamadas a AUTH externo.
- CRUD/perfiles/sectores llaman GOS_ADMIN; contraseña llama GOS_AUTH.
- GOS mantiene CATALOG solo lectura.
- `result.user` conserva campos consumidos por UI y no incluye hash.
- No hay llamadas GOS a WRITE/USERS/FEEDBACK externos tras el corte.
- La PWA Legacy conserva su enrutamiento y no se rompe por limpieza de GOS.
- No hay endpoint vacío ni fallback a Legacy para acciones GOS.
- Se verifica la lista de imports y consumidores antes de retirar claves.
- Pruebas mock y regresión frontend; no desplegar Apps Script sin autorización.

## 8. Dictamen

**GOS-DATA-38: AUDITORÍA Y CONTRATO DE MIGRACIÓN COMPLETADOS.** Se confirmó que AUTH/login es la única llamada heredada activa en el frontend GOS junto a CATALOG; las rutas WRITE/USERS/FEEDBACK continúan teniendo consumidores en la PWA Legacy separada. No deben eliminarse globalmente.

La migración GOS a GOS_AUTH/GOS_ADMIN sigue pendiente de deployments verificados, Gate 0/F-33 y pruebas aisladas. No se modificaron endpoints, código, Legacy ni datos reales.
