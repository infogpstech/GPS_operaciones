# Matriz de trazabilidad de revalidación GOS — 2026-11-30

**Rama auditada:** \`v1_work\`  
**Rama protegida:** \`main\` (no modificar)  
**Fuente normativa:** \`Instrucciones.md\`  
**Estado:** Gate 0 en curso. Esta matriz refleja inspección estática; no acredita pruebas runtime ni implementación de tareas correctivas.

## 1. Solicitudes históricas PRIMERO–VEINTICINCOAVO

| Solicitud | Requisito resumido | Estado revalidado | Archivos/funciones contrastados | Hallazgos | Tareas correctivas |
|---|---|---|---|---|---|
| PRIMERO | Arquitectura independiente, modularización y separación de servicios | Parcial/defectuoso | \`main.js\`, \`services/gos/gos-core.js\`, \`Motores de negocio/*\`, \`Utilidades/api-config.js\` | Monolito, motores stub, AUTH/USERS heredados y escritura externa a GPSpedia | GOS-RV-019, 021, 045 |
| SEGUNDO | Formulario OI/OT y registro de clientes/vehículos | Parcial/defectuoso | \`main.js\` formulario y submit; \`handleCreateOrder\`, \`handleCreateClient\`, \`handleCreateOT\` | Validaciones condicionales incompletas, VIN/IDs, alta de clientes sin validación ni deduplicación | GOS-RV-024, 026, 055 |
| TERCERO | Agenda, cupos, disponibilidad, turnos y asignación | Defectuoso | \`renderAgendaModule\`, \`renderOrdersModule\`, \`handleLockSlot\`, \`handleUnlockSlot\`, \`handleGetDivisionTechniciansCount\`, \`handleAutoAssignTechnical\`, despachador | Capacidad ficticia, filtros/roles, propiedad de cupos, asignación no elegible y planificación incompleta | GOS-RV-007, 008, 030, 032, 036, 041, 042, 043 |
| CUARTO | Roles y permisos por perfil/división | Defectuoso/riesgo alto | \`RBAC\`, \`showMainView\`, \`loadSection\`, Agenda, Órdenes, Administración y handlers de usuarios | Menú visible por rol incompleto, técnico ve órdenes de compañeros, asesor ve otras divisiones, alias inconsistentes, GOS usa Users de GPSpedia | GOS-RV-039, 040, 041, 042, 043, 044, 045, 063 |
| QUINTO | Dashboard, métricas y reportes por rol | Parcial/defectuoso | \`renderDashboardModule\`, \`renderMetricasTab\`, \`renderDesempenoTab\`, \`handleGetTechnicianMetrics\` | Métricas sin filtro de periodo/año/tipo; duraciones ficticias; roles/sectores incompletos | GOS-RV-031, 049, 050 |
| SEXTO | Geolocalización contextual, llegada y salida | Defectuoso | \`setupGeolocation\`, \`checkArrivalStatus\`, \`calculateDistance\`, \`handleUpdateTechnicianLocation\` | Seguimiento sin ciclo de vida/orden activa y unidades mezcladas | GOS-RV-009, 034 |
| SÉPTIMO | No se localizó bloque numerado dedicado | No se inventa | \`Instrucciones.txt\` completo | Mantener el hueco de numeración sin fabricar requisitos | N/A |
| OCTAVO | Auditoría integral de todos los requisitos | Parcial como proceso; en ejecución | Auditorías, tareas, checkpoint, matriz | La primera auditoría no cubría todas las omisiones; esta revalidación amplía cobertura | GOS-RV-023 |
| NOVENO | Cobertura total y evidencia | Parcial | Código, módulos y documentación | Falta cerrar relación requisito→handler→consumidor→prueba | GOS-RV-023 |
| DÉCIMO | Roles, panel administrativo y restricciones | Defectuoso/riesgo alto | \`RBAC\`, \`renderAdminModule\`, \`loadSection\`, handlers admin | Entrada a Administración sin guard; secciones visibles a todos; exposición de acciones directas | GOS-RV-028, 039, 040 |
| ONCEAVI | Clasificación de viajes y reglas por división | Defectuoso | \`classifyTravel\`, \`getNextRotationTechnician\`, \`handleAutoAssignTechnical\` | Lista estática de ciudades; división ignorada; asignación inconsistente | GOS-RV-007, 036 |
| DOCEAVO | Navegación, pantalla inicial y agenda | Parcial/defectuoso | \`index.html\`, \`showMainView\`, \`loadSection\`, CSS | Menú no filtrado por rol; responsive móvil incompleto | GOS-RV-018, 039 |
| TRECEAVO | Agenda y reservas | Parcial/defectuoso | \`isExtraordinarySlot\`, \`handleLockSlot\`, \`handleUnlockSlot\`, \`handleLunchAndRescheduling\` | Horario extraordinario incompleto, capacidad y propiedad de bloqueos, conflictos de agenda | GOS-RV-007, 008, 030, 032, 036 |
| CATORCEAVO | Formulario unificado, borradores y validaciones dinámicas | Parcial/defectuoso | \`renderOrderForm\`, \`proceedWithBooking\`, \`handleCreateOT\`, expiración de borradores | Formulario común existe; expiración solo bajo petición, VIN no validado a 17 caracteres, inventario inferido desde empresa y fallback de usuario | GOS-RV-024, 026, 027 |
| QUINCEAVO | Separación OI/OT y detalle técnico | Parcial/defectuoso | \`handleCreateOT\`, \`handleSaveOTDetails\`, \`handleGetOTDetails\` | Sin lista blanca de campos, ID/VIN no únicos, vista OT incompleta, firma y datos OT no siempre sincronizados | GOS-RV-026, 031, 046, 047 |
| DIECISEISAVO | Independencia, modularidad, offline y UI | Parcial/defectuoso | \`api-config.js\`, \`helpers.js\`, \`service-worker.js\`, \`main.js\`, motores | Login/usuarios externos, sin Outbox, motores stub, CSS responsive ausente, monolito | GOS-RV-011, 013, 018, 019, 045, 057 |
| DIECISIETEAVO | Auditoría, pendientes y continuidad | Parcial; reconciliación en curso | \`Auditoria.txt\`, \`tareas_pendientes.txt\`, \`ChangesLogs.txt\`, \`checkpoint.md\` | Historial conserva políticas antiguas; addendas actuales las superseden; requiere barrido final | GOS-RV-022 |
| DIECIOCHOAVO | Plan ejecutable por fases | Parcial; replanificado | \`plan_de_trabajo_gos.md\`, expedientes F-33/FSM | Plan actualizado; debe mantenerse sincronizado con tareas y gates | GOS-RV-022 |
| DIECINUEVEAVO | Checkpoints y continuidad | Parcial; checkpoint actualizado | \`checkpoint.md\`, \`README.MD\` | Checkpoints anteriores no siempre reflejaban HEAD real; continuidad actual registra ramas/estado | GOS-RV-022 |
| VEINTEAVO | Autenticación básica y GPSpedia read-only | No cumplido | \`Legacy/auth/auth.js\`, \`getGpsPediaUsersSheet\`, CRUD usuarios, \`handleChangePassword\` | Contraseñas/logs, hash sin salt/fallback, bloqueo ausente, CRUD externo y cambio de contraseña sin currentPassword | GOS-RV-001, 002, 045, 052 |
| VEINTIUNOAVO | Arquitectura modular e investigación técnica | Parcial | F-31/FSM, módulos y backend | Investigación existe; módulos aún stub y backend monolítico | GOS-RV-019, 021 |
| VEINTIDOSAVO | Consola de despacho, UI, esquema y consulta CATALOG | Parcial/defectuoso | Dashboard, Agenda, \`getCatalogData\`, \`ConsultasEngine\`, F-33 | No es consola completa; catálogo devuelve datasets completos; capacidades inferidas; schema incompleto | GOS-RV-005, 016, 018, 039, 050 |
| VEINTITRESAVO | Benchmark FSM, OSS y APIs | Parcial/dependencia | Investigación FSM y plan F-31–F-44 | Investigación preliminar; benchmark comparable y fuentes vivas pendientes; servicios CATALOG nuevos aún por entregar | GOS-RV-020, 050 |
| VEINTICUATROAVO | Diario del técnico y privacidad | Verificado como documentación | \`diario_tecnico_instalador.md\` | Existe guía de privacidad/no hostigamiento; sin entradas de campo aún | N/A |
| VEINTICINCOAVO | Inicio formal de implementación y revalidación previa | Verificado como registro; Gate 0 abierto | \`checkpoint.md\`, \`Instrucciones.md\` | Primer checkpoint existe; todas las tareas históricas deben revalidarse antes de considerarlas completadas | GOS-RV-023 |

## 2. Tareas técnicas A-01–A-29 / auditorías 1–6

| Área/tarea | Estado | Evidencia principal | Corrección |
|---|---|---|---|
| Service Worker y caché | Parcial/defectuoso | \`service-worker.js\` elimina cachés ajenas al prefijo GOS | GOS-RV-011 |
| Manifest e iconos | Parcial | PNG declarados no existen; SVG sí | GOS-RV-012 |
| Duplicados y limpieza | Parcial | Dos despachadores idénticos; \`portal.html\` raíz es wrapper necesario; hay .bkp | GOS-RV-019, 022 |
| LockService | Parcial | \`doPost\` bloquea casi todas las acciones 10 s, incluso lecturas | GOS-RV-051 |
| Hash de contraseña | Parcial/no conforme | SHA-256 simple actual y fallback plaintext; la política vigente exige hash sencillo y no exponer texto claro, no KDF/salt obligatorio | GOS-RV-001, 002 |
| Evidencias | No cumplido | Fotos/firmas Base64 en Sheets, sin archivo real en Drive GOS | GOS-RV-014, 029 |
| Asignación | Defectuoso | Score no comparado; fallback a técnico no disponible; backend usa listas globales | GOS-RV-007 |
| AgendaEngine | No implementado | Exporta solo \`name\` | GOS-RV-019 |
| ReportesEngine | No implementado | Exporta solo \`name\` | GOS-RV-019 |
| BusquedaEngine | No implementado | Stub; helper Levenshtein no integrado | GOS-RV-019 |
| AutenticacionEngine | No implementado | Stub; login sigue AUTH heredado | GOS-RV-019, 045 |
| CSS inline y monolito | No cumplido | Cientos de \`style=\`; \`main.js\` supera 6 mil líneas | GOS-RV-018, 019 |
| OI/OT | Parcial | OI activa; OT sin vista completa y sin whitelist | GOS-RV-026 |
| Responsive y menú móvil | No cumplido | CSS sin breakpoints; nav horizontal | GOS-RV-018 |
| Outbox offline | No implementado | IndexedDB solo caché; POST directo | GOS-RV-013 |
| CATALOG read-only | Parcial/defectuoso | GOS consulta, pero expone datasets completos; CRUD de Users escribe en GPSpedia | GOS-RV-016, 045 |
| Pruebas/CI/Apps Script manifest | No cumplido | Sin suite, package.json, appsscript.json ni CI GOS identificado | GOS-RV-021 |

## 3. F-31 a F-44

| Función | Estado | Hallazgos/tareas principales |
|---|---|---|
| F-31 Investigación FSM | Parcial | Comparación funcional existe; faltan reseñas actuales y precios/planes verificados — GOS-RV-020, 062 |
| F-32 Autonomía/configuración | Parcial | Parámetros dispersos y configuración UI no persistente — GOS-RV-050, 053 |
| F-33 Esquema declarativo | No implementado | 17 vs 28 hojas, headers/IDs/relaciones/migraciones y harness — GOS-RV-005, 037, 054 |
| F-34 Consola despacho | Parcial | Dashboard/Agenda separados; falta vista única por estados, filtros y acciones — GOS-RV-010, 039, 061 |
| F-35 Elegibilidad/skills | Defectuoso | Asignación no filtra sector/disponibilidad/skills ni usa score válido — GOS-RV-007 |
| F-36 Timeline | Parcial | Historial sin ID propio ni inmutabilidad/idempotencia — GOS-RV-006, 037 |
| F-37 Checklists versionados | No implementado | Solo checklist fotográfico; sin checklist técnico versionado por OT — GOS-RV-060 |
| F-38 Historial vehículo/equipo | Parcial | VIN consulta OI/fotos, no OT/dispositivos — GOS-RV-047 |
| F-39 Tiempos | Parcial | Faltan timestamps y separación traslado/espera/ejecución — GOS-RV-031, 048 |
| F-40 Ubicación contextual | Defectuoso | Seguimiento sin ciclo de vida; la instalación completada no limpia el contexto transitorio; evento automático sin snapshot de coordenadas e idempotencia — GOS-RV-009, 034, 064, 066 |
| F-41 Alertas | Parcial | `handleSendNotification` persiste en `Notificaciones`, pero `updateNotifications()` deriva avisos desde `getOrders` y no consume esa hoja — GOS-RV-033 |
| F-42 Materiales/dispositivos | No implementado | Sin ciclo de vida por OT; no crear inventario global duplicado — GOS-RV-056 |
| F-43 Cámara/QR/OCR | No implementado | Solo selector de archivos y QR generado mediante servicio externo; no hay cámara/lector/OCR. El token del portal viaja en la consulta al generador QR — GOS-RV-017, 057 |
| F-44 Portal cliente | Parcial/riesgo alto | URL de GitHub Pages, token expuesto y enviado al generador QR externo, observaciones internas, firma y privacidad — GOS-RV-003, 017, 046, 058, 059 |

## 4. Reglas para cerrar la matriz

1. Una tarea solo se marca completada después de revisar código, consumidores, dependencias y pruebas de aceptación.
2. La presencia de una función o botón no prueba que el flujo esté implementado.
3. La inspección estática no se presenta como prueba runtime.
4. Las pruebas mock deben ejecutarse cuando exista harness; las pruebas reales de Google solo se declaran cuando se ejecutan en Apps Script.
5. Los cambios de esta auditoría son documentales; no se modificó código funcional.
6. Drive oficial GOS puede almacenar archivos/evidencias/respaldo. GPSpedia/CATALOG es read-only.
7. La falta de conector ChatGPT-Google no bloquea desarrollo Apps Script ni pruebas mock.
8. \`main\` permanece intacta; toda implementación se hace en \`v1_work\`.


## 2A. Tareas correctivas históricas A-01–A-16 y A-17–A-30

| Tarea histórica | Estado actual revalidado | Evidencia | Tarea(s) vigente(s) |
|---|---|---|---|
| A-01 Geocerca y unidades | Defectuoso: distancia en metros y umbral en unidades mezcladas; tracking no contextual | `setupGeolocation`, `checkArrivalStatus`, `calculateDistance` | GOS-RV-009 |
| A-02 Aislar caché PWA | Defectuoso: elimina cachés ajenas; manifest PNG ausentes | `service-worker.js`, `manifest.json` | GOS-RV-011, 012 |
| A-03 Asignación | Defectuoso: score no comparado, sector/skills/disponibilidad incompletos, fallback a no elegible | `getOptimalTechnicianForJob`, `handleAutoAssignTechnical`, `handleUpdateOrderTechnician` | GOS-RV-007 |
| A-04 Migración de usuarios/auth | No cumplido: AUTH y Users de GPSpedia siguen en flujo; hash/salt/bloqueo incompletos | `Legacy/auth/auth.js`, `getGpsPediaUsersSheet`, CRUD de usuarios | GOS-RV-001, 002, 045, 052 |
| A-05 Separar OI/OT en UI | Parcial: OT se crea, pero no tiene vista completa y los campos no tienen whitelist | `handleCreateOT`, `handleSaveOTDetails`, UI | GOS-RV-026 |
| A-06 Evidencias Drive | No cumplido: fotos/firmas Base64 en Sheets; Drive oficial GOS permitido pero no usado para binarios | `handleSaveVehicleReception`, `saveOTDetails` | GOS-RV-014, 029, 046 |
| A-07 Outbox offline | No implementado: IndexedDB solo caché; sin cola durable/idempotencia | `Utilidades/helpers.js`, `routeAction` | GOS-RV-013 |
| A-08 Responsive | No cumplido: sin breakpoints móviles ni menú compacto | `Interfaces/vistas/style.css`, `index.html` | GOS-RV-018 |
| A-09 Modularización | No cumplido: main.js monolítico y motores stub; despachador duplicado | `main.js`, `Motores de negocio/*`, `services/gos/despachador.js` | GOS-RV-019, 021 |
| A-10 Integración CATALOG | Parcial/dependencia: handler simulado y endpoints nuevos aún pendientes de entrega | `handleGetTechnicalConsultation`, `getCatalogData`, `api-config.js` | GOS-RV-016 |
| A-11 Reglas de agenda | Defectuoso: bloque 12–14, expiración por petición, capacidad y zona horaria | `isExtraordinarySlot`, `checkAndExpireDrafts`, cupos | GOS-RV-008, 024, 030, 032, 036 |
| A-12 Integridad | Defectuoso: whitelist OT, máquina de estados, IDs, rangos y cambio de contraseña | `handleSaveOTDetails`, `handleUpdateOrderStatus`, `handleChangePassword` | GOS-RV-006, 026, 037, 052, 055 |
| A-13 Portal QR | Parcial/riesgo alto: token UUID sin revocación, URL base incorrecta, token expuesto y portal con XSS | `main.js` QR, `portal.html`, `getClientPortalData` | GOS-RV-017, 058, 059 |
| A-14 Seguimiento GPS | Defectuoso: watch sin ciclo de vida, sin orden activa y sin liberar al cerrar sesión | `setupGeolocation`, `updateTechnicianLocation` | GOS-RV-009 |
| A-15 Documentación | Parcial: README sanitizado y políticas activas reconciliadas; barrido histórico final pendiente | README, plan, arquitectura, auditorías | GOS-RV-022 |
| A-16 Certificación | No cumplido: sin suite, harness, CI ni manifest Apps Script identificado | árbol del repo | GOS-RV-021 |
| A-17 Tablero en vivo | Parcial: dashboard/agenda con polling 30 s, no consola completa de despacho por estado | `renderDashboardModule`, `renderAgendaModule` | GOS-RV-010 |
| A-18 Spreadsheet ID/Script Properties | Riesgo: Script Properties pueden sustituir IDs oficiales del código | `CONFIG.SPREADSHEET_ID`, `CONFIG.ROOT_FOLDER_ID` | GOS-RV-054 |
| A-19 FindOrCreate, headers, filtros y estilo | No cumplido: solo crea/estiliza hojas nuevas; no repara ni normaliza existentes | `findOrCreateSheet`, `getHeaderMap` | GOS-RV-005 |
| A-20 Relaciones referenciales | No implementado: relaciones por nombres/texto, sin catálogo formal de FK/cardinalidad | tablas OI/OT/Usuarios_Sectores/Clientes | GOS-RV-005 |
| A-21 IDs prefijados/compactos | Parcial: contador existe, pero varias tablas sin ID y sin unicidad histórica | `getNextId`, encabezados de tablas | GOS-RV-037 |
| A-22 Rol Desarrollador | Parcial/defectuoso: admin no tiene guard al entrar y permisos globales no están centralizados | `RBAC`, `loadSection`, `renderAdminModule` | GOS-RV-028, 039, 043, 044, 063 |
| A-23 UI compacta/iconografía | Parcial: estilos inline dispersos y navegación sin adaptación por rol/dispositivo | `main.js`, `index.html`, CSS | GOS-RV-018, 019, 039 |
| A-24 CSS centralizado | No cumplido: muchos estilos inline; style.css no define breakpoints | `main.js`, `style.css` | GOS-RV-018, 019 |
| A-25 Funciones JS únicas/modularización | No cumplido: responsabilidades UI/estado/API mezcladas; motores stub | `main.js`, motores | GOS-RV-019 |
| A-26 Organización por dominios | Parcial: carpetas existen, pero la lógica principal sigue monolítica y hay duplicados | árbol del repo | GOS-RV-019, 021 |
| A-27 Servicio Apps Script GOS | Parcial: servicio GOS existe, pero usuarios/auth siguen externos | `services/gos/gos-core.js`, `api-config.js` | GOS-RV-045 |
| A-28 CATALOG read-only | No cumplido completamente: CRUD de usuarios escribe en GPSpedia; consulta técnica simulada/dataset amplio | `getGpsPediaUsersSheet`, `getCatalogData` | GOS-RV-016, 045 |
| A-29 Prohibición general de Drive | **SUPEDITADA por aclaración posterior del usuario.** Drive oficial GOS sí permite evidencias/archivos/respaldos; CATALOG no. El defecto actual es BackupManager parcial, no el uso de Drive GOS | `BackupManager`, `BackupStorageDestination` | GOS-RV-015, 022 |
| A-30 Sanitización documental de IDs/URLs | Parcial: README ya sanitizado; revisar resto de documentos históricos y no añadir recursos directos | README, docs del repo | GOS-RV-022 |



### Adenda — F-37
La búsqueda de `checklist` en `gos-core.js`, `main.js` y motores de negocio solo encontró la lista fotográfica/calidad. No existe checklist técnico versionado por OT; GOS-RV-060 es la tarea correctiva.


### Adenda — F-31 y almacenamiento
El benchmark funcional de seis plataformas está documentado; falta la muestra comparable de reseñas comerciales y precios/planes vigentes (GOS-RV-062). El plan de investigación fue corregido: Drive oficial GOS permite evidencias y respaldos; CATALOG read-only.


## 5. Trazabilidad operativa detallada F-34 a F-44

Esta sección identifica el consumidor real y separa lo que existe de lo que falta. La existencia de un handler o pantalla no se considera prueba de cumplimiento.

| Función | Archivos y handlers observados | Consumidor actual | Estado y brecha verificable | Tareas vigentes | Pruebas de aceptación pendientes |
|---|---|---|---|---|---|
| F-34 Consola visual de despacho | `index.html`; `main.js`: `loadSection`, `renderDashboardModule`, `renderAgendaModule`, `renderOrdersModule`; `gos-core.js`: `handleGetOrders`, `handleUpdateOrderStatus`, `handleAutoAssignTechnical` | Navegación separa Dashboard, Agenda y Órdenes. Dashboard actualiza cada 30 s; Agenda muestra calendario semanal por sector. | Parcial. No hay vista única OI/OT por estados con filtros combinados, búsqueda autorizada y acciones contextuales. Polling completo no es actualización incremental. H-83. | GOS-RV-010, 039, 061 | 20/50/100 órdenes; dos despachadores concurrentes; refresco durante edición; filtro por rol/sector; móvil; conflictos visibles sin pérdida de cambios. |
| F-35 Capacidad, habilidades y asignación | `gos-core.js`: `handleAutoAssignTechnical`, `handleUpdateOrderTechnician`, `handleSaveUnavailability`, `handleGetDivisionTechniciansCount`; `services/gos/despachador.js` y copia en `Motores de negocio/despachador.js`: `getOptimalTechnicianForJob`, `calculateTravelTime`, `estimateJobDuration` | Formulario de orden/Agenda y acciones backend de asignación. El motor auxiliar no está integrado como fuente única de decisión. | Defectuoso. El handler normal no limita correctamente por sector/disponibilidad/skills; el score auxiliar no actualiza `minScore` ni compara candidatos y conserva fallback al primer técnico. H-26/H-39. | GOS-RV-007, 010, 030, 032, 036 | Cero elegibles; turno/pausa/ausencia parcial; sector; skills; carga y viaje; doble asignación concurrente; empate reproducible; asignación manual con motivo. |
| F-36 Timeline e historial de eventos | `gos-core.js`: `handleUpdateOrderStatus`, `handleLunchAndRescheduling`, `handleReassignNextJob`; hoja `Historial_Estados`. | `main.js`: `markStatus` llama `updateOrderStatus`; reportes de horas extra leen la hoja histórica. No se encontró una vista que renderice una línea de tiempo completa para el usuario. | Parcial. Se guardan cambios de estado, pero el evento no tiene ID estable ni clave de idempotencia; no hay garantía de inmutabilidad, compensación uniforme ni timeline visible. | GOS-RV-006, 037 | Doble clic/reintento; sincronización offline; orden cronológico por hora servidor; evento único por transición; corrección compensatoria; reconstrucción de OI/OT. |
| F-37 Checklists técnicos versionados | `main.js`: `renderVehicleReceptionForm`; `gos-core.js`: `handleSaveVehicleReception`, `handleCreateOT`, `handleSaveOTDetails`. | Recepción muestra 11 categorías fotográficas y métricas de calidad (nitidez, iluminación, encuadre); `CalidadCheck` se guarda como datos de recepción/OT. | No implementado como checklist técnico. No hay plantilla por tipo de servicio/etapa, versión, snapshot en OT, evidencia por paso ni bloqueo de cierre. H-82. | GOS-RV-060 | Instalación/revisión/traspaso/desinstalación; versión de plantilla; OT conserva snapshot; sí/no/no aplica; excepción con motivo; cierre bloqueado solo por ítems críticos; cambio de plantilla no altera OT históricas. |
| F-38 Historial de vehículo y equipo | `gos-core.js`: `handleGetVehicleHistory`, `handleCreateOT`, `handleSaveOTDetails`, `handleGetOTDetails`, `handleSaveVehicleReception`. | `main.js`: módulo Consulta Técnica permite búsqueda por VIN y muestra historial de OI/recepción. | Parcial. El historial no integra `Ordenes_Trabajo` ni movimientos/estados de dispositivo, IMEI/SIM; no resuelve reemplazo/devolución ni evita doble instalación lógica. H-68/H-78. | GOS-RV-047, 056 | Varias OT por VIN; equipos sustituidos/retirados/devueltos; serial duplicado; VIN corregido; aislamiento entre clientes/vehículos; permisos de lectura. |
| F-39 Tiempos por etapa | `gos-core.js`: `handleUpdateOrderStatus`, `handleLogPerformance`, `handleUpdateStatistics`, `handleGetOvertimeReport`, `handleGetTechnicianMetrics`, `handleLunchAndRescheduling`. | Dashboard y Reportes consumen resúmenes/horas extras; no existe un registro consistente de traslado, espera, ejecución, pausa y entrega para cada OT. | Parcial. Hay marcas de estado y métricas agregadas, pero faltan timestamps de varias etapas y separación consistente de esperas externas frente a ejecución. H-52/H-69/H-70. | GOS-RV-031, 032, 048, 049 | Pausa/reanudación; cruce de medianoche; espera de cliente/repuesto/tráfico; traslado vs ejecución; cambio de técnico; revisión sin duración fija; agregación por mes/tipo/año. |
| F-40 Ubicación contextual y geocerca | `main.js`: `init`, `setupGeolocation`, `checkArrivalStatus`, `markStatus`; `helpers.js`: `calculateDistance`; `gos-core.js`: `handleUpdateTechnicianLocation`. | `init` inicia `watchPosition`; las actualizaciones llaman al backend y la orden activa puede cambiar estado por proximidad/distancia. | Defectuoso. No se conserva `watchId` ni se detiene al cerrar sesión/finalizar; se envía ubicación aunque no haya orden activa; distancia calculada en metros se compara con umbrales divididos entre 1000. H-27/H-34. | GOS-RV-009 | Consentimiento explícito; permiso denegado; sin orden activa; inicio/fin de watch; baja precisión; distancias 0/50/199/200/201/299/300/301 m; ubicación antigua; batería. |
| F-41 Alertas operativas | `gos-core.js`: `handleSendNotification` escribe en `Notificaciones`; `main.js`: `notifyChange`, `updateNotifications`, `setupNotificationCenter`. | Centro de notificaciones en navbar consulta `getOrders` y deriva alertas localmente; no se encontró handler lector de la hoja `Notificaciones`. | Parcial. La persistencia y el consumidor UI son dos flujos separados; no hay lectura/estado leído/deduplicación/caducidad de la tabla persistida. H-54. | GOS-RV-033 | Persistencia entre sesiones; destinatario/rol; deduplicación; leído/no leído; caducidad; ráfagas; offline y reintentos; UI refleja el registro backend. |
| F-42 Materiales y dispositivos | `gos-core.js`: `handleCreateOT`, `handleSaveOTDetails`, `handleGetOTDetails`; columnas IMEI/SIM y datos de instalación en `Ordenes_Trabajo`. | Formulario de OT y consulta de detalles. No se encontró consumidor de un ledger de movimientos porque no existe. | No implementado como ciclo de vida. Hay campos puntuales, no estados solicitado/reservado/entregado/instalado/defectuoso/sustituido/devuelto/faltante ni prevención de doble instalación. H-78. | GOS-RV-056 | Ciclo completo por OT; ID propio; serial/IMEI/SIM; responsable; duplicado; sustitución/devolución; conciliación sin inventario global no aprobado. |
| F-43 Cámara, QR y OCR | `main.js`: `renderVehicleReceptionForm`, `renderDigitalReceipt`; entradas `input[type=file]`, canvas y URL de QR. | Recepción carga/captura archivo de imagen; comprobante solicita imagen QR a `api.qrserver.com`. | No implementado para cámara/lector/OCR. No se encontró `getUserMedia`, lector QR ni OCR; el QR sí se genera mediante tercero. El envío de URL con token se cubre también en F-44. H-79. | GOS-RV-017, 057 | Abrir cámara solo por acción; liberar tracks; cambio de cámara; QR pequeño/reflejos; fallback manual; OCR editable/cancelable; rendimiento móvil; no enviar imagen/token a tercero. |
| F-44 Portal de cliente por QR | `main.js`: `renderDigitalReceipt`, `renderTicketPreView`; `gos-core.js`: `handleCreateOrder`, `handleGetOrders`, `handleGetClientPortalData`; `Interfaces/HTML/portal.html`; wrapper raíz `portal.html`. | Comprobante crea QR; portal consulta el endpoint GOS con OT y token y renderiza datos. | Parcial/riesgo alto. Token se incluye en `getOrders`; QR envía la URL completa con token a proveedor externo; URL base pierde subdirectorio de GitHub Pages; observación interna se muestra como autorizada; token sin revocación; portal interpola datos con `innerHTML`. H-22/H-44/H-80/H-81. | GOS-RV-003, 017, 058, 059 | Token inválido/revocado; OT ajena; no token en listados; no proveedor QR externo; URL Pages con subruta; lista blanca pública; XSS; noindex/nofollow; caché/referer; portal solo lectura. |

### Resultado de pruebas F-34–F-44

- Pruebas ejecutadas en esta pasada: **ninguna**. La revisión fue estática.
- En el árbol actual (94 archivos) no se encontró directorio de pruebas, `package.json`, workflow CI ni manifiesto Apps Script propio de GOS.
- Tampoco se encontró un archivo/lista Beta identificable. Las pruebas propuestas arriba son criterios pendientes, no resultados aprobados.
- Las notas históricas sobre pruebas puntuales de LockService no sustituyen un harness reproducible ni acreditan los escenarios de esta matriz.
- No se ejecutó navegador, Apps Script, Google Sheets/Drive ni concurrencia real.

### Decisión de auditoría

F-34–F-44 quedan trazados a sus consumidores y tareas, pero siguen pendientes de corrección y pruebas. Esta matriz no cierra Gate 0. El siguiente trabajo es completar la evidencia por subrequisito de PRIMERO–VEINTICINCOAVO y A-01–A-30, revisar dependencias y demostrar cobertura antes de aprobar F-33.


### Adenda — H-85 / GOS-RV-063
La sesión frontend se almacena en localStorage editable y el rol se confía sin integridad/expiración. El requisito debe resolverse junto con GOS-RV-040; no atribuir seguridad de solicitudes directas a un guard visual.


### Adenda — H-86 / GOS-RV-064 (interpretación corregida)
`Instalación completada` es un hito técnico no terminal; `Finalizada` es la entrega posterior con firma/confirmación. El defecto real es que `markStatus()` no limpia el seguimiento transitorio ni libera Wake Lock al completar instalación y la inicialización puede reactivar ese estado como activeTechJob. La orden debe permanecer abierta/visible para entrega. No se debe convertir automáticamente a `Finalizada`.

### Adenda — H-87 / GOS-RV-065
El backend ejecuta rendimiento y reajuste tanto para `Instalación completada` como para `Finalizada`; la secuencia puede duplicar medición y reajuste. Definir un único hito de ejecución por tipo de trabajo y hacer idempotentes los efectos.

### Adenda — H-88 / GOS-RV-066
El historial conserva fecha/hora, pero el flujo de salida no adjunta lat/lng al evento; la última ubicación del técnico se escribe por separado. `watchPosition` puede disparar varias solicitudes mientras la primera sigue pendiente. Persistir snapshot de ubicación e idempotencia por evento.


### Criterio funcional obligatorio para el ciclo de instalación/entrega
`Haciendo pruebas` → `Instalación completada` (automático por salida de geocerca o declaración manual) → entrega del vehículo y firma digital → `Finalizada`.
La transición automática no debe cerrar la OT ni omitir la firma. Después de `Instalación completada`, la OT sigue visible para completar la entrega, pero sale del contexto transitorio de seguimiento GPS y libera Wake Lock. Métricas y reajustes de agenda se generan una sola vez al cierre de ejecución; la entrega no duplica esos efectos. El evento de geocerca guarda coordenadas, fecha/hora y origen de forma inmutable/idempotente.

### Adenda — H-89 / GOS-RV-067: cierre administrativo y firma de entrega

| Requisito | Estado revalidado | Evidencia | Tarea |
|---|---|---|---|
| Finalización posterior a entrega y firma | Defectuoso: la lista de órdenes permite Finalizada desde En Camino/Llegó/Vehículo recibido; el backend acepta el estado sin validar transición ni firma | main.js: acciones de lista y formulario de entrega; gos-core.js: handleUpdateOrderStatus | GOS-RV-006, GOS-RV-067 |
| Persistencia de firma de entrega en OT | No cumplido: el formulario envía firmaDigital a Ordenes; Firma_Cliente_Entrega/FechaHora_Entrega están declaradas en OT, pero no se encontró consumidor que las escriba | main.js: formulario de entrega; gos-core.js: updateOrderStatus y esquema Ordenes_Trabajo | GOS-RV-046, GOS-RV-067 |
| Compatibilidad de IDs de historial | Riesgo de migración: getOvertimeReport consume Historial_Estados por índices fijos; Log_Rendimiento reutiliza OI como ID de fila | gos-core.js: handleGetOvertimeReport y handleLogPerformance | GOS-RV-037, GOS-RV-065 |

H-67 queda precisado: las firmas de recepción se guardan en OT; la firma del flujo de entrega se escribe actualmente en OI. GOS-RV-046 debe resolver cada tipo de firma por separado. H-89 y GOS-RV-067 son nuevos; no cierran Gate 0.

### Adenda — H-90 / GOS-RV-068: protección real de la rama base

| Requisito operativo | Estado verificado | Evidencia | Tarea |
|---|---|---|---|
| Protección de main | No configurada: GitHub devuelve protected=false y protection.enabled=false | Metadatos API de branches/main, 2026-11-30 | GOS-RV-068 |

La regla local de no modificar main se mantiene, pero no está respaldada por protección server-side. No se alteró la configuración de ramas.

### Adenda — H-91/GOS-RV-069: máquina de estados canónica OI/OT

| Requisito | Estado | Evidencia | Tarea |
|---|---|---|---|
| FSM completa por tipo de trabajo, ciclo OI separado del OT y transiciones/precondiciones | No reconciliada | handleUpdateOrderStatus; creación OT en Recepción; consumidores de geocerca/entrega y reportes | GOS-RV-069 |

La matriz propuesta `matriz_estados_GOS_Gate0_2026-11-30.md` es un borrador de análisis; no es una especificación aprobada. Debe contrastarse con requisitos históricos y consumidores antes de implementarse.


### Adenda — H-92 a H-94: portal/QR, FSM backend y creación OT
| Hallazgo | Estado | Evidencia | Tarea |
|---|---|---|---|
| H-92 Portal/QR destino y ruta operativa | Defectuoso/riesgo | main.js genera origin + /portal.html; portal operativo en Interfaces/HTML/portal.html; portal raíz stub | GOS-RV-070 |
| H-93 validación FSM de actualización OI en backend | Defectuoso/riesgo | handleUpdateOrderStatus asigna status del payload directamente sin guard de transición/rol visible en el handler | GOS-RV-071 |
| H-94 concurrencia/idempotencia de creación OT | Riesgo no resuelto | handleCreateOT actualiza contador y crea OT; no se observó lock/idempotencia en bloque inspeccionado | GOS-RV-072 |

Inspección estática; no se ejecutaron pruebas runtime ni de concurrencia. Estos hallazgos complementan H-89/H-91 y permanecen pendientes de Gate 0.


### Adenda — H-95 y H-96: geocerca de salida y evidencia de entrega
| Hallazgo | Estado | Evidencia | Tarea |
|---|---|---|---|
| H-95 Automatismo que cambia a Instalación completada por geocerca de salida durante pruebas | Riesgo | main.js checkArrivalStatus invoca markStatus al superar el umbral de distancia, sin evidencia estructurada de pruebas aprobadas | GOS-RV-073 |
| H-96 Persistencia de firma/fecha de entrega en OT | Desalineado | UI manda firmaDigital/fechaInstalacion; handler OI los persiste en Ordenes, no se observó escritura en campos específicos de entrega OT | GOS-RV-074 |

Inspección estática; validar falsos positivos, evidencia de entrega, fuentes canónicas, FSM e idempotencia antes de corregir.


### Adenda — H-97: dashboard y semántica de cierre
| Hallazgo | Estado | Evidencia | Tarea |
|---|---|---|---|
| H-97 Dashboard fusiona hito técnico y cierre administrativo | Desalineado | renderDashboardModule agrupa estados Instalación completada y Finalizada en "Completadas" | GOS-RV-075 |


### Adenda de revalidación estática — 2026-11-30
- Portal revalidado: token comprobado en backend; la consulta entrega Observaciones internas y portal las muestra como autorizadas (H-80/GOS-RV-058). Datos interpolados en innerHTML; confirma riesgo XSS anterior (H-25/H-31/A-13). QR usa proveedor externo para generar imagen con URL/token (H-92/GOS-RV-070; riesgo de privacidad por revisión).
- Agenda revalidada: vista por sector y rol, polling/cache; técnico exterior/alias y RBAC/sector requieren reconciliación (H-46/H-62/H-63). Date comparison y slots requieren tests UTC/local.
- Horas extra revalidado: consume eventos por columnas posicionales, primer inicio/último fin por iteración y estado final incluyendo Instalación completada/Finalizada; revisar timezone, orden, idempotencia y coherencia con FSM (GOS-RV-037/065/075).
- Inspección de Motores de negocio confirma stubs AgendaEngine/PlanificacionEngine/ReportesEngine. No runtime; evidencia estática.



## Solicitud nueva — GOS-RV-080 / H-102: consulta resumida de vehículos
| Requisito | Estado revalidado | Evidencia | Tarea |
|---|---|---|---|
| Mostrar logo, imagen del vehículo, modelo, versión/encendido, años y solo bloqueo/apertura; excluir imágenes/datos de corte y capacidades adicionales | No conforme / pendiente de implementación | main.js renderConsultationModule y openConsultationDetailModal; Motores de negocio/consultas.js getTechnicalCapabilities; CATALOG/getCatalogData aún requiere contrato real | GOS-RV-080 |

La imagenVehiculo es el único campo permitido para la fotografía del vehículo. La aplicabilidad de bloqueo/apertura no puede inferirse de tipoCorte1, de la categoría ni de valores vacíos hasta validar el contrato CATALOG. La tarea depende de Gate 0, F-33 y GOS-RV-078.





## Revalidación RBAC y usuarios — GOS-RV-040/045
| Requisito | Estado | Evidencia | Tarea |
|---|---|---|---|
| Organización de roles/permisos | Política vigente: frontend organiza visibilidad; servidor no autentica ni valida roles/permisos por solicitud | Instrucciones.md §2-5; DATA-36 | GOS-RV-040 (política resuelta) |
| Usuarios y credenciales propios GOS, sin AUTH/Users GPSpedia | No conforme / crítico | main.js AUTH/login; Legacy/auth/auth.js texto plano y logs de credenciales; GOS_CORE getGpsPediaUsersSheet CRUD externo; SHA-256 sin salt | GOS-RV-045 |

GOS-Auth no emite contexto firmado, sesión ni token. GOS-Admin es propietario de perfiles/roles/sectores; el frontend organiza permisos y visibilidad. Los servidores no implementan RBAC ni validación de identidad por solicitud. No se inicia migración ni corte antes de aprobar esquema F-33 y plan reversible.





## Revalidación de fuentes CATALOG — H-99/H-100
| Elemento | Evidencia local | Dictamen |
|---|---|---|
| services/GPSpedia/catalog.js | GPSpedia-CATALOG v2.4.1, 2,355 líneas, configuración propia; sin manifiesto/automatización en su carpeta | Procedencia y deployment no demostrados; no retirar |
| Legacy/catalog/catalog.js | GPSpedia-CATALOG v2.4.0, 620 líneas, configuración diferente | Fuente histórica/alternativa; no asumir activa |
| URL consumida por GOS | Coincide con la declarada por Legacy/gpspedia/api-config.js | No identifica por sí sola el código desplegado |
| Consumidor GOS | main.js usa CATALOG/getCatalogData | Mantener read-only y proyectar lista blanca |
| Semántica capacidades | No hay respuesta runtime verificada | Bloqueo/apertura no certificados |

No existe .clasp.json, workflow GitHub de deployment ni appsscript.json en services/GPSpedia. El manifiesto encontrado en Legacy/imagen no acredita CATALOG. La verificación de deployment activo requiere inspección externa de Apps Script; no se declara inexistente.





## Revalidación de código — firmas y transiciones OI/OT (2026-11-30)
| Elemento | Evidencia actual | Consecuencia |
|---|---|---|
| Firma recepción | UI llama saveOTDetails, no comprueba status y continúa; backend actualiza OT por claves libres | Recepción puede quedar sin firma o con campos no autorizados |
| Firma entrega | UI llama updateOrderStatus; backend escribe Firma Digital en OI | No se llena Firma_Cliente_Entrega/FechaHora_Entrega de OT |
| Portal | Lee Firma Digital de OI | Fuente no canónica frente a firmas de recepción/entrega en OT |
| Ciclo técnico | markStatus actualiza OI; OT cambia en creación/recepción | OI/OT divergen y comparten estados |
| FSM backend | handleUpdateOrderStatus escribe estado arbitrario | No hay validación de transición/precondición |
| Creación OT | Lock global actual, pero contador antes de duplicate check; sin idempotency key/unicidad manual | Consumo de números y riesgo de IDs duplicados |
| Geocerca | Marca Instalación completada por salida de radio | Falta snapshot estructurado; no debe ser autoridad aislada |

La matriz FSM de este archivo sigue siendo propuesta, no certificación. Corregir GOS-RV-072: existe ScriptLock global en doPost del monolito actual; no sustituye idempotencia ni coordinación entre deployments.


## Adenda de trazabilidad — continuidad Gate 0, 2026-12-01

| Área revalidada | Resultado estático | Tareas vinculadas | Evidencia / prueba pendiente |
|---|---|---|---|
| Agenda y fechas | UTC/local no uniforme; fallback capacidad | GOS-RV-007/008/030/032/036/065 | TZ local, cambios de día, capacity truth |
| Reportes y métricas | Filtros sector/actor backend no visibles | GOS-RV-023/031/049/050/040/045 | endpoint directo por sector/rol |
| Horas extra | Payload actor, eventos no ordenados, atribución actual, persistencia mensual no idempotente | GOS-RV-037/065/075/081 | historial, meses cruzados, reintentos |
| Portal/QR | token fallback, proveedor QR externo, interpolación HTML, minimización de datos | H-80/H-92, GOS-RV-058/070, RBAC/privacy | XSS, token, expiración, referrer/cache |
| Recepción/OT | duplicación, sincronización parcial, contador, allowlist | GOS-RV-026/046/047/067/069/071/072/073, H-94 | doble envío, fallo entre hojas, firma/ID |
| Cache/sector/session | dataset amplio filtrado UI; cache/session aislamiento no comprobado | GOS-RV-009/034/040/045/081 | cache multiusuario, logout, sesión vencida |
| GPS/FSM | watchPosition lifecycle y contexto local; mutaciones arbitrarias | GOS-RV-009/034/F-40, FSM | GPS activo, precisión, transiciones, idempotencia |
| Notificaciones/automatismos | mutaciones en getOrders, efectos secundarios reintentos, log actor fijo | GOS-RV-022/023/065 | concurrency, recuperación, outbox |

Inspección estática; no constituye conformidad runtime. Los hallazgos están vinculados a tickets existentes, sin duplicar.


## Adenda — matriz de pruebas previa a F-33 (2026-12-01)
Se añade la referencia `matriz_pruebas_F33_Gate0_2026-12-01.md`, que desglosa escenarios de aceptación para esquema, encabezados, ID, relaciones, idempotencia, consumidores posicionales, estilos/filtros, bootstrap, Drive, backups/restauración, locks y recuperación. Es una lista de pruebas pendientes, no resultados. El gate sigue bloqueado hasta completar contratos, pruebas aisladas y autorizadas runtime, integridad, respaldo y code review.


## Adenda — bootstrap y consumidores F-33 (2026-12-01)
Revalidación estática documenta initializeSystem parcial, creación de hojas dispersa, seeds distribuidas, getHeaderMap sin detección de colisiones/encabezados vacíos, getNextId sin comprobación final de unicidad, bootstrap condicionado a Configuración vacía y consumidores posicionales de usuarios externos. Vincular con F-33 y GOS-RV-045; GOS-RV-040 se resuelve por política simple vigente; requisitos/tests pendientes, no duplicar tareas ni cerrar gate.


## Gate 0 — conciliación preliminar del inventario de tablas (2026-12-01)
Extracción estática de llamadas literales a `findOrCreateSheet` en `services/gos/gos-core.js`: 24 nombres únicos referenciados. `initializeSystem()` declara 17 tablas. La lista de referencia literal contiene 11 tablas que no están declaradas directamente en `initializeSystem()` (Clientes, Configuracion, Estadisticas, Historial_Estados, Log_Rendimiento, Notificaciones, Ordenes, Ordenes_Archivo, Reporte_Horas_Extras, Tecnicos, Usuarios); otras tablas declaradas por inicializador no se identifican por llamadas directas en este conteo. Es un conteo estático de patrones, no un inventario exhaustivo: llamadas dinámicas, funciones externas y hojas de otros archivos aún deben incluirse. Registrar como discrepancia F-33, no como 28 tablas confirmadas ni esquema completo.


## Conciliación de operaciones CRUD y persistencia — 2026-12-01
La relectura de gos-core.js (con patrones de operaciones Sheets) confirma riesgos para contrato F-33: wrapper de persistencia (`appendRow`, `setValue`, `deleteRow`) no garantiza validación de esquema/actor/idempotencia; archivo de órdenes archiva y elimina filas de la hoja original (`Ordenes_Archivo` + deleteRow) sin evidencia estática de transacción o reconciliación; el flujo de creación de usuario usa IDs derivados de cantidad de filas y escribe en hoja Users externa a GPSPEDIA_SPREADSHEET_ID; la eliminación de usuario borra registro y desactiva relación usuario-sector, con dependencias por revisar; cliente y OT/reception escriben JSON o campos de forma dispersa; registro de log/auditoría crea hojas según uso. Estas operaciones requieren inventario de mutaciones, clave idempotente, política de archive/delete y recuperación, revisión de relaciones y migración de fuente Users. Hallazgos estáticos, no pruebas ni cambios funcionales.


## Referencia de catálogo CRUD F-33 (2026-12-01)
Creado `catalogo_persistencia_preliminar_F33_2026-12-01.md` como inventario parcial de persistencia, operaciones observadas, riesgos CRUD, discrepancias de inicializador y conciliación pendiente. No es esquema definitivo ni prueba; se requiere recorrer API/handlers y archivos restantes.


## Addendum DATA-135 — aclaración normativa y colisión H-102 (2026-12-02)
- Las recomendaciones históricas de contexto firmado, tokens, claims y RBAC en servidor quedan supersedidas por Instrucciones.md.
- H-101 (DATA-97) es el bloqueo de Users externo/propiedad de datos.
- **H-102-SEC** identifica únicamente las comprobaciones de rol heredadas en handlers; no se deben ampliar.
- **H-102/GOS-RV-080** identifica la consulta resumida de vehículos; su tarea permanece independiente.
