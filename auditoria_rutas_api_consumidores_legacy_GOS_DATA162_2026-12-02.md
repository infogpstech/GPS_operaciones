# GOS-DATA-162 — mapa de rutas API y consumidores legacy antes del cutover

**Fecha:** 2026-12-02 · **Rama:** `v1_work` · **Estado:** auditoría estática completada; endpoints y deployments sin cambios.

## 1. Alcance y límites
Inventariar las rutas que usa la PWA GOS, el dispatcher GOS_CORE y las referencias a servicios heredados para preparar el futuro cutover GOS-Admin/GOS-Auth. No modificar endpoints, código, configuración, Legacy, Apps Script ni datos. No contactar deployments reales. `main` permanece intacta; Gate 0/F-33/H-101/Beta siguen bloqueados.

## 2. Fuentes
`main.js`, `Interfaces/HTML/portal.html`, `Utilidades/api-config.js`, `services/gos/gos-core.js`, `Legacy/gpspedia/api-config.js`, `Legacy/auth/auth.js`, `Legacy/users/users.js`, `Legacy/write/write.js`, `Legacy/feedback/feedback.js`, `services/GPSpedia/catalog.js` y módulos `Motores de negocio/`.

## 3. Rutas GOS activas observadas
- En `main.js`: 62 llamadas estáticas a `routeAction`, 40 pares servicio/acción únicos: 38 acciones GOS_CORE, `AUTH/login` y `CATALOG/getCatalogData`.
- `Interfaces/HTML/portal.html` añade una llamada `GOS_CORE/getClientPortalData`, que también aparece en el mapa de main.js.
- No se encontraron llamadas GOS frontend a los servicios `USERS`, `WRITE` o `FEEDBACK`.
- Las llamadas GOS_CORE de main.js tienen correspondencia en el dispatcher `doPost`; no se encontró una acción frontend sin case correspondiente.
- El dispatcher GOS_CORE expone 50 acciones. Doce no aparecen como llamadas estáticas en main.js: updateOTConfig, deleteTechnicianSignature, getOTDetails, getSavedSignatures, getTechnicalConsultation, getSpecialTravelHistory, generateBackup, initializeSystem, getAgendaConfig, updateStatistics, archiveOldOrders y updateUserSector. No se consideran muertas: pueden tener consumidores externos, triggers o rutas no visibles en main.js.
- El router de `Utilidades/api-config.js` envía POST directo a la URL configurada con `{action,payload}`. No existe tabla de rutas ni ServiceRouter de ocho deployments en este archivo.

## 4. Configuración de endpoints y separación Legacy
- `Utilidades/api-config.js` declara AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE. El cliente GOS activo utiliza AUTH, CATALOG y GOS_CORE.
- Los valores configurados para AUTH, CATALOG, USERS y FEEDBACK coinciden con los correspondientes en `Legacy/gpspedia/api-config.js`; WRITE no coincide. Se omiten deliberadamente las URLs de este informe.
- El endpoint AUTH configurado por GOS coincide con el del cliente GPSpedia Legacy. El archivo fuente `Legacy/auth/auth.js` consulta Users externo y contiene ActiveSessions/SessionToken; no obstante, el código actualmente desplegado no se verificó. Esta coincidencia de configuración no prueba por sí sola qué versión está desplegada.
- `Legacy/gpspedia/api-config.js` pertenece al cliente GPSpedia y enruta sus propias acciones a AUTH/CATALOG/WRITE/USERS/FEEDBACK. No se importa desde `main.js` ni debe confundirse con el router GOS.
- `Legacy/users/users.js` conserva su propio CRUD y comprobaciones de sesión; no es el handler que usa actualmente la PWA GOS para su administración de usuarios.
- `USERS`, `WRITE` y `FEEDBACK` permanecen declarados en la configuración GOS aunque no tengan llamadas activas encontradas en main.js/portal. No eliminarlos: puede haber consumidores externos, compatibilidad o deployments heredados no inspeccionados.
- CATALOG se usa mediante una única acción de consulta. No se cambió ni se intentó verificar el deployment.

## 5. Hallazgos
### H-162-01 — Login GOS sigue en el endpoint AUTH compartido con GPSpedia Legacy
La URL configurada coincide en ambos routers. El código fuente Legacy/Auth contiene dependencia de Users externo y manejo de ActiveSessions/SessionToken, incompatible con el diseño GOS simplificado. La versión desplegada no está verificada. El login GOS no se considera migrado a GOS-Auth.

### H-162-02 — GOS_CORE continúa como backend monolítico de identidad y operaciones
Los 38 pares GOS_CORE observados incluyen getUsersList/createUser/updateUser/deleteUser/changePassword/verifyPassword/getUserSector, además de operaciones de órdenes/agenda/recepción. Esos handlers siguen dentro del mismo dispatcher y varios consumen Users externo.

### H-162-03 — No existe ServiceRouter GOS de ocho servicios en el frontend
La configuración no contiene GOS-Admin ni GOS-Auth ni mapeo lógico de acciones por dominio. No efectuar cambios de URL/cutover hasta que existan contratos, despliegues y pruebas aprobadas.

### H-162-04 — Endpoints legacy declarados sin llamadas GOS visibles
USERS/WRITE/FEEDBACK no aparecen en las llamadas estáticas de main.js/portal. Esto no prueba ausencia de clientes externos ni autoriza eliminar claves o servicios.

### H-162-05 — Acciones GOS_CORE sin llamada frontend estática
Doce acciones no se encontraron en main.js. Verificar triggers, clientes externos y consumidores adicionales antes de retirar, mover o cambiar acciones.

## 6. Secuencia de transición recomendada
1. Aprobar F-33: esquema Usuarios/Credenciales/Usuarios_Sectores, IDs/FKs/cardinalidad, proyecciones y ownership.
2. Definir contratos lógicos GOS-Auth y GOS-Admin y el mapa ServiceRouter, respetando la política simple vigente.
3. Probar con mocks los flujos login, listado, alta, edición, baja lógica, cambio/confirmación de contraseña, sector, lockSlot, firma y reportes.
4. Verificar consumidores externos/deployments y acordar ventana de corte/rollback.
5. Solo tras autorización, migrar datos desde entorno restringido; no dual-write ni fallback permanente a GPSpedia.
6. Retirar rutas/endpoints heredados únicamente tras confirmar cero consumidores y completar rollback.

## 7. Tareas derivadas
- **DATA-163:** prueba estática de rutas GOS para asegurar que main.js/portal no introducen llamadas directas a USERS/WRITE/FEEDBACK y que cada acción GOS_CORE llamada está declarada en doPost. No fijar URLs ni modificar router.
- **DATA-164:** diseño del mapa lógico ServiceRouter GOS-Auth/GOS-Admin, condicionado a F-33 y sin escribir endpoints reales.
- No eliminar endpoints ni modificar Legacy/GPSpedia en estas tareas.

## 8. Dictamen
El mapa estático de rutas GOS está documentado; login sigue acoplado al endpoint AUTH heredado y las operaciones de identidad siguen en GOS_CORE. No se verificaron deployments, no se contactaron URLs ni se modificó configuración. GOS-RV-045/H-101 y F33-COMP-01 permanecen PARCIALES/BLOQUEADOS; Gate 0/F-33/Beta no se libera.
