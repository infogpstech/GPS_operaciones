# Revalidación integral GOS — apertura y primera pasada estática

- Fecha: 2026-11-30
- Repositorio: `infogpstech/GPS_operaciones`
- Rama auditada: `v1_work`
- Commit de código/documentación tomado como snapshot previo a esta auditoría: `641414f4e981ce52e0e1f641052babcf97f1558d`
- Rama base protegida: `main`
- HEAD de `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`
- Comparación antes de esta auditoría: `v1_work` 115 commits adelante, 0 detrás.
- Alcance de esta entrega: revalidación estática inicial; Gate 0 continúa abierto.

## 1. Respaldo y método

El commit `641414f4e981ce52e0e1f641052babcf97f1558d` conserva el snapshot completo del repositorio anterior a las actualizaciones documentales de esta auditoría y sirve como punto de recuperación versionado. No se modificó código funcional durante esta pasada.

Se leyeron los documentos base en el orden indicado por `Instrucciones.md`: `Instrucciones.md`, `README.MD`, `checkpoint.md`, `plan_de_trabajo_gos.md`, `tareas_pendientes.txt`, `Auditoria.txt`, `Instrucciones.txt`, `arquitectura_estructura_GOS.md`, `ChangesLogs.txt`, investigaciones y expedientes F-31 a F-44, investigación/auditoría F-33, plantilla de investigación y diario del técnico. También se inspeccionó el árbol completo del repositorio y los archivos de implementación relacionados.

La revisión fue estática. No se ejecutó la aplicación desplegada, Apps Script, Google Sheets/Drive, pruebas de navegador ni concurrencia real. No se declara conformidad runtime. La falta de conexión directa de ChatGPT a Google no bloquea el desarrollo de código Apps Script ni pruebas mock; solo impide afirmar que se ejecutaron operaciones reales en la cuenta.

## 2. Convención de revalidación

Los estados históricos no se aceptan como evidencia. Se clasifican con el estado observado en el commit auditado:

- **VERIFICADO Y CONFORME:** código y evidencia actual satisfacen el requisito revisado.
- **PARCIAL:** existe parte del flujo, faltan criterios o cobertura.
- **NO IMPLEMENTADO:** no existe implementación funcional identificable.
- **DEFECTUOSO:** existe código, pero hay un defecto reproducible por inspección.
- **REGRESIÓN:** una implementación previa dejó de cumplir.
- **BLOQUEADO POR DEPENDENCIA:** falta un contrato o insumo que no debe inventarse.
- **NO APLICA JUSTIFICADO:** requisito sustituido expresamente o no aplicable con razón documentada.

## 3. Matriz histórica PRIMERO–VEINTICINCOAVO

| Solicitud histórica | Estado revalidado | Evidencia / dictamen |
|---|---|---|
| PRIMERO — procedimiento de desarrollo | PARCIAL | La normativa y el flujo documental existen. Los estados anteriores de 100 % no estaban respaldados por pruebas completas; esta revalidación corrige esa práctica. |
| SEGUNDO — dashboard y recepción | PARCIAL / DEFECTUOSO | Hay dashboard, recepción, firmas, 11 categorías fotográficas y anotación de daños. La supuesta nitidez se estima por contraste promedio y el encuadre no se mide realmente. Las fotos se reducen y se guardan como Base64 en Sheets. |
| TERCERO — OI/OT, comprobante, QR y portal | PARCIAL / DEFECTUOSO | Se crea OT vinculada a OI, se genera comprobante y existe portal con token. La URL se construye con `window.location.origin + /portal.html`, perdiendo el subdirectorio de GitHub Pages de proyecto. `getOrders` devuelve el campo Token a todos los consumidores. El portal interpola datos en `innerHTML` sin escape. |
| CUARTO — estados, firmas, historial y dashboards | PARCIAL | Existen estados e historial, pero no hay máquina de estados central estricta. El módulo de órdenes lista OI; no hay una vista operativa independiente y completa de OT. |
| QUINTO — PWA independiente | PARCIAL / RIESGO CRÍTICO | Manifest y registro del Service Worker existen. El evento `activate` elimina cualquier caché del origen cuyo nombre no sea el de GOS. El manifest referencia PNG que no están en el árbol. El modo offline no conserva una cola de escrituras. |
| SEXTO — agenda, cupos y bloqueos | PARCIAL / DEFECTUOSO | Hay agenda, reservas y bloqueo temporal. `handleUnlockSlot` elimina bloqueos por fecha/hora sin validar propietario. `handleLockSlot` consulta una hoja local `Usuarios` sin esquema ni población y cae al sector por defecto. La expiración solo se procesa al recibir ciertas peticiones, no por un disparador autónomo demostrado. |
| OCTAVO — auditoría integral | PARCIAL | Es un requisito de proceso. La auditoría anterior no cubría todas las omisiones; esta matriz amplía el alcance. |
| NOVENO — cobertura total | PARCIAL | No existe evidencia para certificar cobertura total. |
| DÉCIMO — roles y administración | PARCIAL / RIESGO ALTO | Hay RBAC en la interfaz, pero la sesión se restaura desde `localStorage`. Las acciones GOS_CORE son llamadas públicas y varias autorizaciones se basan en `requestorUsername` enviado por el cliente, por lo que puede suplantarse. Este riesgo debe documentarse a la luz de VEINTEAVO, que solicita no repetir validación de sesión en cada servicio; no se debe introducir autenticación compleja sin aprobación. |
| DOCEAVO — navegación, pantalla inicial y agenda | PARCIAL | Hay navegación y dashboard. `style.css` no tiene breakpoints móviles; solo reglas de impresión. |
| TRECEAVO — agenda y reservas | PARCIAL / DEFECTUOSO | `isExtraordinarySlot` no considera extraordinario el bloque de 12:00–14:00 de lunes a viernes. La configuración de horarios/cupos sigue dispersa y hay fallbacks hardcodeados. |
| QUINCEAVO — separación OI/OT | PARCIAL / DEFECTUOSO | Se crea OT y se valida coincidencia de VIN, pero no longitud de 17 caracteres ni unicidad global de ID manual. La interfaz principal lista OI; la OT no tiene vista completa separada. La creación de OT cambia OI a “Vehículo recibido” antes de completar la recepción. |
| DIECISEISAVO — independencia, modularidad, offline y UI | PARCIAL / DEFECTUOSO | GOS tiene su Spreadsheet/carpeta propios en configuración, pero el login AUTH y el CRUD de usuarios siguen vinculados a Users de GPSpedia. Seis motores son stubs; no hay Outbox; no hay responsive real; `main.js` sigue siendo monolítico. |
| DIECISIETEAVO — auditoría y pendientes | PARCIAL | Los archivos existen, pero conservan estados históricos y políticas contradictorias que requieren reconciliación. |
| DIECIOCHOAVO — plan ejecutable | PARCIAL | Existe plan por fases, pero documentos F-33/arquitectura aún contienen frases obsoletas sobre prohibición general de respaldos en Drive y bloqueo de desarrollo por falta de conector Google. |
| DIECINUEVEAVO — continuidad | PARCIAL | Hay checkpoints, pero deben actualizarse con el HEAD real y resultados verificados de cada sesión. El README real se llama `README.MD`. |
| VEINTEAVO — autenticación básica y GPSpedia read-only | NO CUMPLIDO | La interfaz llama AUTH; el servicio legado compara contraseñas en texto plano y registra el payload de login/contraseña en Logs. GOS_CORE usa SHA-256 sin salt y acepta texto plano como fallback. No hay bloqueo temporal. CRUD y consulta de roles leen/escriben Users de GPSpedia. No se implementa revalidación por cada servicio, lo cual coincide con la instrucción del usuario; el defecto es que la autenticación básica actual no cumple el hash+salt/bloqueo y la fuente de usuarios no es propia. |
| VEINTIUNOAVO — auditoría y arquitectura modular | PARCIAL | Hay investigación y propuesta de dominios, pero el código sigue concentrado en un monolito y los motores no se han implementado. |
| VEINTIDOSAVO — tablero de despacho, UI, esquema y CATALOG | PARCIAL | El dashboard actual no equivale a una consola de despacho en vivo. El estilo de botones y CSS modular no está completado. CATALOG se consulta, pero el endpoint `getCatalogData` entrega cortes, logos, tutoriales y relay completos al navegador; no se limita a respuestas mínimas de capacidades. |
| VEINTITRESAVO — benchmark FSM, OSS y APIs | PARCIAL / DEPENDENCIA | Existe investigación preliminar F-31/FSM y funciones candidatas F-34–F-44. No se actualizó investigación web en vivo en esta pasada ni se integraron APIs/repositorios. Las propuestas no deben tratarse como implementadas. |
| VEINTICUATROAVO — diario del técnico | VERIFICADO COMO DOCUMENTACIÓN | Existe `diario_tecnico_instalador.md` con reglas correctas de privacidad y no hostigamiento. No hay entradas porque aún no se ha compartido una experiencia de campo para registrar. |
| VEINTICINCOAVO — inicio de implementación | VERIFICADO COMO REGISTRO; GATE 0 EN CURSO | El primer checkpoint fue creado. La auditoría de revalidación integral es ahora la primera actividad; todavía no está cerrada. |

En `Instrucciones.txt` no aparecen bloques numerados SÉPTIMO, ONCEAVO ni CATORCEAVO. No se inventan requisitos para llenar esos huecos; se mantienen las solicitudes reales localizadas en los demás documentos.

## 4. Revalidación de tareas técnicas 1–6

| Tarea | Estado actual | Resultado |
|---|---|---|
| 1.1 Rutas del Service Worker | PARCIAL | Las rutas principales CSS/JS existen, pero la estrategia de caché sigue eliminando cachés ajenas. |
| 1.2 Iconos y logos | PARCIAL | Los SVG existen y se referencian; los PNG declarados en manifest no están en el árbol. |
| 1.3 Duplicados y limpieza | PARCIAL | `services/gos/despachador.js` y `Motores de negocio/despachador.js` son idénticos. `portal.html` raíz es un redirect necesario al portal real, no una copia completa que deba borrarse sin sustituir la ruta. Persisten archivos `.bkp` versionados. |
| 2.1 LockService | PARCIAL | `doPost` usa ScriptLock de 10 s para casi todas las acciones, incluidas lecturas; no se ha certificado concurrencia ni cobertura fuera de doPost. |
| 2.2 Tokens por servicio | NO APLICA / SUPERSEDIDA | VEINTEAVO sustituye expresamente el diseño de tokens complejos y revalidaciones repetitivas. No implementar esa propuesta anterior. |
| 2.3 Hash+salt y bloqueo | NO CUMPLIDO | Hash sin salt, fallback de texto plano, AUTH legado compara y registra contraseñas; falta bloqueo temporal. |
| 2.4 Evidencias en Drive GOS | NO CUMPLIDO | Fotos y firmas se guardan como cadenas Base64 en celdas de Sheets; no se encontró carga real de fotografías a subcarpetas Drive. Drive oficial GOS sí está permitido para estos archivos y respaldos. |
| 3.1 Asignación óptima | DEFECTUOSO | `getOptimalTechnicianForJob` calcula score pero nunca compara/actualiza `minScore`; puede devolver el primer técnico aunque todos estén indisponibles. `handleAutoAssignTechnical` usa la lista global para trabajo local y no filtra sector/disponibilidad/skills. |
| 3.2 AgendaEngine | NO IMPLEMENTADO | Es un objeto stub de dos líneas. |
| 3.3 ReportesEngine | NO IMPLEMENTADO | Es un objeto stub de dos líneas; existen handlers en backend, no el motor modular. |
| 3.4 BusquedaEngine | NO IMPLEMENTADO | Es un stub; hay helper Levenshtein, pero no está integrado en el motor. |
| 3.5 AutenticacionEngine | NO IMPLEMENTADO | Es un stub. |
| 4.1 CSS inline | NO CUMPLIDO | `main.js` conserva aproximadamente 480 atributos `style=`. |
| 4.2 Modularización UI | NO CUMPLIDO | `main.js` tiene 6,398 líneas y mezcla UI, estado, eventos y peticiones. |
| 4.3 UI OI/OT | PARCIAL | Existe creación de OT, pero no una vista separada completa de OT. |
| 5.1 Responsive | NO CUMPLIDO | `style.css` solo tiene `@media print`, no breakpoints móviles. |
| 5.2 Navegación móvil | NO CUMPLIDO | No se encontró menú móvil dedicado con targets táctiles definidos. |
| 5.3 Outbox | NO IMPLEMENTADO | IndexedDB contiene stores de caché orders/clients/locations/config; no hay cola de mutaciones, idempotencia, backoff ni reconciliación. |
| 6.1 CATALOG read-only | PARCIAL / DEFECTUOSO | El frontend usa CATALOG para lectura, pero `getCatalogData` expone datasets completos. `getTechnicalCapabilities` infiere “Sí” por reglas genéricas y solo revisa `tipoCorte1`; no es una respuesta fiable del catálogo. GOS_CORE también conserva CRUD de Users en GPSpedia, contrario al contrato read-only. |
| 6.2 Pruebas y limpieza | NO CUMPLIDO | No se encontró suite/configuración de pruebas, `package.json` ni manifiesto Apps Script de GOS. No se ejecutó `node -c`; los archivos `.bkp` siguen en el repositorio. |

## 5. Hallazgos técnicos nuevos o confirmados

### H-21 — Credenciales expuestas en logs y autenticación heredada
**Severidad crítica.** `main.js` llama AUTH. En `Legacy/auth/auth.js` el router registra el payload completo y el handler registra explícitamente `fromSheet` y `fromClient` durante la comparación de contraseñas; compara texto plano. En GOS_CORE, `hashPassword` es SHA-256 sin salt y `verifyPassword` acepta texto plano. No hay bloqueo temporal. Debe retirarse el registro de secretos, usar hash+salt y bloqueo básico, sin tokens complejos ni validaciones repetidas entre servicios.

### H-22 — API pública, datos y token de portal
**Severidad crítica.** `doPost` despacha acciones sin autenticación de servicio. `handleGetOrders` devuelve todas las columnas de Ordenes, incluido Token, y datos de clientes; `getClients`, `getTechnicians`, `generateBackup`, `archiveOldOrders`, `initializeSystem` y operaciones de escritura también están expuestas por acción. Varias comprobaciones de rol confían en `requestorUsername` enviado por el cliente. VEINTEAVO prohíbe revalidación de sesión por servicio; esa decisión se respeta, pero el alcance de exposición debe aceptarse conscientemente y los datos/token que no necesita la UI deben dejar de devolverse.

### H-23 — Inyección HTML / XSS almacenado
**Severidad crítica.** `main.js` y `Interfaces/HTML/portal.html` interpolan valores de órdenes, clientes, observaciones, usuarios, catálogo y mensajes en `innerHTML` sin escape contextual. El portal público recibe datos almacenados por el backend. Debe escaparse texto, validar atributos/URLs y evitar construir HTML con datos no confiables.

### H-24 — Consulta CATALOG excede el contrato mínimo
**Severidad alta.** `main.js` consume `getCatalogData`; el servicio retorna `cortes`, `cortesPhysical`, categorías, logos, tutoriales y relay. La UI conserva registros completos. `ConsultasEngine.getTechnicalCapabilities` asigna capacidades por defecto sin verificar los campos de cada vehículo y omite cortes 2/3. `handleGetTechnicalConsultation` en GOS_CORE es una simulación. El contrato final debe devolver solo las capacidades autorizadas y nunca presentar reglas simuladas como consulta real.

### H-25 — Esquema inconsistente e IDs incompletos
**Severidad alta.** El inicializador declara 17 pestañas; el backend referencia 28 pestañas locales, además de la hoja externa Users. `findOrCreateSheet` no repara hojas existentes. `getHeaderMap` solo usa `trim()`. No hay SchemaRegistry/MigrationRegistry. Hojas como Clientes, Notificaciones, Historial_Estados, Firmas_Tecnicos, Auditoria, Logs, Usuarios_Sectores, Estadisticas y Reporte_Horas_Extras carecen de columna ID propia en los encabezados observados. `Usuarios_Sectores` relaciona por nombre. `Log_Rendimiento` reutiliza el ID de OI, lo que no identifica eventos repetidos. Se requiere inventario y contrato completo F-33.

### H-26 — Asignación, sector y agenda
**Severidad alta.** El asignador normal usa técnicos de la lista global, no la lista del sector; no verifica skills ni indisponibilidad. `getOptimalTechnicianForJob` no compara score. `isExtraordinarySlot` omite el bloque de 12:00–14:00 entre semana. `handleUnlockSlot` no comprueba propiedad del bloqueo. `handleLockSlot` consulta una hoja Usuarios local no inicializada y puede asignar sector por defecto.

### H-27 — Seguimiento permanente y geocerca incorrecta
**Severidad crítica.** `setupGeolocation` inicia `watchPosition` durante `init`, antes de login, sin conservar el watchId ni detenerlo al cerrar sesión. Para cualquier usuario con sesión se envía ubicación de forma continua, incluso sin orden activa. `calculateDistance` devuelve metros, pero `checkArrivalStatus` compara con umbrales 0.2/0.3 (kilómetros), lo que rompe llegada/salida. Contradice F-40 y el diario del técnico: ubicación contextual, con permiso visible y sin seguimiento permanente.

### H-28 — Fotos y firmas almacenadas en celdas
**Severidad alta.** `handleSaveVehicleReception` serializa fotos Base64, daños y calidad en RecepcionVehiculos y Ordenes_Trabajo. No guarda archivos reales en Drive GOS. Esto puede superar límites de celdas/cuotas y dificulta conservar evidencias. Sheets debe almacenar IDs/metadatos/URLs; los binarios deben ir a subcarpetas del Drive oficial GOS.

### H-29 — Backup parcial y sin control de acceso
**Severidad alta.** BackupManager incluye solo diez pestañas, captura errores por pestaña y aun así puede reportar éxito con backup parcial. `Database.getTableValues` crea hojas vacías al consultar nombres inexistentes. `generateBackup` está expuesto en doPost. El destino usa CONFIG.ROOT_FOLDER_ID y la carpeta Backups, lo cual es correcto en concepto si apunta a GOS oficial; no debe deshabilitarse por una prohibición general inexistente. Debe validar destino, integridad, cobertura, fallos parciales y retención.

### H-30 — Configuración y destino Drive modificables desde hoja
**Severidad alta.** `handleGetSystemConfig` devuelve todos los parámetros, incluido RootFolderId, al frontend. `handleGetOrCreateOrderFolder` prefiere `Sistema.RootFolderId` guardado en Configuracion antes de `CONFIG.ROOT_FOLDER_ID`. El destino oficial debe resolverse desde configuración estructural confiable y no poder desviarse a CATALOG por una celda operativa.

### H-31 — Portal y rutas QR
**Severidad alta.** El portal real vive en `Interfaces/HTML/portal.html`; `portal.html` raíz es un redirect wrapper útil. La URL QR usa `window.location.origin + /portal.html`, lo que pierde `/GPS_operaciones/` en GitHub Pages de proyecto. El QR se genera mediante un servicio externo con la URL/token, exponiendo el token al proveedor y dependiendo de red externa.

### H-32 — Estructura de pruebas y configuración de Apps Script
**Severidad alta.** No se encontró suite de tests, configuración de build, `package.json` ni manifiesto `appsscript.json` para GOS. `migracion.html` simula progreso visual y rollback; no ejecuta migraciones reales. Las afirmaciones de pruebas en documentos anteriores deben distinguir mock, estática y runtime.

### H-33 — Documentación contradictoria
**Severidad media.** README contiene un ID antiguo de Spreadsheet y URLs heredadas AUTH/WRITE/USERS/FEEDBACK. `arquitectura_estructura_GOS.md`, plan F-33 y otros expedientes aún conservan frases que prohíben todo almacenamiento en Drive GOS, contradiciendo la aclaración posterior: respaldos y evidencias sí pueden ir a la carpeta oficial GOS, nunca a CATALOG.

## 6. Estado F-31 a F-44

| Requisito | Estado revalidado |
|---|---|
| F-31 — investigación de plataformas FSM | PARCIAL: referencias y criterios documentados; benchmark vivo/fuentes fechadas y comparables pendientes. |
| F-32 — autonomía y configuración central | PARCIAL: existe hoja Configuracion, pero hay valores operativos hardcodeados y dependencias heredadas. |
| F-33 — esquema declarativo | NO IMPLEMENTADO: inicialización parcial y sin registry, migraciones, contrato de ID/relaciones ni tests. Es el primer gate técnico después de Gate 0. |
| F-34 — consola visual de despacho | PARCIAL: dashboard y tablas existen; falta tablero de despacho por estado, calendario/mapa operativo, refresco incremental y aislamiento sectorial real. |
| F-35 — elegibilidad/skills | DEFECTUOSO: asignación actual no filtra correctamente sector/disponibilidad y no usa score válido. |
| F-36 — timeline inmutable | PARCIAL: Historial_Estados existe, pero sin ID propio, timestamp único de servidor ni garantías de inmutabilidad. |
| F-37 — checklists versionados | NO IMPLEMENTADO: no hay registro de plantillas versionadas ni bloqueo por ítems obligatorios. |
| F-38 — historial vehículo/equipo | PARCIAL: hay consulta por VIN y fotos de recepción; falta relación completa con dispositivos/seriales/IMEI y permisos. |
| F-39 — tiempos | PARCIAL: hay duración total y horas, no separación consistente traslado/espera/ejecución/pausas. |
| F-40 — ubicación contextual | DEFECTUOSO: seguimiento continuo y geocerca con unidades mezcladas. |
| F-41 — alertas internas | PARCIAL: tabla y notificaciones existen; falta deduplicación, agrupación y caducidad. |
| F-42 — materiales/dispositivos | NO IMPLEMENTADO: hay campos IMEI/SIM en OT, no ciclo de materiales/dispositivos. |
| F-43 — cámara/QR/OCR | PARCIAL: captura de fotos y generación QR; no hay escáner QR/OCR asistido ni Outbox. |
| F-44 — portal QR | PARCIAL / RIESGO ALTO: token UUID y validación en portal existen, pero token se expone desde getOrders, URL base es incorrecta para GitHub Pages y portal tiene XSS potencial. |

## 7. Documentación y recursos con contradicciones detectadas

- `README.MD` señala un Spreadsheet antiguo y publica URLs heredadas; contradice los IDs oficiales definidos en la configuración de GOS y el contrato read-only de CATALOG.
- `arquitectura_estructura_GOS.md` contiene prohibición antigua de respaldos/evidencias en Drive GOS en secciones 1, 4, 6, 9; sección 11 y normativa actual permiten Drive oficial GOS.
- `investigacion_F33_esquema_declarativo_2026-11-30.md` conserva frases antiguas que prohíben BackupManager/Drive GOS, aunque su sección final ya aclara la política correcta.
- `tareas_pendientes.txt` todavía lista como bloqueo la falta de conector Google para iniciar desarrollo y dice que BackupManager está prohibido; ambas afirmaciones están superadas.
- `plan_de_trabajo_gos.md` y auditorías históricas requieren sincronización con la política de respaldos y con la regla de que la falta de acceso directo a Google no bloquea desarrollo.
- `Instrucciones.txt` conserva la redacción histórica de VEINTIDOSAVO; la aclaración posterior de respaldos en Drive oficial GOS es la regla vigente.
- No se encontraron en el árbol actual una suite de pruebas GOS, `package.json`, manifiesto Apps Script GOS ni expediente Beta identificable por los nombres buscados. No se afirma que no existan en otro repositorio o despliegue.

## 8. Bloqueos y decisiones pendientes para cerrar Gate 0

1. Completar la trazabilidad de todas las solicitudes históricas y de cada tarea antigua aún no cubierta por esta primera matriz, incluyendo flujos secundarios y consumidores.
2. Diseñar F-33: inventario completo de 28 pestañas locales, esquema canónico, contrato único de ID, matriz de relaciones, seeds permitidos, SchemaRegistry, MigrationRegistry y pruebas mock.
3. Resolver el arranque de autenticación GOS propia sin usar AUTH/USERS de GPSpedia. El usuario indicó que no se debe migrar la fuente de usuarios hasta tener ruta funcional y prueba con cuentas existentes; se requiere definir método de exportación/importación o bootstrap inicial sin inventar credenciales.
4. Obtener/confirmar el contrato de las nueve consultas read-only de CATALOG. No inventar URLs ni exponer la hoja completa Cortes al frontend.
5. Diseñar pruebas automatizadas/mock porque no existe harness en el repositorio.
6. Reconciliar README, arquitectura, plan, tareas, auditorías y expedientes F-33 con las reglas vigentes.

## 9. Resultado de esta pasada

- Gate 0: **EN CURSO — NO CERRADO**.
- Revalidación estática: primera pasada amplia completada sobre los principales flujos y módulos; falta terminar la trazabilidad documental de cada requisito y cubrir todos los handlers/consumidores secundarios.
- F-33: **NO IMPLEMENTADO**; diseño y pruebas pendientes.
- Pruebas automatizadas, mock y runtime: **no ejecutadas**.
- Código funcional modificado: **ninguno**.
- `main`: **sin modificaciones**.
- Próximo paso: registrar H-21 a H-33 en Auditoria.txt, crear tareas correctivas priorizadas y reconciliar las políticas documentales antes de tocar código funcional.
