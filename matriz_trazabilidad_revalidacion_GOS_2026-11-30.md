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
| CUARTO | Roles y permisos por perfil/división | Defectuoso/riesgo alto | \`RBAC\`, \`showMainView\`, \`loadSection\`, Agenda, Órdenes, Administración y handlers de usuarios | Menú visible por rol incompleto, técnico ve órdenes de compañeros, asesor ve otras divisiones, alias inconsistentes, GOS usa Users de GPSpedia | GOS-RV-039, 040, 041, 042, 043, 044, 045 |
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
| Hash+salt/bloqueo | No cumplido | SHA-256 sin salt, fallback plano, AUTH registra payload/contraseña | GOS-RV-001, 002 |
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
| F-40 Ubicación contextual | Defectuoso | Seguimiento permanente, unidades mixtas y parser/ubicaciones incompletos — GOS-RV-009, 034 |
| F-41 Alertas | Parcial | Notificaciones no persistentes en UI — GOS-RV-033 |
| F-42 Materiales/dispositivos | No implementado | Sin ciclo de vida por OT; no crear inventario global duplicado — GOS-RV-056 |
| F-43 Cámara/QR/OCR | No implementado | Solo selector de archivos y QR generado; no lector/OCR — GOS-RV-057 |
| F-44 Portal cliente | Parcial/riesgo alto | URL, token, observaciones internas, firma y privacidad — GOS-RV-017, 046, 058, 059 |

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
| A-22 Rol Desarrollador | Parcial/defectuoso: admin no tiene guard al entrar y permisos globales no están centralizados | `RBAC`, `loadSection`, `renderAdminModule` | GOS-RV-028, 039, 043, 044 |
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
