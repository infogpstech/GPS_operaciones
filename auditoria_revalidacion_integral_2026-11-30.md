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
| CATORCEAVO — formulario unificado, borradores y validaciones dinámicas | PARCIAL / DEFECTUOSO | Hay un formulario que cubre OI y tipos de trabajo, borradores con fecha/hora/cliente como mínimos, expiración de 60 min activada por peticiones, inventario requerido según empresa, placa dinámica, selección de servicio y autocompletado de clientes/vehículos. No se verifica expiración autónoma; la obligatoriedad de inventario se infiere de empresa; no se valida VIN de 17 caracteres en confirmación y persisten fallbacks de usuario. |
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

En `Instrucciones.txt` no se localizó un bloque dedicado SÉPTIMO. ONCEAVO aparece con la grafía `ONCEAVI`. CATORCEAVO sí aparece dentro de `TAREAS PENDIENTES DE REVISIÓN POR EL MP` como requisito de formulario OI/OT y debe incluirse en la matriz; no tiene un encabezado numerado independiente. Se revalida su contenido original sin inventar un bloque faltante.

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
**Severidad crítica.** `setupGeolocation` inicia `watchPosition` durante `init`, antes de login, sin conservar el watchId ni detenerlo al cerrar sesión. Para cualquier usuario con sesión se envía ubicación de forma continua, incluso sin orden activa. `calculateDistance` devuelve metros, pero `checkArrivalStatus` compara con umbrales 0.2/0.3 y/o `RadioLlegada / 1000`; mezcla metros y kilómetros, por lo que el umbral efectivo no representa los 200/300 metros comentados. Contradice F-40 y el diario del técnico: ubicación contextual, con permiso visible y sin seguimiento permanente.

### H-28 — Fotos y firmas almacenadas en celdas
**Severidad alta.** `handleSaveVehicleReception` serializa fotos Base64, daños y calidad en RecepcionVehiculos y Ordenes_Trabajo. No guarda archivos reales en Drive GOS. Esto puede superar límites de celdas/cuotas y dificulta conservar evidencias. Sheets debe almacenar IDs/metadatos/URLs; los binarios deben ir a subcarpetas del Drive oficial GOS.

### H-29 — Backup parcial y sin control de acceso
**Severidad alta.** BackupManager incluye solo diez pestañas, captura errores por pestaña y aun así puede reportar éxito con backup parcial. `Database.getTableValues` crea hojas vacías al consultar nombres inexistentes. `generateBackup` está expuesto en doPost. El destino usa CONFIG.ROOT_FOLDER_ID y la carpeta Backups, lo cual es correcto en concepto si apunta a GOS oficial; no debe deshabilitarse por una prohibición general inexistente. Debe validar destino, integridad, cobertura, fallos parciales y retención.

### H-30 — Configuración y destino Drive modificables desde hoja
**Severidad alta.** `handleGetSystemConfig` devuelve todos los parámetros, incluido RootFolderId, al frontend. `handleGetOrCreateOrderFolder` prefiere `Sistema.RootFolderId` guardado en Configuracion antes de `CONFIG.ROOT_FOLDER_ID`. El destino oficial debe resolverse desde configuración estructural confiable y no poder desviarse a CATALOG por una celda operativa.

### H-31 — Portal y rutas QR
**Severidad alta.** El portal real vive en `Interfaces/HTML/portal.html`; `portal.html` raíz es un redirect wrapper útil. La URL QR usa `window.location.origin + /portal.html`, lo que pierde `/GPS_operaciones/` en GitHub Pages de proyecto. El QR se genera mediante un servicio externo con la URL/token, exponiendo el token al proveedor y dependiendo de red externa. `portal.html` raíz declara `noindex`, pero la página real `Interfaces/HTML/portal.html` no incluye `noindex/nofollow`, por lo que el destino final de los enlaces con token no tiene esa protección.

### H-32 — Estructura de pruebas y configuración de Apps Script
**Severidad alta.** No se encontró suite de tests, configuración de build, `package.json` ni manifiesto `appsscript.json` para GOS. `migracion.html` simula progreso visual y rollback; no ejecuta migraciones reales. Las afirmaciones de pruebas en documentos anteriores deben distinguir mock, estática y runtime.

### H-33 — Documentación contradictoria
**Severidad media — CORREGIDO EN DOCUMENTACIÓN ACTIVA, pendiente de barrido final.** En esta sesión se retiraron de README los IDs/URLs históricos y se corrigieron las políticas activas de `arquitectura_estructura_GOS.md`, `plan_de_trabajo_gos.md`, investigación F-33, auditoría de preparación y tareas. Las frases originales permanecen solo como historial cuando documentan solicitudes anteriores, acompañadas por addenda de precedencia: Drive oficial GOS permite respaldos/evidencias; CATALOG es read-only. Falta el barrido final de todos los documentos históricos.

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

## 7. Documentación y recursos — estado de reconciliación

- `README.MD`: ya se retiraron los IDs/URLs históricos de recursos y se actualizó el texto para describir GOS como servicio propio y CATALOG read-only.
- `arquitectura_estructura_GOS.md`, `plan_de_trabajo_gos.md`, investigación F-33, auditoría de preparación y `tareas_pendientes.txt`: se corrigieron las políticas activas que prohibían Drive GOS o condicionaban el desarrollo al conector Google. Drive oficial GOS permite respaldos/evidencias; CATALOG no es destino.
- `Instrucciones.md`: se aclaró que los IDs oficiales deben estar explícitos en código/configuración y que no se requiere acceso directo ChatGPT-Google para desarrollar o hacer mocks.
- `Instrucciones.txt` conserva solicitudes originales como historial; cuando una instrucción posterior las corrige, la aclaración vigente prevalece. No borrar el historial de solicitudes.
- Los documentos mantienen algunas frases antiguas en secciones históricas/checkpoints; no se consideran políticas activas cuando están supersedidas por addenda y por `Instrucciones.md`.
- No se encontró en el árbol actual una suite de pruebas GOS, `package.json`, manifiesto Apps Script GOS ni expediente Beta identificable por los nombres buscados. No se afirma que no existan en otro repositorio o despliegue.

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
- H-21 a H-81 están registrados en Auditoria.txt y este expediente; GOS-RV-001 a GOS-RV-063 están creadas en tareas_pendientes.txt. Las políticas documentales activas fueron reconciliadas; queda un barrido final y cerrar la matriz requisito→handler→consumidor→prueba.


## 10. Segunda pasada estática — comprobaciones de implementación y flujo

Esta pasada amplía la primera matriz. El código funcional del snapshot auditado no ha cambiado: la comparación de GitHub entre el snapshot `641414f4e981ce52e0e1f641052babcf97f1558d` y el HEAD actual muestra únicamente cambios documentales (`Auditoria.txt`, `ChangesLogs.txt`, `Instrucciones.md`, `README.MD`, arquitectura, auditorías, checkpoint, investigación F-33, plan y tareas). No se modificaron archivos de implementación.

### H-34 — Seguimiento de ubicación no contextual y geocerca con unidades incompatibles
**Severidad crítica.** En `main.js`, `init()` ejecuta `setupGeolocation()` antes de comprobar si existe sesión. `setupGeolocation()` inicia `watchPosition()` sin conservar su identificador ni una ruta para detenerlo al cerrar sesión o abandonar la tarea. Mientras existe usuario, cada actualización llama `updateTechnicianLocation`, incluso sin orden activa. `calculateDistance()` devuelve metros; `checkArrivalStatus()` compara ese resultado con `0.2` (comentado como 200 m) o con `RadioLlegada / 1000`, que representa kilómetros. La comparación mezcla unidades y el umbral predeterminado efectivo es 0.2 metros, no 200 metros. Corregir como ubicación contextual: permiso explícito, orden activa/estado permitido, ciclo de vida de watch y unidad única en metros.

### H-35 — Service Worker elimina cachés ajenas al proyecto
**Severidad alta.** En `service-worker.js`, el evento `activate` enumera todas las cachés del origen y elimina cualquier nombre distinto de `gos-pwa-cache-v3`. En un origen compartido (por ejemplo, GitHub Pages bajo el mismo dominio) esto puede borrar cachés de otras aplicaciones. Debe eliminar solo versiones antiguas cuyo prefijo/propietario sea GOS.

### H-36 — Manifiesto PWA referencia iconos no presentes
**Severidad media.** `manifest.json` declara iconos PNG de 192 y 512 px que no aparecen en el árbol del repositorio; los recursos visibles son SVG. La instalación PWA puede quedar sin los iconos requeridos o presentar fallbacks. Alinear manifest y archivos reales y validar instalación en Android/Chrome.

### H-37 — Responsive móvil no implementado en la hoja de estilos
**Severidad alta.** `Interfaces/vistas/style.css` solo contiene reglas `@media print`; no define breakpoints móviles/tablet. La navegación principal en `index.html` mantiene todos los enlaces en una fila flexible sin menú móvil. Las rejillas con ancho mínimo fijo provocan desplazamiento horizontal. El requisito responsive no se considera cumplido por usar `auto-fit` en algunos formularios.

### H-38 — Motores declarados pero sin lógica de negocio
**Severidad alta.** `agenda.js`, `autenticacion.js`, `busqueda.js`, `planificacion.js`, `reportes.js` y `sincronizacion.js` exportan objetos con solo propiedad `name`. `main.js` los importa, pero no constituyen motores funcionales. `ConsultasEngine` sí implementa búsqueda, pero su cálculo de capacidades se basa en reglas genéricas (por ejemplo, presume apertura/botón de pánico en todo vehículo no motocicleta y micrófono en vehículo no clasificado de alta gama), no en los campos reales de cada corte. Esto no satisface una consulta técnica fiable ni puede reemplazar la respuesta de CATALOG.

### H-39 — La rotación y el reajuste no constituyen asignación explicable
**Severidad alta.** `Motores de negocio/despachador.js` calcula `score` pero no lo compara con `minScore`; `bestTech` se sobrescribe con cada técnico elegible y, si todos están indisponibles, devuelve `technicians[0]`. En backend, `handleAutoAssignTechnical` mantiene otra lógica de rotación, mientras `handleReassignNextJob` elige el primer técnico que encuentra libre en la misma hora. `handleUpdateOrderTechnician()` cambia el técnico directamente sin comprobar sector, skills, disponibilidad ni registrar evento de reasignación. No hay un único motor de elegibilidad/score ni criterios consistentes de skills, carga, indisponibilidad, sector y traslado. No asignar automáticamente cuando el conjunto elegible esté vacío.

### H-40 — Bloqueos de cupo sin propiedad ni aislamiento suficiente
**Severidad alta.** `handleUnlockSlot` recibe fecha/hora y elimina cualquier fila cuyo ID coincida con el prefijo del bloqueo y estado `reservando`; no comprueba propietario. `handleLockSlot` consulta `Usuarios`, hoja que no forma parte del inicializador de 17 pestañas, y si no encuentra usuario/sector utiliza San Pedro Sula por defecto. La expiración de borradores se ejecuta al recibir determinadas acciones, no existe evidencia de un trigger programado autónomo. Deben validarse dueño/estado/sector y expiración sin afectar reservas confirmadas.

### H-41 — Transiciones de estado y bitácora no son una máquina de estados
**Severidad alta.** `handleUpdateOrderStatus` acepta el estado enviado sin validar transición permitida, rol operativo, secuencia o estado previo. El historial se escribe en `Historial_Estados` con fecha/hora y OrdenID, pero no cuenta con ID de evento ni garantía de inmutabilidad; el error al escribir historial se captura y la actualización principal puede responder éxito. Repetir el estado `Finalizada` vuelve a ejecutar compensación de almuerzo y `handleLogPerformance`, pudiendo duplicar métricas/eventos. Separar comando de cambio de estado, validación de transición, idempotencia y evento histórico; definir política de fallo si la bitácora obligatoria no puede guardarse.

### H-42 — La creación de OI/OT y la recepción pueden dejar estados inconsistentes
**Severidad alta.** `handleSaveVehicleReception` registra recepción y actualiza OI/OT mediante escrituras secuenciales. La actualización de OT está en un bloque `try/catch` que absorbe el fallo, por lo que la recepción puede responder éxito aunque OT no se haya actualizado. La UI de recepción también intenta guardar datos de OT por separado antes de llamar al handler. No hay operación transaccional multihoja ni mecanismo de compensación/reintento que garantice consistencia.

### H-43 — Configuración estructural puede desviarse desde datos operativos
**Severidad alta.** `handleGetSystemConfig` devuelve todos los parámetros, incluido `RootFolderId`, al frontend. `handleGetOrCreateOrderFolder` prefiere el valor `Sistema.RootFolderId` de la hoja sobre `CONFIG.ROOT_FOLDER_ID`. La raíz de Drive no debe poder cambiarse mediante una celda operativa editable; separar configuración estructural confiable de parámetros de agenda.

### H-44 — Rutas/recursos externos críticos sin estrategia de sustitución
**Severidad media-alta.** `index.html` carga Leaflet desde CDN; el flujo QR usa `api.qrserver.com`; la UI de consulta usa thumbnails de Drive y placeholders de `via.placeholder.com`. La generación QR envía la URL completa con token a un tercero. Deben evaluarse privacidad, disponibilidad, caché, licencia y fallback local; ningún proveedor externo debe ser indispensable para completar una orden o consultar un comprobante.

### H-45 — Persistencia local no es una cola offline
**Severidad alta.** `Utilidades/helpers.js` crea stores IndexedDB para `orders`, `clients`, `locations` y `config`, pero no hay store de mutaciones/outbox, clave idempotente, reintentos, backoff, orden de sincronización ni reconciliación de conflictos. `routeAction` realiza POST directo y propaga el error de red. El requisito offline permanece NO IMPLEMENTADO.

## 11. Ajuste de interpretación de los hallazgos de autenticación

La instrucción VEINTEAVO se respeta: no se debe introducir revalidación repetitiva de sesión ni autenticación servicio-a-servicio por cada llamada. Eso no convierte el estado local del navegador en una barrera técnica contra llamadas directas a un endpoint público. La auditoría separa:
- **Requisito funcional solicitado:** inicio de sesión básico, rol conservado en la sesión de frontend, sin validaciones redundantes por cada servicio.
- **Defectos actuales demostrables:** contraseña en texto plano en servicio heredado, registro de payload/contraseña en logs, SHA-256 sin salt y fallback que acepta texto plano, ausencia de bloqueo temporal, fuente AUTH/USERS externa a GOS.
- **Riesgo residual que debe documentarse:** una llamada directa al endpoint Apps Script no queda limitada por los controles visuales RBAC del navegador. La decisión de aceptar ese alcance debe permanecer explícita; no introducir complejidad de tokens contra la instrucción del usuario.

## 12. Revalidación adicional de contratos y consumidores

- `Utilidades/api-config.js` declara seis destinos: AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE. En `main.js`, AUTH se utiliza para login, CATALOG para obtener el conjunto completo de datos y GOS_CORE para las operaciones. WRITE, USERS y FEEDBACK no aparecen invocados desde `main.js` en el snapshot inspeccionado, pero sus URLs heredadas siguen publicadas en el archivo de configuración y en README.
- La UI de consulta descarga `getCatalogData` y conserva `cortes`, `logos` y otros datos completos en AppState. No se ha localizado consumo de nueve endpoints separados de consulta; la dependencia del contrato nuevo de CATALOG sigue abierta.
- La inicialización de GOS no es autónoma al entrar al sistema: `handleGetSystemConfig` solo llama `initializeSystem()` si `Configuracion` contiene únicamente el encabezado. Si esa hoja ya tiene parámetros, no verifica/crea las demás tablas.
- El backup enumera diez hojas. `Database.getTableValues()` llama `findOrCreateSheet()`, de modo que un nombre faltante puede crear una pestaña vacía durante el proceso de respaldo y luego parecer respaldada. Los errores individuales se capturan y el proceso puede guardar un JSON parcial como exitoso.
- El destino Drive de respaldo/evidencias de GOS está permitido por el usuario. La revisión debe comprobar la raíz configurada en código/Script Properties y nunca usar CATALOG; no se necesita conexión directa de ChatGPT a Google para desarrollar la lógica o pruebas mock.

## 13. Estado tras la segunda pasada

- La segunda pasada estática amplía la cobertura, pero Gate 0 sigue abierto hasta completar trazabilidad de cada requisito histórico y convertir todos los defectos en tareas priorizadas.
- No se modificó código funcional ni se ejecutaron pruebas runtime en Google.
- La falta de conexión directa a Drive/Sheets no se considera bloqueo para desarrollar código Apps Script o pruebas mock.
- HEAD de `v1_work` al momento de esta pasada: `84fec5468bf2798a8f83367c35a315ac5a3752bb`; `main` permanece en `be1d051e85f2eb296171e88a5b08a6b9144b5dec`, comparación 116 adelante / 0 detrás.
- Próxima actividad: registrar H-34 a H-45 en Auditoria.txt, convertir H-21 a H-45 en tareas atómicas con criterios de aceptación y seguir cubriendo los flujos secundarios del historial PRIMERO–VEINTICINCOAVO.


### Corrección de trazabilidad — CATORCEAVO
El requisito CATORCEAVO sí aparece en `Instrucciones.txt` dentro del bloque `TAREAS PENDIENTES DE REVISIÓN POR EL MP` (formulario OI/OT). La inspección de `main.js` confirma un formulario común con borradores y parte de las validaciones dinámicas. Se revalida como PARCIAL/DEFECTUOSO por expiración no autónoma demostrada, VIN sin validación de 17 caracteres, regla de inventario inferida desde el campo empresa y fallback de usuario de demostración. La ausencia de encabezado numerado independiente no elimina el requisito.


### H-46 — El rol Técnico exterior no aplica restricciones de sector en Agenda y Órdenes
**Severidad alta.** `RBAC.isTech()` reconoce `tecnico_exterior`, pero `renderAgendaModule()` y `renderOrdersModule()` usan listas independientes que solo reconocen `tecnico`, `técnico` e `instalador`. Un usuario con rol `tecnico_exterior` no recibe el filtro de sector en Órdenes y puede ver las pestañas/cambios de sector en Agenda. Centralizar la clasificación de roles y usarla en todos los módulos; no mantener listas divergentes.



### H-47 — Actualización de OT sin lista blanca y numeración/VIN incompletos
**Severidad alta.** `handleSaveOTDetails()` itera todas las propiedades recibidas y escribe cualquier clave que coincida con un encabezado de `Ordenes_Trabajo`; no existe una lista blanca de campos editables por etapa. `handleCreateOT()` compara el VIN ingresado con el de la OI, pero no valida longitud de 17 caracteres ni unicidad del VIN en el registro completo. El ID manual de OT no se valida por formato ni unicidad global. La numeración automática incrementa el contador configurado sin comprobar colisión. Definir campos editables por etapa, validar VIN y garantizar unicidad de OI/OT antes de escribir.



### H-48 — Identidad de demostración y sector por defecto pueden contaminar órdenes
**Severidad media-alta.** `main.js` usa `'Carlos Ruiz'` como fallback para el usuario que bloquea un cupo, el vendedor de la orden y la representación de órdenes sin vendedor. El backend y varias vistas usan `San Pedro Sula` como fallback silencioso cuando falta sector. Esto permite registrar atribuciones ficticias o colocar órdenes en un sector incorrecto en vez de informar que falta la asociación. Eliminar nombres de demostración; exigir identidad/sector válido en operaciones que los necesitan y dejar defaults solo donde exista una regla funcional aprobada.



### H-49 — Navegación administrativa sin comprobación de rol en el punto de entrada
**Severidad alta.** `showMainView()` oculta el enlace `nav-admin` según el rol, pero `loadSection()` no valida si el usuario puede abrir `admin`; además, `window.loadSection` se expone globalmente y `renderAdminModule()` solo comprueba que exista un usuario, no su rol. Cualquier usuario con sesión puede invocar la sección administrativa desde la consola/interfaz manipulada y ver sus pestañas. Aunque el requisito mantiene la autorización en frontend y descarta revalidaciones por servicio, la propia UI debe centralizar y aplicar permisos al entrar a cada sección y acción.



### H-50 — Control fotográfico muestra encuadre aprobado sin medirlo y confunde contraste con nitidez
**Severidad media-alta.** La recepción incluye 11 categorías y comprueba brillo medio y desviación absoluta media de intensidad. El valor de contraste se presenta como "Nitidez", aunque no mide enfoque/resolución; el indicador "Encuadre" aparece como `OK` fijo y no se calcula. La imagen se reduce a un máximo de 400 px y se convierte a JPEG Base64 para guardarse en Sheets. No se demuestra detección de encuadre, enfoque, reflejos, VIN legible ni calidad mínima específica por categoría. Debe tratarse como prevalidación asistida, no como control de calidad real, hasta definir y probar métricas adecuadas.



### H-51 — Capacidad de agenda devuelve cuatro técnicos aunque no haya ninguno
**Severidad alta.** `handleGetDivisionTechniciansCount()` devuelve `count: 4` cuando la hoja `Tecnicos` está vacía y también usa `totalTechs.length || 4` si no encuentra técnicos para el sector. Cuenta filas por sector sin una condición verificable de técnico activo. El frontend, además, inicializa `maxTechCount = 4`; y tras descontar indisponibles el backend devuelve `activeTechs.length || 1`, por lo que incluso si todos están ausentes devuelve un cupo. En un Spreadsheet vacío la agenda puede permitir reservas aunque no exista personal registrado, y puede contar técnicos inactivos. La capacidad debe derivarse del roster activo y disponibilidad real; cero técnicos debe producir cero cupos o error explícito, nunca un valor ficticio.



### H-52 — Marcas de tiempo OI/OT incompletas y métricas de rendimiento con duración ficticia
**Severidad alta.** El esquema de `Ordenes_Trabajo` declara marcas de recepción, inicio, pruebas, fin, abandono y entrega. En `main.js` solo se escribe `FechaHora_Recepcion`; no se localizaron escrituras de `FechaHora_Inicio`, `FechaHora_Pruebas`, `FechaHora_Fin`, `FechaHora_Abandono` ni `FechaHora_Entrega`. `handleLogPerformance()` lee `FechaHora_Inicio`, pero si está vacío asigna una duración predeterminada de 90 minutos y la utiliza para determinar retraso. Por tanto, el rendimiento y promedios pueden ser ficticios. Además, hay mezcla de `toISOString()` (UTC) con `toTimeString()`/fechas locales en historial, parsing y reportes, sin contrato único de zona horaria.

### H-53 — Reorganización por almuerzo puede reasignar o mover órdenes sin validar conflictos reales
**Severidad alta.** `handleLunchAndRescheduling()` selecciona el primer técnico alternativo de la división, verifica conflicto por coincidencia exacta de fecha/hora, no por solapamiento de duración/traslado y consulta columnas de `Tecnicos` mediante índices físicos `[1]` y `[5]`. Si no encuentra alterno, modifica la hora de la orden sin recalcular todas las siguientes ni comprobar el nuevo encadenamiento completo. La función duplicada `recalculateAgendaWithLunchAndDelays()` tampoco resuelve el problema: ignora el parámetro `delayMinutes`, inserta almuerzo solo cuando la hora es posterior a las 12:00 y no considera traslado. La reasignación y el cambio horario se registran como eventos con estado anterior y nuevo idénticos, sin ID propio. Se requiere motor de planificación con intervalos, duración, traslados, descansos y disponibilidad.



### H-54 — Centro de notificaciones no consume ni gestiona la tabla Notificaciones
**Severidad alta.** El backend `handleSendNotification()` solo agrega filas a `Notificaciones`; no existe handler `getNotifications`, actualización de estado, destinatario, lectura, caducidad o deduplicación. `updateNotifications()` en frontend consulta `getOrders` cada 30 segundos y reconstruye una lista temporal a partir de tres condiciones (retraso, espera >40 min y citas próximas). El botón de limpiar borra únicamente el array local. Los avisos que el backend registra no llegan al usuario y desaparecen al recargar. Implementar un contrato persistente de notificaciones con destinatario, prioridad, estado leído, caducidad y deduplicación.



### H-55 — Parser de Google Maps no resuelve enlaces cortos y ubicaciones guardadas no se actualizan
**Severidad media-alta.** El frontend acepta cadenas que contienen `goo.gl/maps` y `maps.app.goo.gl`, pero `parseGoogleMapsLink()` solo extrae coordenadas presentes en el texto mediante expresiones `@lat,lng`, `query=` o `q=`; un enlace corto normalmente requiere resolver redirección y termina sin coordenadas. En backend, guardar un nombre ya existente solo incrementa `Usos` y `Historial`; no actualiza dirección, coordenadas ni división, por lo que una ubicación corregida permanece obsoleta. La regla de proximidad actual solo detecta distancias entre 50 y 100 m, no coincidencias menores. Definir tolerancia geográfica y resolver enlaces cortos con un flujo compatible y seguro.

### H-56 — Indisponibilidad acepta rangos de fechas inconsistentes y duplicados
**Severidad media-alta.** El formulario exige fechas y técnico, pero no impide que `Fecha Fin` sea anterior a `Fecha Inicio`. `handleSaveUnavailability()` solo comprueba que los tres valores existan; no valida orden de fechas, retorno horario válido, técnico existente en la división ni solapamientos/duplicados. Los registros se insertan como Activo sin una operación de edición/cancelación demostrada. Un rango inválido puede no bloquear al técnico o generar bloqueos incoherentes.

### H-57 — Clasificación de viajes se basa en listas de ciudades y no usa la división recibida
**Severidad media.** `classifyTravel(direccion, division)` no utiliza el parámetro `division`; clasifica por coincidencia de subcadenas con listas estáticas de ciudades. No calcula distancia, tiempo de ruta ni contexto de sector. La misma ciudad/dirección puede clasificarse igual desde cualquier división, y un texto que contenga una ciudad como parte de otro nombre puede dar un falso positivo. Definir reglas por origen/destino y validar con rutas reales del país.



### H-58 — El esquema actual incumple la regla de ID estable en varias tablas
**Severidad alta.** La inicialización de 17 pestañas declara encabezados sin columna ID para `Auditoria`, `Logs`, `Usuarios_Sectores` y `Firmas_Tecnicos`. Otros handlers crean tablas también sin ID: `Configuracion`, `Historial_Estados`, `Estadisticas`, `Notificaciones`, `Clientes` y `Reporte_Horas_Extras`. `Log_Rendimiento` usa el ID de la orden como ID de cada registro de rendimiento, por lo que no puede distinguir múltiples eventos de una misma orden. La regla nueva exige un identificador estable y único por fila en todas las hojas, más relaciones explícitas; F-33 debe migrar estas tablas sin perder referencias ni romper consumidores.



### H-59 — Firma guardada del técnico se descarga antes de confirmar contraseña
**Severidad alta.** En el formulario de recepción, una llamada inmediata a `getTechnicianSignature` obtiene la firma guardada para el nombre de usuario antes de que el técnico pulse "Usar Mi Firma Guardada" e introduzca su contraseña. La contraseña se verifica después, únicamente antes de copiar el Base64 al campo oculto; por tanto, la confirmación no protege la lectura del dato, solo su aplicación visual. Los handlers de guardar/leer/eliminar firma tampoco comprueban que el técnico solicitado sea el usuario actual. Reordenar el flujo para solicitar y verificar contraseña antes de descargar la firma, limitar la UI al usuario actual y documentar el riesgo residual de endpoints públicos sin introducir una autenticación compleja por servicio.



## 14. Tercera pasada — recepción, agenda, coordinación y trazabilidad de datos

Se inspeccionaron con mayor detalle `initializeSystem()`, `handleGetDivisionTechniciansCount()`, `handleSaveUnavailability()`, `handleGetOvertimeReport()`, `handleLunchAndRescheduling()`, `handleLogPerformance()`, el centro de notificaciones, el flujo de firmas guardadas y los módulos de ubicación.

Hallazgos añadidos H-49 a H-59:
- H-49: entrada a Administración no comprueba rol en `loadSection`/render.
- H-50: el control fotográfico marca encuadre OK fijo y usa contraste como aproximación de nitidez.
- H-51: capacidad por defecto cuatro y mínimo uno aunque todos los técnicos estén indisponibles.
- H-52: faltan timestamps de etapas OT; las métricas sustituyen inicio ausente por 90 minutos y mezclan UTC/local.
- H-53: compensación de almuerzo reasigna/mueve órdenes sin comprobar solapamiento real ni replanificar el día.
- H-54: centro de notificaciones no lee/gestiona tabla persistente.
- H-55: enlaces cortos de Maps no se resuelven y la ubicación existente no actualiza coordenadas.
- H-56: indisponibilidad no valida rango de fechas ni solapamientos.
- H-57: clasificación de viaje ignora la división y depende de una lista estática de ciudades.
- H-58: múltiples tablas no tienen ID único por fila; Log_Rendimiento reutiliza el ID de la orden.
- H-59: firma guardada se descarga antes de solicitar/verificar contraseña.

Se crearon tareas GOS-RV-028 a GOS-RV-038 y se sincronizaron `Auditoria.txt`, `tareas_pendientes.txt`, `plan_de_trabajo_gos.md` y `ChangesLogs.txt`.

## 15. Reconciliación de políticas y documentación obsoleta

Se reemplazaron los enunciados activos que todavía decían que Drive GOS estaba prohibido o que la falta del conector Google bloqueaba el desarrollo:
- `plan_de_trabajo_gos.md`: retirados bloqueos de conector y prohibición de Drive GOS.
- `arquitectura_estructura_GOS.md`: política actual permite archivos/evidencias/respaldo en carpeta oficial GOS.
- `investigacion_F33_esquema_declarativo_2026-11-30.md`: BackupManager debe corregirse, no eliminarse por política general.
- `auditoria_preparacion_implementacion_F33_2026-11-30.md`: limitación de runtime separada de desarrollo/mock; backup parcial como defecto real.
- `tareas_pendientes.txt`: retirados pendientes de acceso Google y deshabilitación de BackupManager.
- `README.MD`: retirados IDs y URLs de recursos históricos; configuración permanece en código.

## 16. Estado actualizado de Gate 0

- Hallazgos de revalidación registrados: H-01 a H-88 en el expediente acumulado y auditorías vinculadas.
- Tareas correctivas atómicas: GOS-RV-001 a GOS-RV-066; todas siguen PENDIENTE/DECISIÓN, no se ha implementado ninguna de ellas en esta sesión.
- Gate 0: EN CURSO, no cerrado.
- F-33: no implementado; es el primer gate técnico.
- Cambios de código funcional: ninguno.
- Pruebas unitarias/mock/runtime: no ejecutadas; el repositorio no contiene un harness GOS identificado.
- La falta de conexión ChatGPT-Google no bloquea implementación Apps Script ni pruebas mock.
- No se modificó `main`; la rama `v1_work` conserva 0 commits detrás de `main`.


### H-60 — La navegación general no aplica permisos por rol
**Severidad crítica.** `index.html` muestra Agenda, Planificación, Reportes, Órdenes, Consulta Técnica, Clientes y Técnicos a todos los usuarios autenticados. `showMainView()` solo oculta Administración para ciertos roles y `loadSection()` no verifica permisos de la sección solicitada. Esto contradice la solicitud de que cada rol visualice únicamente módulos y acciones autorizados; un técnico puede abrir directorio de clientes, reportes y otras áreas que no son parte de su alcance operativo. Centralizar la matriz RBAC de frontend, filtrar navegación y validar permisos en `loadSection` y en cada acción de UI. Mantener la decisión de no introducir revalidación repetitiva en cada servicio.



### H-61 — Existe tensión entre el requisito RBAC anti-acceso-directo y VEINTEAVO
**Severidad alta / decisión de arquitectura.** El requisito de roles de `Instrucciones.txt` solicita impedir accesos directos mediante rutas/solicitudes/modificaciones externas. VEINTEAVO posterior prohíbe revalidar sesión o rol en cada servicio y establece que los privilegios se apliquen desde la sesión frontend y controles de interfaz, sin autenticación servicio-a-servicio. La UI puede ocultar módulos y bloquear `loadSection`, pero eso no impide que alguien invoque directamente el endpoint Apps Script. No se debe afirmar que RBAC frontend impide solicitudes directas. Para implementar sin contradecir VEINTEAVO, aplicar controles completos en la UI y documentar el riesgo residual; cualquier autorización central única en `doPost` (sin llamadas de revalidación a otros servicios) requiere confirmar que el usuario la acepta antes de incorporarla.



### Corrección de estado tras cuarta pasada — H-60 y H-61
H-60 confirma que todos los enlaces de módulos salvo Administración están visibles para todos los roles; la navegación no se filtra por privilegios. H-61 documenta la tensión entre el requisito histórico de bloquear solicitudes directas y VEINTEAVO, que prohíbe revalidaciones por servicio. Se añadieron GOS-RV-039 y GOS-RV-040. RBAC no debe cerrarse hasta aplicar la matriz visual/lógica de UI y registrar la decisión de arquitectura sobre el riesgo de llamadas directas.


### H-62 — Agenda y Órdenes muestran trabajos de otros técnicos de la misma división
**Severidad alta.** El requisito de acceso de Técnico limita la vista a dashboard de su división, sus trabajos asignados y su agenda operativa. `renderDashboardModule()` sí filtra las órdenes por nombre del técnico, pero `renderAgendaModule()` filtra únicamente por división y `renderOrdersModule()` también filtra solo por sector. Por tanto, el técnico ve en Agenda y Órdenes citas y datos de clientes/vehículos asignados a compañeros de su misma división. Aplicar el mismo filtro por técnico asignado en todas las vistas operativas de técnico, conservando acceso ampliado solo para roles autorizados.



### Corrección de cobertura del rol Técnico — H-62
Se comparó la matriz de roles original con Agenda, Órdenes y Dashboard: solo el Dashboard filtra por técnico asignado; Agenda y Órdenes filtran por sector. Se creó GOS-RV-041 para limitar vistas de técnico a sus asignaciones y su agenda, sin quitar las vistas ampliadas autorizadas a jefatura.


### H-63 — Asesor de ventas puede consultar Agenda y Órdenes de otras divisiones
**Severidad alta.** `renderAgendaModule()` solo limita pestañas para roles que reconoce como técnicos; cualquier usuario no técnico, incluido Asesor, recibe botones para todas las divisiones. `renderOrdersModule()` filtra por sector únicamente a técnicos y deja a asesores la lista global. El requisito limita al Asesor a crear/gestionar sus órdenes y cupos de su propia división, salvo autorización de jefatura. Centralizar matriz de alcance por rol: Jefe/Desarrollador con vista ampliada autorizada; Asesor restringido a su división y a sus propios cupos; Técnico a sus asignaciones.



### Cobertura de Asesor — H-63
La lectura del requisito de rol confirma que Asesor solo puede gestionar cupos/órdenes de su propia división y sus propios registros. Agenda y Órdenes muestran datos de otras divisiones a asesores. Se añadió GOS-RV-042.


### H-64 — Jefe de División y Desarrollador no pueden seleccionar otra división al crear cupos; la edición cruzada del Jefe es demasiado restrictiva
**Severidad media-alta.** El requisito permite al Jefe crear cupos en cualquier división y el Desarrollador tiene privilegios globales, pero el campo `order-sector` está oculto y `renderOrderForm()` lo fija siempre a `AppState.user.Sector`; no existe selector de división para estos roles en el formulario. Además, `RBAC.canEditCupo()` rechaza cualquier orden cuyo sector no sea el del Jefe, sin distinguir si el cupo fue creado por un asesor de otra división (caso que sí debe protegerse) o por otro actor/caso autorizado. Implementar alcance diferenciado por rol, división y creador del cupo.



### Cobertura de Jefe de División — H-64
Se contrastó la regla de privilegios con el formulario de órdenes y RBAC. El formulario fija la división al sector del usuario y la autorización de edición no distingue la autoría del cupo. Se añadió GOS-RV-043.


### H-65 — Alias de roles no normalizados: Jefe de División puede perder privilegios y Supervisor hereda permisos de Asesor
**Severidad alta.** Las comparaciones de rol se hacen con `toLowerCase()` pero sin normalizar acentos ni alias. `RBAC.isJefe()` reconoce `jefe de division` sin tilde, pero no `jefe de división`; `showMainView()` y `renderAgendaModule()` usan listas distintas que ni siquiera incluyen el alias completo. A la vez, `RBAC.isAsesor()` incluye `supervisor`, rol que no está definido en la matriz original, y le concede permisos de Asesor. Centralizar catálogo de roles, normalización de acentos/espacios/guiones y matriz explícita; los roles no definidos no deben heredar privilegios por aproximación.



### Normalización de roles — H-65
La comparación de privilegios utiliza cadenas distintas sin normalizar tildes/alias; se registró GOS-RV-044 para catálogo y matriz central.


### H-66 — GOS_CORE crea, modifica y elimina usuarios en la hoja externa de GPSpedia
**Severidad crítica.** `handleCreateUser()`, `handleUpdateUser()`, `handleDeleteUser()`, `getUserRole()`, `handleGetUsers()`, `handleVerifyPassword()` y `handleChangePassword()` utilizan `getGpsPediaUsersSheet()`, que resuelve la hoja de usuarios desde la Spreadsheet de GPSpedia. Por tanto, GOS no mantiene usuarios propios: operaciones del panel de Administración escriben/actualizan/eliminan registros de usuarios en GPSpedia, contradiciendo el límite de consulta read-only y el requisito de infraestructura propia. El login del frontend también llama al servicio heredado AUTH. Crear hoja `Usuarios` propia en GOS mediante F-33, migración no destructiva y pruebas de acceso; cambiar el login a autenticación básica GOS propia antes de permitir cambios de usuarios. Nunca escribir en GPSpedia/CATALOG.



### Propiedad de usuarios y aislamiento GPSpedia — H-66
La inspección de handlers de administración y autenticación confirma que GOS_CORE utiliza la hoja Users de GPSpedia para CRUD y validación de usuarios, mientras que el login UI usa AUTH heredado. Se añadió GOS-RV-045: migrar usuarios a la hoja GOS propia y eliminar escrituras/lecturas de autenticación externas; CATALOG queda exclusivamente read-only para consulta técnica.


### H-67 — Portal obtiene la firma desde la OI aunque el flujo la guarda en la OT
**Severidad media-alta.** `handleGetClientPortalData()` toma `Firma Digital` de la fila de `Ordenes`, pero el formulario de recepción guarda la firma del cliente/técnico mediante `saveOTDetails` en `Ordenes_Trabajo`. No se encontró sincronización de la firma de recepción hacia la columna `Firma Digital` de la OI. El portal puede devolver firma vacía aunque exista en la OT. Definir fuente canónica de cada firma y leerla desde la relación OI↔OT correcta.

### H-68 — Historial por VIN no consulta datos de la Orden de Trabajo ni el equipo instalado
**Severidad alta.** `handleGetVehicleHistory()` busca coincidencias de VIN en `Ordenes` y relaciona únicamente fotos de `RecepcionVehiculos`. Devuelve datos básicos de OI y tres imágenes; no consulta `Ordenes_Trabajo` para funcionalidades, modelo/serie de dispositivo, IMEI/SIM, firmas, checklist ni cambios de equipo. El historial de vehículo/equipo solicitado queda incompleto y no permite trazabilidad de dispositivos.



### Portal y trazabilidad de vehículo — H-67/H-68
Se verificó que la firma se guarda en OT pero el portal la busca en OI, y que el historial por VIN no consulta datos de Ordenes_Trabajo ni dispositivos instalados. Se añadieron GOS-RV-046 y GOS-RV-047.


### H-69 — Reporte mensual de horas extra no se genera automáticamente ni se actualiza
**Severidad alta.** El requisito indica generación automática el primer día de cada mes. No se encontró trigger de tiempo en el proyecto; `handleGetOvertimeReport()` calcula el reporte solo cuando un usuario lo solicita. Al persistirlo, comprueba si ya existe cualquier fila para el mes y, si existe, no actualiza los valores aunque se corrijan eventos de origen. La consulta puede devolver datos recalculados mientras la hoja conserva datos antiguos. Implementar generación programada o mecanismo equivalente de cierre mensual, idempotente y versionado; definir cuándo el periodo queda cerrado y cómo se corrigen registros.



### Horas extra — H-69
La lectura de VEINTEAVO exige generación mensual automática. El backend solo genera al solicitarlo y no refresca la hoja si ya existe el mes. Se añadió GOS-RV-048.


### H-70 — Métricas administrativas no están filtradas por mes ni por tipo de trabajo
**Severidad alta.** Las tarjetas de métricas cuentan todos los registros históricos sin selector de periodo. El gráfico mensual acumula por número de mes sin comprobar el año, aunque el título indica el año actual. La pestaña Desempeño agrupa asesores y técnicos con todas las órdenes históricas; no calcula comparaciones mensuales ni permite filtrar por tipo de trabajo como exige el requisito. Los gráficos circulares son distribuciones acumuladas, no cortes del mes seleccionado. Las tarjetas tampoco son configurables desde la hoja de configuración. Implementar filtros de periodo/año/tipo, métricas consistentes y configuración centralizada.



### Métricas administrativas — H-70
La revisión de Administración confirma que tarjetas y gráficos no cumplen el filtrado mensual/anual/tipo de trabajo; se añadió GOS-RV-049.


### H-71 — Parámetros operativos siguen dispersos en constantes de UI y backend
**Severidad alta.** Reglas que el requisito VEINTITRESAVO exige centralizar siguen codificadas directamente: duraciones por tipo de trabajo en `calculateEstimatedDuration()`, horarios y bloques extraordinarios en `isExtraordinarySlot()`, ciudades/rutas en `classifyTravel()`, radio de geocerca y umbrales de alertas, capacidad predeterminada, sectores en HTML/JS y reglas de notificación (40/35 minutos). `Configuracion` contiene solo parte de los valores y no constituye una fuente única validada. Centralizar parámetros operativos con tipo, unidad, rango, default, ámbito de división, versión y auditoría de cambios; no centralizar secretos ni IDs estructurales en una hoja editable.



### Configuración centralizada — H-71
Se verificaron constantes operativas dispersas en horarios, duraciones, geocerca, rutas, alertas y capacidad; se añadió GOS-RV-050.


### H-72 — Lock global de 10 segundos serializa también las consultas de lectura
**Severidad media-alta.** `doPost()` obtiene `LockService.getScriptLock()` y espera hasta 10 segundos para todas las acciones salvo `getTechnicalConsultation`. La misma cola bloquea lecturas de clientes, técnicos, ubicaciones, firmas, métricas y configuración, aunque no todas mutan datos. Con varios usuarios móviles, una operación lenta de escritura puede bloquear consultas y causar timeout/latencia. Separar lecturas puras de comandos mutables; mantener lock únicamente alrededor de secciones críticas de escritura/inicialización, sin anidar locks y con timeout/reintento documentado.



### Concurrencia — H-72
Se confirmó que doPost mantiene ScriptLock de 10 segundos en casi todas las acciones, incluidas lecturas; se añadió GOS-RV-051.


### H-73 — Cambio de contraseña permite omitir la contraseña actual
**Severidad crítica.** `handleChangePassword()` exige username y nueva contraseña, pero solo verifica `currentPassword` si el campo viene presente. Si se omite, el handler actualiza la contraseña de cualquier usuario conocido por nombre. El formulario de UI envía contraseña actual, pero la función Apps Script puede invocarse directamente y el backend no exige el campo. Hacer obligatoria la contraseña actual para el cambio propio; separar el restablecimiento administrativo como acción explícita con privilegio y auditoría, sin convertirlo en revalidación repetitiva de sesión.



### Autenticación básica — H-73
El handler de cambio de contraseña permite omitir currentPassword; se añadió GOS-RV-052 para exigirla en cambio propio y separar restablecimiento administrativo.


### H-74 — La pestaña Configuración informa éxito sin persistir cambios
**Severidad crítica.** El submit de `admin-config-form` modifica únicamente `AppState.config` en memoria y muestra "Configuraciones ... guardadas correctamente"; no llama a ningún handler Apps Script ni escribe en `Configuracion`. Al recargar se pierden los cambios. El formulario también permite editar `RootFolderId` en el estado local del desarrollador, aunque ese dato es estructural y no debe ser editable como parámetro operativo. Crear contrato de lectura/escritura persistente para parámetros operativos por división; separar IDs estructurales del panel y no mostrar éxito hasta confirmar persistencia.



### Configuración persistente — H-74
Se confirmó que el formulario de configuración solo cambia AppState y no persiste; se añadió GOS-RV-053.


### H-75 — Script Properties pueden sustituir los IDs oficiales declarados en código
**Severidad media-alta.** Los getters de `CONFIG.SPREADSHEET_ID` y `CONFIG.ROOT_FOLDER_ID` priorizan valores de `PropertiesService.getScriptProperties()` sobre los IDs oficiales de fallback. El código puede contener los IDs correctos y aun así utilizar otro valor configurado externamente, cuya presencia no es necesaria para desarrollar ni debe bloquear esta etapa. Establecer una fuente de verdad explícita: los IDs oficiales aprobados en la configuración de código, sin overrides silenciosos; si se conserva configuración externa opcional, debe ser declarada, validada y no permitir destinos fuera de GOS. No se requiere acceso de ChatGPT a Google para realizar esta corrección.



### IDs de recursos en configuración — H-75
Se confirmó que CONFIG prioriza Script Properties sobre los IDs oficiales de fallback; se añadió GOS-RV-054 para usar una fuente explícita en código y no depender de acceso directo a Google.


### H-76 — Alta de clientes no valida datos mínimos ni duplicados
**Severidad media-alta.** `handleCreateClient()` inserta una fila con todos los campos vacíos si el payload no contiene datos; no valida nombre, teléfono, RTN/correo ni detecta duplicados por identificadores de negocio. La tabla tampoco tiene ID propio (cubierto por H-58). El formulario puede imponer campos requeridos, pero el handler no protege la integridad ante peticiones incompletas ni reintentos duplicados. Definir campos mínimos y claves de coincidencia (RTN/teléfono/correo según tipo de cliente), normalizar valores y hacer la creación idempotente.



### Integridad de clientes — H-76
Se verificó que el handler de alta de clientes no exige datos mínimos ni detecta duplicados; se añadió GOS-RV-055.


### H-78 — No existe trazabilidad de ciclo de vida de dispositivos/materiales por OT
**Severidad alta.** `Ordenes_Trabajo` contiene campos puntuales para dispositivo, IMEI/SIM y datos de instalación, pero no hay un registro de movimientos por OT ni estados solicitado/reservado/entregado/instalado/defectuoso/sustituido/devuelto/faltante. No se impide que un mismo serial/IMEI figure instalado en dos vehículos y no existe evento de retiro/reemplazo/devolución. Esto no exige crear un inventario global duplicado: primero se requiere trazabilidad de cada equipo/material asociado a OT; el stock formal queda pendiente de fuente oficial y custodio definidos.



### Materiales y dispositivos — H-78
Se revisó el alcance F-42: la OT contiene datos puntuales de dispositivo, pero no un historial de movimientos/estados ni prevención de doble instalación. Se añadió GOS-RV-056, sin crear inventario global duplicado.


### H-79 — F-43 Cámara, lector QR y OCR asistido no están implementados
**Severidad alta.** En `main.js` no se encontró `getUserMedia`, `BarcodeDetector`, ZXing, Tesseract ni ciclo de vida de `MediaStreamTrack`. La recepción utiliza un selector de archivos/fotos y compresión canvas; no hay captura de cámara bajo acción explícita, lector QR con fallback manual ni OCR editable/cancelable. F-43 permanece NO IMPLEMENTADO; no presentar el selector de archivos como lector/cámara/OCR.



### Cámara, QR y OCR — H-79
La inspección de main.js confirma que solo hay selector de archivos y compresión canvas; no hay APIs de cámara, lector QR ni OCR. Se añadió GOS-RV-057.


### H-80 — El portal expone Observaciones internas de la OI como si estuvieran autorizadas
**Severidad alta.** `handleGetClientPortalData()` entrega el campo `Observaciones` de `Ordenes` como `serv.observaciones`; `portal.html` lo presenta automáticamente con la etiqueta "Observaciones Autorizadas". No existe un campo separado de observación aprobada para el cliente ni un consentimiento/whitelist por dato. Las notas internas pueden incluir información operativa que no debe exponerse al cliente. El portal debe devolver una lista blanca explícita de campos públicos y una observación pública independiente, vacía por defecto.



### Privacidad del portal — H-80
La revisión de portal.html confirma que Observaciones internas de OI se muestran al cliente como "Observaciones Autorizadas" sin campo público separado. Se añadió GOS-RV-058.


### H-81 — El token del portal no tiene revocación ni regeneración
**Severidad alta.** `handleCreateOrder()` genera un UUID como token al crear la OI y `handleGetClientPortalData()` valida que coincida, pero no se encontró acción para revocar, regenerar o expirar un token ya emitido. Si el enlace/QR se comparte por error, permanece válido mientras exista la orden y el token no cambie manualmente. Implementar revocación/regeneración con auditoría y expiración según política; mantener el portal read-only.



### Ciclo de vida de token del portal — H-81
Se verificó que el token UUID se genera al crear OI, pero no hay revocación/regeneración/expiración. Se añadió GOS-RV-059.


## 18. Matriz de trazabilidad histórica

Se creó `matriz_trazabilidad_revalidacion_GOS_2026-11-30.md`, que enlaza:
- PRIMERO–VEINTICINCOAVO.
- Tareas históricas A-01–A-30.
- Funciones F-31–F-44.
- Archivos/handlers inspeccionados, estado revalidado, hallazgos y tareas correctivas.

La matriz es una primera versión de trazabilidad, no el cierre de Gate 0. Los subrequisitos que no tienen evidencia de ejecución quedan pendientes; no se han convertido en "completados" por existir código o documentación.


### H-82 — No existe checklist técnico de instalación versionado por OT
**Severidad alta.** En `gos-core.js` no se encontró modelo/handler de checklist; en `main.js` solo hay checklist de fotografías y de calidad de imagen, no una lista de pasos técnicos de instalación/pruebas. No existe versión de plantilla, snapshot de la versión aplicada a la OT, evidencia por ítem ni bloqueo de cierre por pasos obligatorios. F-37 permanece NO IMPLEMENTADO.



### Checklists versionados — H-82
Se inspeccionaron los módulos de UI y backend; solo existe checklist de fotografías/calidad, no checklist técnico por OT. Se añadió GOS-RV-060.


### H-83 — F-34 no tiene una consola única de despacho con estados, filtros y acciones contextuales
**Severidad media-alta.** `renderDashboardModule()` presenta tarjetas/resúmenes y una lista de órdenes; `renderAgendaModule()` muestra la agenda por sector. No existe una vista unificada que agrupe OI/OT por estados operativos (pendiente, asignada, en camino, llegada, recibido, finalizada, cancelada) con filtros simultáneos por fecha, estado, tipo, técnico y prioridad, búsqueda autorizada y acciones contextuales en una misma pantalla. La actualización de 30 segundos refresca dashboard/agenda, pero no equivale a actualización incremental de una consola de despacho.



### Consola de despacho F-34 — H-83
Se contrastó el resultado esperado de F-34 con Dashboard y Agenda: no existe una vista unificada por estados/filtros/acciones. Se añadió GOS-RV-061.


### H-84 — Benchmark FSM tiene comparación funcional, pero falta muestra de reseñas y verificación comercial actual
**Severidad media.** `investigacion_referencias_FSM_2026-11-30.md` compara Salesforce Field Service, Dynamics 365, ServiceTitan, Jobber, Odoo y ERPNext, y aporta issues públicos de ERPNext/Tesseract/ZXing. Sin embargo, el propio documento reconoce que no reunió una muestra comparable de reseñas recientes de G2/Capterra/App Stores ni verificó precios/planes/ediciones vigentes. F-31 se mantiene PARCIAL: no inventar puntuaciones ni conclusiones de prevalencia; completar con fecha, versión/plan, muestra, tema y fuente verificable.



### Investigación comparativa FSM — H-84
El informe compara funciones y repositorios, pero no contiene muestra de reseñas comerciales actuales ni verificación de precios/planes. Se corrigió también la política de almacenamiento del plan de investigación y se añadió GOS-RV-062.


### H-85 — La sesión y el rol se confían a localStorage editable por el usuario
**Severidad crítica / ligada a H-61.** `AppState.setUser()` serializa el objeto completo del usuario en `localStorage`; `init()` lo lee y asigna directamente a `AppState.user` sin firma, caducidad ni comprobación de integridad. `RBAC` utiliza ese objeto para decidir permisos. Un usuario puede modificar localmente `role`, `sector` o identificador y elevar privilegios en la UI; el logout manual es la única limpieza identificada. El control visual no puede tratar el rol almacenado como autoridad confiable. Resolver junto con GOS-RV-040: aceptar riesgo frontend-only documentado o autorizar una sesión verificable con una única comprobación central, sin revalidaciones repetitivas por handler.



### Integridad de sesión — H-85
La sesión se persiste en localStorage y la UI confía en role/sector sin integridad ni expiración. Se añadió GOS-RV-063 y se vinculó a la decisión H-61/GOS-RV-040; no se debe afirmar que RBAC frontend impide manipulación local.


### H-86 — El hito de instalación completada no cierra el seguimiento transitorio de geocerca
**Severidad alta.** `checkArrivalStatus()` cambia correctamente el estado a `Instalación completada` al retirarse del sitio tras las pruebas con monitoreo, conforme al requisito ONCEAVI. Este estado NO es equivalente a `Finalizada`: los requisitos separan la conclusión técnica de la entrega con firma digital. Sin embargo, `markStatus()` solo limpia `AppState.activeOrder` y libera Wake Lock para `Finalizada`/`Cancelada`; además, la inicialización selecciona cualquier orden no finalizada/cancelada/expirada como `activeTechJob`, lo que puede reactivar una instalación ya completada como objetivo de geocerca. La orden debe permanecer abierta y visible para entrega, pero dejar de ser objetivo de seguimiento geográfico y liberar Wake Lock. La afirmación anterior sobre ausencia de métricas en `Instalación completada` era incorrecta: el backend ejecuta `handleLogPerformance` y `handleLunchAndRescheduling` tanto para `Instalación completada` como para `Finalizada`; véanse H-87 y H-41 para el riesgo de duplicación. GOS-RV-064 (aceptación corregida).



### H-87 — Métricas y reajuste de agenda pueden duplicarse entre instalación completada y entrega
**Severidad alta.** En `services/gos/gos-core.js`, `handleUpdateOrderStatus()` llama a `handleLunchAndRescheduling()` y `handleLogPerformance()` tanto para `Instalación completada` como para `Finalizada`. Como el flujo de requisitos permite ambas transiciones secuenciales, una misma OT puede generar dos registros de rendimiento y dos reajustes. La repetición de una transición también carece de idempotencia (relación con H-41). GOS-RV-065.

### H-88 — El evento automático no conserva snapshot de ubicación y puede repetirse
**Severidad alta.** `checkArrivalStatus()` envía lat/lng a `updateTechnicianLocation` por separado, pero la llamada `updateOrderStatus` solo envía OT, estado, usuario y observación textual con distancia. `Historial_Estados` registra fecha/hora y transición, no las coordenadas del evento. La ubicación mutable más reciente de `Tecnicos` no sustituye la evidencia histórica del momento de salida. Además, `watchPosition` puede volver a disparar `markStatus()` mientras la primera petición está pendiente y el backend no valida transición/idempotencia. GOS-RV-066; relacionado con H-41 y F-40.

### Corrección de evidencia H-67 y nuevo H-89 — cierre y firma de entrega

La revisión directa de los consumidores actuales corrige la afirmación de H-67: el formulario de recepción guarda Firma_Tecnico y Firma_Cliente_Recepcion mediante saveOTDetails en Ordenes_Trabajo; el formulario de entrega envía firmaDigital a updateOrderStatus, que la escribe en Ordenes.Firma Digital. Aunque Ordenes_Trabajo declara Firma_Cliente_Entrega y FechaHora_Entrega, no se encontró escritura desde el flujo de entrega. El portal consulta Firma Digital desde Ordenes. La fuente canónica debe definirse por tipo de firma y relacionarse por ID OI↔OT.

H-89 — El cierre Finalizada puede ejecutarse sin validar la entrega y la firma del cliente. La lista general de órdenes muestra una acción Finalizar para En Camino, Llegó y Vehículo recibido; llama directamente a markStatus(..., Finalizada). El backend no valida transición, rol, confirmación ni firma obligatoria. El formulario de entrega tiene checkbox required en frontend y captura firma, pero el backend no recibe el checkbox y no exige la firma; además, la firma se guarda en OI y no en Firma_Cliente_Entrega de OT. Se creó GOS-RV-067, relacionado con H-41/GOS-RV-006, H-67/GOS-RV-046, GOS-RV-037 y H-87/GOS-RV-065.

La aceptación de GOS-RV-006 debe incluir el bloqueo backend de transiciones no permitidas y el requisito de entrega/firma para Finalizada. GOS-RV-037 debe preservar compatibilidad de consumidores durante la incorporación de IDs: el reporte de horas extra lee Historial_Estados por posiciones fijas row[0], row[1], row[2] y row[4], por lo que no se puede insertar una columna ID al inicio sin migrar primero esos consumidores. También se observó que handleLogPerformance usa el ID de la OI como ID de fila de Log_Rendimiento, lo cual no garantiza identidad propia de cada evento de rendimiento.

Estado: hallazgo estático; no se modificó código ni se ejecutaron pruebas runtime.

### H-90 — La rama base main no está protegida en GitHub

La consulta de metadatos de la rama main devuelve protected=false, protection.enabled=false y checks requeridos desactivados. La rama v1_work también está sin protección. Por tanto, aunque se ha respetado la instrucción de no modificar main, GitHub no impone esa restricción en el servidor. Se crea GOS-RV-068 para activar una regla/ruleset de protección de main: bloquear pushes directos no autorizados, force-push y eliminación; exigir PR según política del propietario; activar checks requeridos cuando exista CI estable. No se cambió configuración de ramas.

### H-91 — Falta reconciliación canónica OI/OT por tipo de trabajo

El backend actual actualiza Estado de OI mediante handleUpdateOrderStatus y crea OT con estado inicial Recepción, mientras las funciones de geocerca, ejecución, entrega y reportes consumen distintos estados. No se encontró una FSM aprobada que distinga explícitamente el ciclo OI de despacho y el ciclo OT de ejecución/recepción/entrega, ni la matriz exhaustiva de transiciones/precondiciones por tipo de trabajo. Se propone una matriz documental separada; no es aprobación de los nombres/flujo tentativos. GOS-RV-069 debe cerrar la reconciliación y pruebas.



## Adenda de revalidación — Portal, Agenda, reportes, horas extras y consulta vehicular (2026-11-30)
Snapshot: c63d17cb1e0b2012133c88b617b314bb9d6d6bf3 (v1_work); main permanece en be1d051e85f2eb296171e88a5b08a6b9144b5dec.

### Portal
handleGetClientPortalData valida token, pero el payload público incluye Observaciones de OI y funcionalidades internas de OT. La vista interpola vehículo, servicio, personal, observaciones y fotos en innerHTML sin escape contextual visible. Reconfirmados H-25/H-31/H-80/H-81/H-92; no duplicar.

### Agenda y sector
handleGetOrders devuelve todos los registros; no recibe actor/sector. El filtrado de técnico ocurre en renderAgendaModule/renderOrdersModule. AppState y Privilegios son datos cliente. Reconfirmados H-46/H-62/H-63 y dependencia GOS-RV-040/045. renderAgendaModule mezcla fechas locales con toISOString() para renderedDateStr y polling. La caché IndexedDB almacena el conjunto completo de órdenes. handleGetDivisionTechniciansCount retorna fallback 4 o 1 en ausencia de capacidad real. bookSlot continúa si falla el lock. Reauditar en las tareas existentes.

### Reportes y horas extras
handleGenerateReport filtra periodo pero no sector/actor en el handler inspeccionado. handleGetOvertimeReport toma requestorUsername del payload para rol/sector, lee Historial_Estados por índices posicionales, selecciona inicio/fin según orden físico, cuenta Instalación completada y Finalizada como cierre y persiste el mes sin idempotencia compuesta. Reconfirmados GOS-RV-037/040/065/075 y H-87/H-97.

### Consulta vehicular — H-102/GOS-RV-080
La tarjeta actual muestra marca+modelo y categoría, y al pulsar abre modal con versión, encendido, apagado remoto, apertura, botón de pánico y micrófono. ConsultasEngine deriva apagado remoto de tipoCorte1 y presume apertura en vehículos no motocicleta; estas reglas no constituyen semántica CATALOG confirmada. La tarea nueva requiere proyección de lista blanca, logo e imagenVehiculo, modelo, versión/encendido, años y solo bloqueo/apertura. No usar imágenes ni campos de corte. Dependencias Gate 0/F-33/GOS-RV-078.

Alcance: inspección estática de fuentes y contratos locales. Sin pruebas runtime, sin cambios funcionales y sin conexión a Google Sheets/Drive. Gate 0 sigue abierto.





## Adenda RBAC y usuarios — revalidación 2026-11-30
- H-61/GOS-RV-040: la arquitectura posterior ya define autenticación/autorización en el punto de entrada, sin round-trips repetidos entre servicios. Se documenta política: sesión frontend para UX; contexto firmado verificado localmente una vez por deployment en cada request público; no confiar en identidad/rol/sector del navegador. Mecanismo criptográfico pendiente de prueba Apps Script.
- H-66/GOS-RV-045: main.js usa AUTH/login; Legacy/auth compara contraseña en texto plano y registra fromSheet/fromClient en logs; GOS_CORE CRUD depende de hoja Users de GPSpedia; SHA-256 no salado y fallback plaintext; doPost no tiene puerta de autorización central. La inicialización local no declara Usuarios propia.
- Dictamen: GOS-RV-040 política resuelta, implementación pendiente; GOS-RV-045 crítico pendiente de esquema F-33 y migración controlada. Sin cambios funcionales ni pruebas runtime.





## Adenda CATALOG — trazabilidad de fuentes y deployment (2026-11-30)
- Árbol Git de v1_work: 99 entradas. No se encontró .clasp.json, .github/workflows ni appsscript.json en services/GPSpedia. El único manifiesto está en Legacy/imagen y es ajeno al deployment CATALOG.
- services/GPSpedia/catalog.js: versión 2.4.1, 2,355 líneas, Spreadsheet configurado distinto a Legacy/catalog/catalog.js.
- Legacy/catalog/catalog.js: versión 2.4.0, 620 líneas, configuración distinta.
- GOS y frontend Legacy declaran la misma URL CATALOG; no hay vínculo demostrable entre esa URL y una de las fuentes del repositorio.
- GOS consume getCatalogData; fuente 2.4.1 incluye payload amplio y acciones feed adicionales. Adaptador GOS debe ser read-only y proyectar lista blanca.
- Sin acceso a Apps Script ni respuesta real, no se certifica deployment activo ni semántica bloqueo/apertura. H-99/GOS-RV-077 y H-100/GOS-RV-078 siguen abiertos.





## Adenda OI/OT, firmas y FSM — revalidación 2026-11-30
- Recepción: la UI no valida el resultado de saveOTDetails antes de registrar recepción; el backend puede devolver éxito pese a fallo de OI/OT secundario.
- Firmas: recepción en OT; entrega en OI.Firma Digital; portal lee OI. No existe fuente canónica consistente.
- Estados: markStatus actualiza OI; OT solo se actualiza en creación/recepción. handleCreateOT cambia OI a Vehículo recibido antes de completar recepción.
- Cierre: acción Finalizar genérica omite formulario; backend no valida firma/confirmación ni transición.
- FSM: handleUpdateOrderStatus no valida estado anterior, actor/rol, tipo de trabajo ni precondiciones; historial sin ID evento/idempotency key.
- OT: doPost sí toma ScriptLock global en el monolito actual; handleCreateOT incrementa contador antes de comprobar duplicado, y no valida ID manual único.
- Geocerca: cambia estado sin snapshot estructurado de coordenadas/precisión/fuente.
- Gate 0 abierto; sin pruebas runtime.


## Addendum normativo DATA-135 — relectura de seguridad (2026-12-02)
Las conclusiones históricas sobre sesión firmada, claims, verificación de contexto por deployment, autenticación en punto de entrada y RBAC backend quedan supersedidas por la política simple de Instrucciones.md (2026-12-01). La organización de roles/privilegios/visibilidad corresponde al frontend; los servidores no gestionan sesiones ni autorizan por rol/sector. El riesgo de manipulación del endpoint se documenta como limitación del modelo elegido, sin prometer protección que no existe ni implementar mecanismos prohibidos.
H-101 (DATA-97) mantiene el bloqueo de propiedad Users externo. H-102-SEC identifica los role lookups heredados; H-102/GOS-RV-080 identifica la consulta resumida de vehículos y no debe confundirse con seguridad.
