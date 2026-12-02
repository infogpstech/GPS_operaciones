# GOS-DATA-164 — diseño lógico del ServiceRouter de ocho servicios GOS

**Fecha:** 2026-12-02 · **Rama:** `v1_work` · **Estado:** diseño documental; no implementado ni aprobado para cutover.

## 1. Objetivo y límites
Definir cómo evolucionar el router central actual sin duplicarlo y cómo migrar operaciones desde AUTH/GOS_CORE hacia los ocho deployments independientes. Este documento aplica `Instrucciones.md`, `arquitectura_servicios_GOS.md`, la matriz de propiedad F-33 y los hallazgos DATA-160/162.

No se editan URLs, API_ENDPOINTS, endpoints, handlers, frontend ni proyectos Apps Script. No se crean deployments ni se realiza migración. Gate 0/F-33/H-101/GOS-RV-045/Beta siguen bloqueados.

## 2. Punto de partida y decisión
`Utilidades/api-config.js` ya es el único router central del frontend: contiene `API_ENDPOINTS` y `routeAction(service, action, payload)`. Se recomienda evolucionar ese módulo, no crear un segundo router paralelo.

Interfaz objetivo:
- Componentes UI y motores llaman operaciones lógicas estables, por ejemplo `auth.login`, `admin.users.list`, `orders.create`, `scheduler.reserveSlot`.
- El router resuelve operación → servicio propietario → acción/versionado → URL configurada.
- Ningún componente UI construye URLs, conoce deployments ni decide endpoints.
- Se conserva un adaptador temporal `routeAction(service, action, payload)` solo durante la migración gradual; no será la API final de los componentes.

El nombre lógico de servicios será GOS_AUTH, GOS_ADMIN, GOS_ORDERS, GOS_SCHEDULER, GOS_DISPATCH, GOS_RECEPTION, GOS_FILES y GOS_REPORTS. CATALOG permanece en un adaptador externo de solo lectura y no cuenta como noveno servicio GOS.

## 3. Registro lógico de operaciones

| Operación lógica | Servicio propietario | Acción destino propuesta | Observación |
|---|---|---|---|
| auth.login | GOS_AUTH | login | Sustituye AUTH/login; sin sesión/token |
| auth.verifyPassword | GOS_AUTH | verifyPassword | Verificación simple |
| auth.changePassword | GOS_AUTH | changePassword | Cambio propio/restablecimiento |
| admin.users.list | GOS_ADMIN | getUsersList | Proyección administrativa sin credenciales |
| admin.users.create | GOS_ADMIN | createUser | Alta lógica con ID GOS |
| admin.users.update | GOS_ADMIN | updateUser | Perfil/rol/sector, no contraseña |
| admin.users.deactivate | GOS_ADMIN | deactivateUser | Baja lógica; sustituye deleteUser |
| admin.users.getSector | GOS_ADMIN | getUserSector | Relación por IDs, no fallback textual |
| admin.users.updateSector | GOS_ADMIN | updateUserSector | Relación por UsuarioID/SectorID |
| orders.create | GOS_ORDERS | createOrder | Propietario OI |
| orders.list | GOS_ORDERS | getOrders | Lectura sin mutaciones de mantenimiento |
| orders.updateStatus | GOS_ORDERS | updateOrderStatus | Historial/estado en mismo propietario |
| orders.createOT | GOS_ORDERS | createOT | Confirmar contrato OI/OT F-33 |
| orders.getOTDetails | GOS_ORDERS | getOTDetails | Proyección de OT |
| orders.saveOTDetails | GOS_ORDERS / GOS_RECEPTION | pendiente | Ownership de campos y etapa debe cerrarse en F-33 |
| orders.getClientPortalData | GOS_ORDERS | getClientPortalData | Portal |
| orders.getVehicleHistory | GOS_ORDERS | getVehicleHistory | Lectura histórica |
| orders.archiveOldOrders | GOS_ORDERS | archiveOldOrders | Archivado verificable y reversible |
| orders.clients.list/create | GOS_ORDERS | getClients/createClient | Propiedad de Clientes |
| scheduler.getAgendaConfig | GOS_SCHEDULER | getAgendaConfig | Catálogo/configuración sujeto a F-33 |
| scheduler.reserveSlot/releaseSlot | GOS_SCHEDULER | lockSlot/unlockSlot | Reservas separadas de Ordenes |
| scheduler.saveUnavailability/list | GOS_SCHEDULER | saveUnavailability/getUnavailability | Ausencias |
| scheduler.getDivisionTechniciansCount | GOS_SCHEDULER | getDivisionTechniciansCount | Consulta |
| dispatch.autoAssign | GOS_DISPATCH | autoAssignTechnical | Solicita asignación a Orders |
| dispatch.reassignNextJob | GOS_DISPATCH | reassignNextJob | Solicita comando a Orders |
| dispatch.updateOrderTechnician | GOS_DISPATCH → GOS_ORDERS | updateOrderTechnician | Dispatch calcula; Orders persiste |
| dispatch.technicians.list | GOS_DISPATCH | getTechnicians | Perfil operativo, no cuenta de acceso |
| dispatch.technicians.updateLocation | GOS_DISPATCH | updateTechnicianLocation | Ubicación |
| dispatch.locations.list/save | GOS_DISPATCH | getSavedLocations/saveSavedLocation | Ubicaciones |
| dispatch.specialTravel.list | GOS_DISPATCH | getSpecialTravelHistory | Historial de viaje |
| reception.saveVehicleReception | GOS_RECEPTION | saveVehicleReception | Recepción/evidencias |
| reception.signatures.* | GOS_RECEPTION + GOS_FILES | acciones de firma | Reception posee metadatos de firma; Files binario |
| files.getOrCreateOrderFolder | GOS_FILES | getOrCreateOrderFolder | Drive GOS |
| files.generateBackup | GOS_FILES | generateBackup | Debe coordinar snapshots por propietario; no leer tablas ajenas directamente |
| reports.generate | GOS_REPORTS | generateReport | Reportes |
| reports.overtime | GOS_REPORTS | getOvertimeReport | Sin lectura de roles para autorizar |
| reports.technicianMetrics | GOS_REPORTS | getTechnicianMetrics | Métricas |
| reports.updateStatistics | GOS_REPORTS | updateStatistics | Agregados |
| catalog.getData | GPSpedia_READONLY | getCatalogData | Única ruta externa; read-only |

### Operaciones sin propietario cerrado
- `getSystemConfig`, `getOTConfig`, `updateOTConfig` y `initializeSystem`: la arquitectura histórica menciona GOS-Config compartido, pero no existe un noveno servicio permitido; cerrar propietario de cada dato en F-33. `initializeSystem` debe ser bootstrap interno, no operación pública del router.
- `sendNotification`: matriz propone GOS-Admin como propietario del registro central; cerrar contrato y política de fallos.
- `saveOTDetails` y firma/evidencia: separar datos de OT (Orders), captura de recepción (Reception) y binario/metadatos (Files), sin escrituras cruzadas.
- `getTechnicalConsultation`: no enrutar al handler simulado; sustituir por `catalog.getData` cuando el contrato real de CATALOG esté validado.
- Las acciones del dispatcher no invocadas desde main.js (DATA-162) requieren verificar triggers/consumidores antes de retirarlas o moverlas.

## 4. Contrato de transporte propuesto
Request v1 compacto:
```js
{
  contractVersion: 1,
  action: "getUsersList",
  payload: { /* campos de negocio mínimos */ },
  requestId: "id-de-operacion"
}
```

Response:
```js
{ status: "success", data: {} }
{ status: "error", code: "VALIDATION_ERROR", message: "..." }
```

- Mantener `status` para compatibilidad; añadir códigos de error estables y no incluir stack, credenciales, hashes ni datos innecesarios.
- Validar estructura, tipos, campos requeridos y relaciones de datos; no añadir autenticación, sesiones, tokens, claims, middleware ni autorización por rol/sector en servidores.
- `requestId` sirve para correlación técnica; no es token de identidad.
- Las escrituras no idempotentes solo se reintentan con una clave idempotente persistida por el servicio propietario. No reintentar automáticamente una escritura incierta sin poder deduplicarla.
- Timeouts acotados y configurables; errores de red, timeout, respuesta no JSON y errores de negocio se normalizan en el router. No introducir round-trips de validación por cada acción.
- CATALOG se invoca mediante adaptador separado que rechaza operaciones mutadoras.

## 5. Login y separación perfil/credencial
- UI llama una vez a `auth.login` en GOS-Auth.
- GOS-Auth valida la contraseña contra Credenciales, sin sesión/token/claims.
- GOS-Admin sigue siendo propietario del perfil y relaciones. Para conservar una sola respuesta de login, GOS-Auth puede solicitar a GOS-Admin una proyección mínima de perfil en esa misma operación; es una lectura puntual, no revalidación de identidad en cada servicio. Confirmar este contrato en F-33 y probar su latencia.
- Respuesta de perfil compatible con UI: `ID`, `Nombre_Usuario`, `Nombre_Completo`, `Privilegios`, `Sector`. El listado administrativo usa una proyección distinta con teléfono/correo; ninguna incluye hash/credenciales.
- Cambio de contraseña y verificación de contraseña pertenecen a GOS-Auth. CRUD, roles, sectores y baja lógica pertenecen a GOS-Admin.

## 6. Migración gradual
1. Cerrar Gate 0 y F-33; resolver esquema/IDs/FKs y H-101.
2. Crear y probar los ocho proyectos independientes y sus configuraciones separadas; no se crean antes de Gate 0/F-33.
3. Implementar contratos propietarios y pruebas mock de cada servicio.
4. Añadir al router central el registro lógico y URLs de deployments aprobados; no escribir URLs en componentes.
5. Migrar primero login/perfil y administración de usuarios en entorno aislado, luego dominios restantes.
6. Mantener alias temporales de rutas GOS_CORE solo durante transición y con pruebas de compatibilidad.
7. Retirar AUTH/USERS/WRITE/FEEDBACK externos y GOS_CORE por operación únicamente después de confirmar cero consumidores, regresión completa y rollback.
8. No realizar dual-write ni dejar fallback permanente a GPSpedia.

## 7. Pruebas de aceptación del router futuro
- Cada operación lógica tiene un único propietario y una acción registrada.
- Ningún componente UI contiene URLs o nombres de deployment.
- Ningún servicio GOS llama AUTH/USERS/WRITE/FEEDBACK de GPSpedia; CATALOG solo lectura.
- Perfil y listado no exponen credenciales.
- Códigos de error y contractVersion son estables.
- Timeout y respuesta no JSON se manejan sin filtrar detalles sensibles.
- Escrituras con reintento usan idempotencia del servicio propietario.
- El número de round-trips se mide; no hay llamadas de autorización/introspección por petición.
- La compatibilidad temporal con GOS_CORE se puede retirar sin romper portal, agenda, recepción, reportes ni firmas.

## 8. Dictamen
Diseño lógico preliminar coherente con la topología de ocho servicios y la política de seguridad simple. Hay decisiones de propiedad aún abiertas (configuración/OT/notificaciones) y el perfil en login requiere cerrar el contrato entre Auth/Admin. No se implementa ni se autoriza el cutover. DATA-164 queda documentalmente completada; la siguiente etapa es cerrar los huecos de ownership antes de escribir el ServiceRouter.
