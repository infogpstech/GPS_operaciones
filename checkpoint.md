# Checkpoint de desarrollo — GPS Operations Suite (GOS)

## Identificación
- Repositorio: infogpstech/GPS_operaciones
- Rama de trabajo: v1_work
- Rama protegida: main (prohibido modificar)
- Fecha: 2026-11-29
- Commit base auditado: be1d051e85f2eb296171e88a5b08a6b9144b5dec

## Documentación leída
- Instrucciones.md: completa; única fuente normativa.
- README.MD: completo; nombre real con mayúsculas.
- tareas_pendientes.txt: completo.
- Auditoria.txt e Instrucciones.txt: revisados.
- Árbol Git: 81 entradas. No existe archivo de pruebas Beta.
- No existían checkpoint.md, plan_de_trabajo_gos.md ni .gitignore.

## Estado Git inicial
- main y v1_work idénticas, 0 commits de diferencia.
- Ningún cambio realizado en main.

## Auditoría de tareas pendientes
- 1.1 PWA: parcial; faltaban seis motores importados en el precache.
- 1.2 Manifest/iconos: referencias y archivos SVG/PNG presentes; prueba real pendiente.
- 1.3 Saneamiento: portales con rutas relativas distintas; despachadores idénticos; python_server.log y cinco .bkp versionados; sin .gitignore.
- 2.1 LockService: ausente.
- 2.2 Tokens: doPost no valida token; se confía en requestorUsername.
- 2.3 Contraseñas: SHA-256 sin salt y fallback de texto plano.
- 2.4 Drive: estructura Año/Mes/Orden y subcarpetas presente; falta verificar todas las escrituras.
- 3.1 Despachador: score no se compara ni actualiza minScore; fallback puede seleccionar técnico indisponible.
- 3.2 Agenda, 3.3 Reportes, 3.4 Búsqueda, 3.5 Autenticación: motores vacíos; lógica dispersa fuera de ellos.
- 4.1 main.js: 480 atributos style.
- 4.2 main.js: 6,398 líneas.
- 4.3 UI: no separa OI y OT.
- 5.1 CSS: no hay media queries móviles.
- 5.2 Navegación móvil: no identificada; pendiente prueba visual.
- 5.3 Offline: sincronizacion.js es stub; no hay Outbox.
- 6.1 CATALOG: ConsultasEngine genera Sí/No, pero api-config conserva AUTH/WRITE/USERS/FEEDBACK y login usa AUTH.
- 6.2 Certificación: pendiente; existen .bkp y no hay suite integral.

## Cambio iniciado en esta sesión
- service-worker.js: CACHE_NAME pasó de gos-pwa-cache-v2 a gos-pwa-cache-v3.
- Se añadieron agenda.js, planificacion.js, busqueda.js, sincronizacion.js, autenticacion.js y reportes.js al precache.
- consultas.js ya estaba precacheado.
- El cambio conserva los listeners de install, activate y fetch.

## Registros
- Auditoria.txt: añadida matriz de hallazgos y limitaciones.
- tareas_pendientes.txt: añadida matriz de estado verificado.
- Instrucciones.txt: añadida solicitud original como DIECINUEVEAVO.
- ChangesLogs.txt: registrado el cambio de PWA.
- plan_de_trabajo_gos.md: hoja de ruta nueva.
- checkpoint.md: archivo de continuidad nuevo.

## Respaldos de archivos originales
Los blobs originales están en el commit padre be1d051e85f2eb296171e88a5b08a6b9144b5dec:
- service-worker.js: 7c1c86a066be6b3a8f1f14e8282ee6ce41a292e5
- Instrucciones.txt: d4e22bdcd1b2bd2330aa6c7c03235b609da04068
- Auditoria.txt: 955fbaef78688ba3ee4545a319fa18690b3d248c
- tareas_pendientes.txt: 1bf6f12f0fb93d841cfe8d4a9388e7b1a8eef8df
- ChangesLogs.txt: 58315f58fcae002ef453cb461ed1d4bcc990476f

## Pruebas
- Confirmada existencia de los siete motores importados por main.js.
- Confirmada existencia de recursos declarados en manifest.json.
- Pendiente: node --check, prueba de instalación/actualización de PWA y modo offline real.
- Pendiente: Apps Script, concurrencia, autenticación, Drive y pruebas de regresión.

## Siguiente paso exacto
1. Verificar el commit y ejecutar node --check sobre service-worker.js.
2. Resolver saneamiento de archivos con consumidores verificados.
3. Auditar todas las funciones de escritura y aplicar LockService con timeout de 10 s y finally.
4. Implementar tokens de sesión y autenticación backend segura.
5. Continuar almacenamiento independiente, motores, OI/OT, responsive y Outbox según plan_de_trabajo_gos.md.

Actualizar checkpoint.md en cada commit posterior de v1_work.

## Continuidad después del commit 56287183843767ab5d545d7db462450b2cd1b401
- Verificación de sintaxis: node --check sobre service-worker.js = OK.
- Comparación main...v1_work: v1_work está 1 commit adelante; main permanece en el commit base.
- Se confirmó que main.js genera enlaces públicos /portal.html?ot=...&token=...
- Se convirtió portal.html raíz en redirector hacia Interfaces/HTML/portal.html, preservando query y hash; la ruta QR raíz no se elimina.
- Pendiente probar el redirect en el hosting real y comprobar el portal con un token válido.
- Próximo paso: inventariar todas las escrituras en gos-core.js antes de aplicar LockService; continuar verificando consumidores del despachador duplicado.


## Continuidad después del commit 350e15b7ab210377214bd8ce78faea7b4c1681b0
- Se centralizó el portal público en Interfaces/HTML/portal.html y se preservó /portal.html como redirector QR-safe.
- Se inició tarea 2.1 tras inventariar 91 puntos de escritura en services/gos/gos-core.js.
- doPost ahora adquiere LockService.getScriptLock() con waitLock(10000) para todas las acciones excepto getTechnicalConsultation (handler actualmente puro).
- El bloqueo se libera en finally, también ante excepciones.
- Riesgo conocido: serialización de consultas que pueden inicializar hojas; revisar rendimiento y no excluir getters con efectos secundarios.
- Pendiente ejecutar node --check y pruebas automatizadas de éxito, excepción y timeout; la prueba real de concurrencia requiere Apps Script.
- Próximo paso exacto: validar este cambio; luego continuar con autenticación por tokens y hash seguro, sin saltar la migración de sesiones.


## Validación del commit 34f12b669192c4f7d1e472d9723b5de463c76753
- Prueba Node del wrapper doPost: PASS.
  - waitLock recibió exactamente 10000 ms.
  - releaseLock se ejecutó tras éxito.
  - releaseLock se ejecutó tras excepción del handler.
  - getTechnicalConsultation no adquirió lock por ser transformación pura.
  - timeout impidió ejecutar handler y devolvió error.
- La sintaxis del bloque doPost se verificó con node --check.
- Prueba real con LockService/SpreadsheetApp en Apps Script: pendiente; no se afirma concurrencia real certificada.

## Nuevo hallazgo de seguridad y aislamiento
- Login frontend usa endpoint AUTH externo.
- gos_session almacena el objeto de usuario en localStorage y se restaura sin token validado por servidor.
- getGpsPediaUsersSheet() abre Users en GPSPEDIA_SPREADSHEET_ID; CRUD y verificación de contraseñas operan sobre ese Spreadsheet.
- handleGetTechnicalConsultation es una respuesta simulada por reglas del payload, no consulta CATALOG.
- No migrar automáticamente a una hoja Usuarios vacía: primero debe definirse una importación autorizada a GOS sin consultar AUTH/USERS ni hojas de GPSpedia.
- Tareas 2.2/2.3 quedan pendientes hasta disponer de cuentas en el Spreadsheet propio de GOS.
- Próximo paso: auditar estructura/encabezados de la hoja Usuarios esperada en GOS y definir una migración de credenciales sin exponer contraseñas; mantener intacta la autenticación actual hasta tener plan reversible.


## Requisito nuevo del usuario — alcance de seguridad y negocio (2026-11-29)
- GOS es un despachador operativo de flotas y técnicos; no requiere seguridad de nivel extremo.
- No implementar revalidación de usuario/sesión por cada servicio ni llamadas repetidas de autenticación entre servicios.
- Login básico; conservar en frontend el rol/privilegios de la sesión iniciada.
- Contraseña con hash unidireccional y salt por usuario; bloqueo temporal después de varios intentos fallidos.
- No implementar tokens complejos, refresh, revocación distribuida ni autenticación servicio-a-servicio.
- Mantener validaciones de datos/integridad y controles para evitar operaciones accidentales; no aceptar parámetros manipulables como autorización para operaciones destructivas.
- GPSpedia exclusivamente como fuente read-only mediante nueve estructuras/URLs de consulta por vehículo/cliente para bloqueo, apertura y botón de pánico. No escribir en GPSpedia ni usar AUTH/USERS/WRITE/FEEDBACK.
- Las nueve URLs/estructuras todavía no se han proporcionado/confirmado; no inventarlas.
- GOS se enfoca en órdenes, agenda, horarios, despacho, asignación, turnos y optimización de tiempos de técnicos.
- La propuesta previa de tokens complejos queda cancelada. Migración de Users externa sigue pendiente hasta tener una transición funcional y reversible.
- El handler getTechnicalConsultation actual es simulado y no satisface la consulta real read-only.
- Siguiente paso: revisar contrato/ubicación de las nueve consultas y preparar integración read-only; en paralelo, login básico con hash+salt y bloqueo temporal sin revalidación repetida.


## Auditoría integral 2026-11-29 — estado actualizado
- Confirmado que Instrucciones.md es la normativa vigente y existe en la rama.
- README real: README.MD; README.md no existe.
- Revisados requerimientos PRIMERO–VEINTEAVO, Auditoria.txt, tareas_pendientes.txt y código principal.
- Informe completo: auditoria_integral_2026-11-29.md.
- Matriz corregida y tareas A-01 a A-16 añadidas a tareas_pendientes.txt.
- No se modificó código funcional en esta auditoría.
- Hallazgos críticos: geocerca metros/km; Service Worker borra cachés ajenas.
- Hallazgos altos: asignación por sector/disponibilidad, motores stub, auth/Users externo, evidencia Base64 en Sheets, ausencia Outbox, responsive inexistente y OI/OT UI incompleta.
- GOS tiene Spreadsheet, carpeta raíz y GOS_CORE propios; independencia parcial por usuarios externos.
- LockService está en doPost con 10 s; mock documentado, prueba real Apps Script pendiente; actualmente bloquea también lecturas.
- Plan por dominios GOS-Auth/Admin/Orders/Scheduler/Dispatch/Reception/Files/Reports y adaptador GPSpedia read-only.
- No se implementan servicios GPSpedia todavía: el usuario entregará dos archivos y URL después de esta auditoría.
- Funciones benchmark quedan como propuestas, no requisitos aprobados.
- Estado Git previo al commit documental: v1_work 58505970be515038940dbcbea36dd97e43fa7239; main be1d051e85f2eb296171e88a5b08a6b9144b5dec; 5 commits ahead, 0 behind.
- main no se modifica.


## VEINTIDOSAVO — 2026-11-30
- Dashboard en vivo aprobado.
- Fallback SPREADSHEET_ID actualizado a [identificador omitido]; ROOT_FOLDER_ID a [identificador omitido]. Script Properties podrían prevalecer y deben revisarse.
- FindOrCreate completo, relaciones, IDs compactos, rol developer, UI/CSS/JS y estructura APK-style pendientes.
- GPSpedia CATALOG solo consulta read-only Cortes. Prohibición de guardar archivos en Drive GOS; revisar BackupManager.


## Requisito adicional (2026-11-30): no exponer enlaces ni IDs de recursos
- Prohibido consignar enlaces directos o identificadores de recursos Google Drive/Sheets en documentación, reglas, auditorías, tareas, checkpoints, planes, changelogs, README, ejemplos o documentos de cualquier clase.
- Los valores deberán mantenerse exclusivamente en código/configuración/servicios que los requieran. Saneamiento documental no implica alterar configuración o código operativo.
- Revisar y limpiar registros documentales existentes antes de finalizar.

## Investigación de referencias FSM y OSS — 2026-11-30
- Documento: investigacion_referencias_FSM_2026-11-30.md.
- Plataformas de referencia: Salesforce Field Service, Dynamics 365 Field Service, ServiceTitan, Jobber, Odoo FSM y ERPNext.
- Requisitos candidatos F-01 a F-14 (despacho, timeline, asignación, capacidad, checklists, evidencia, offline, ETA, alertas, OCR, materiales, historial, métricas y roles).
- OSS/API candidatos: Tesseract.js, Tesseract, PaddleOCR, OSRM, Valhalla, GraphHopper, Leaflet, OSM/Nominatim, ZXing e IndexedDB.
- Investigación preliminar, no implementada; validar licencias, cuotas, políticas y pruebas. Almacenamiento de evidencias sigue pendiente conforme a la prohibición de Drive.


## Autonomía tecnológica y configuración central — 2026-11-30
- Se registró en Instrucciones.txt el criterio de priorizar motores y librerías propios, usar repositorios OSS como referencia/componentes opcionales evaluados, y evitar dependencias críticas pagadas o limitadas.
- Creado arquitectura_estructura_GOS.md como documento vivo de inventario de carpetas, hojas, columnas y configuración. Su inventario aún requiere auditoría real; no se afirma que el esquema esté verificado.
- Se exige una hoja de configuración centralizada para parámetros operativos (duraciones, horarios, rutas, sectores, reglas, alertas, checklist y similares), con validación, defaults y control de acceso.
- Registrada F-32 en tareas pendientes. Se requiere cotejar esquema real y migrar gradualmente valores dispersos; no implementado aún.


## Requisito de base de datos inicial vacía — 2026-11-30
- GOS comienza sin hojas, columnas ni encabezados definidos; el sistema debe crear su propia estructura.
- FindOrCreate inicializa pestañas, encabezados, normalización, relaciones, filtros y ordenamientos desde esquema declarativo; debe ser idempotente y no destructivo.
- CONFIGURACIÓN también se inicializa con FindOrCreate y centraliza reglas operativas y defaults.
- F-33 registrada como pendiente; arquitectura_estructura_GOS.md documenta esquema objetivo, no estructuras preexistentes.


## Continuidad — benchmark FSM ampliado (2026-11-30)
- Rama v1_work verificada en b6b992ea1107f2c2e8396b45103172cd221572ba; main intacta.
- Leídos Instrucciones.md, README.MD, tareas_pendientes.txt, plan, informe FSM y registros.
- Ampliado informe con comparación de Salesforce, Dynamics, ServiceTitan, Jobber, Odoo y ERPNext.
- Revisadas incidencias públicas: ERPNext #17034 (offline), Tesseract.js #611/#148 (OCR móvil), ZXing #42 (fluidez), #514 (reinicio cámara Firefox), #474 (códigos pequeños).
- Registrados F-34..F-44: despacho, capacidad/skills, timeline, checklists, historial vehículo/equipo, tiempos, ubicación contextual, alertas, materiales, resiliencia cámara/QR/OCR y portal QR privado.
- Reordenado plan para priorizar esquema, integridad, estados e historial antes de despacho avanzado.
- Evidencia de GitHub son casos individuales, no reseñas representativas; no se inventaron ratings de G2/Capterra.
- Solo documentación; no se modificó código ni se ejecutaron pruebas runtime.
- F-33 sigue como cimiento técnico pendiente; F-34..F-44 registrados, no implementados.
- Próximo paso: completar auditoría técnica F-33 y esquema/consumidores.


## Formalización normativa de requisitos FSM (2026-11-30)
- Se incorporaron F-34 a F-44 también en Instrucciones.md, que es la fuente normativa vigente.
- Commit documental anterior: 483b15abd0f3cabc6de13f51094bcb4d5ada5b28.
- Esta actualización no modifica código funcional; se conserva main sin cambios.
- Próximo paso técnico sin variación: auditoría completa de F-33.


## Nueva directriz: investigación aplicada y diario de campo (2026-11-30)
- Rama verificada: v1_work en d6d31bb66f39ffb38c5c1fd8de31db8bbb977674; main no se modifica.
- Se prepara documento rector plan_investigacion_funciones_FSM_GOS_2026-11-30.md: comportamiento esperado, requisitos técnicos, problemas reportados, escenarios de prueba, métricas y fases para F-34..F-44.
- Se crea diario_tecnico_instalador.md, vacío de experiencias hasta recibir la primera narración. En adelante, cada experiencia personal de trabajo GPS compartida en esta conversación se registrará resumida, organizada y anonimizada; no será transcripción literal.
- Norma UX: GOS apoya al técnico, no lo hostiga. Sin rastreo permanente, alertas excesivas, cronómetros punitivos, rankings simplistas ni formularios innecesarios; sí controles razonables de calidad, seguridad y responsabilidad.
- F-34 tablero de despacho en vivo conserva prioridad funcional aprobada; F-33 y la integridad de datos son gates previos.
- La implementación debe reutilizar OI/OT, agenda, turnos, sectores, rotación, ausencias, recepción, historial, dashboard, métricas y PWA; no duplicar fuentes de verdad.
- La evidencia pública registrada son issues individuales ERPNext #17034, Tesseract.js #611/#148/#101 y ZXing #42/#514/#474; no representan estadísticas. Reseñas comerciales comparables siguen pendientes.
- Alcance de esta actualización: documentación/planificación, sin código funcional ni pruebas runtime. Próximo paso técnico: auditoría de F-33 y mapa de esquema/consumidores; luego fases descritas en el documento rector.


## Directriz transversal añadida — investigación por cada implementación (2026-11-30)
- Nueva regla: cada tarea de implementación requiere investigación técnica específica antes de modificar código; un benchmark general o una investigación anterior no la sustituye.
- Debe documentar necesidad y estado real GOS, comportamiento esperado, requisitos funcionales/técnicos, herramienta concreta y su licencia/mantenimiento/compatibilidad/seguridad/privacidad/rendimiento móvil-offline/costos/cuotas, alternativas, retos y mitigaciones.
- Comparar plataformas de referencia sobre el mismo problema, con fuentes y fechas; diferenciar hechos, pruebas, opiniones y casos individuales.
- Justificar adoptar, adaptar, desarrollar internamente, usar como referencia o descartar; convertir hallazgos en tareas, arquitectura y pruebas/criterios de aceptación antes de implementar.
- Si faltan evidencias o decisiones críticas, marcar BLOQUEADA. Investigación previa reutilizable solo tras validar vigencia y aplicabilidad.
- Plantilla creada: plantilla_investigacion_implementacion.md.
- Esta actualización es normativa/documental; no modifica código funcional ni declara pruebas runtime.




## Continuidad de desarrollo — inicio Fase 0 / F-33 (2026-11-30)
- Repositorio: infogpstech/GPS_operaciones; rama de trabajo v1_work; main no modificar.
- HEAD verificado al iniciar: 08a237da9b99e8378ea663ed9cfef0296fb2367d. Comparación: 48 commits ahead, 0 behind; main HEAD: be1d051e85f2eb296171e88a5b08a6b9144b5dec.
- Se leyeron Instrucciones.md, README.MD, tareas_pendientes.txt, checkpoint.md, plan_de_trabajo_gos.md, Auditoria.txt, arquitectura_estructura_GOS.md y la investigación FSM relevante.
- Se inició Fase 0 con F-33. Expediente específico: investigacion_F33_esquema_declarativo_2026-11-30.md.
- Hallazgos: findOrCreateSheet solo crea encabezados al crear pestaña; initializeSystem declara 17 tablas frente a 28 nombres referenciados; getHeaderMap no normaliza ni detecta duplicados; no hay versionado/migraciones; existen accesos posicionales y seeds operativos de ejemplo; Database es parcial.
- Tecnología preliminar: Apps Script nativo (SpreadsheetApp, LockService, PropertiesService); sin dependencia externa.
- Bloqueo: conector Google Drive/Sheets aparece deshabilitado por administración; no se verificó el Spreadsheet real ni se ejecutaron migraciones. No asumir que está vacío.
- Bloqueo: falta definir mecanismo autorizado de respaldo/exportación fuera de Drive GOS antes de migrar datos reales.
- Próximo paso: completar mapa de columnas/consumidores, diseñar SchemaRegistry, migraciones y pruebas aisladas con mocks. No avanzar a F-34 ni modificar datos reales hasta superar F-33.
- Alcance de este avance: investigación/auditoría y documentación; sin cambios de código funcional ni pruebas runtime.


## Aclaración confirmada por el usuario — inicialización desde cero (2026-11-30)
- El usuario confirmó que el Spreadsheet GOS está vacío y que la carpeta de Drive GOS también está vacía. Esta confirmación reemplaza la incertidumbre anterior sobre posibles datos/estructuras existentes; no fue una inspección directa del conector.
- F-33 debe crear desde código las pestañas, encabezados y estructura del Spreadsheet, y también la jerarquía de carpetas de Drive requerida.
- Añadir un inicializador Drive separado (FindOrCreateFolder o equivalente), declarativo e idempotente: localizar por nombre dentro del padre correcto, crear solo lo faltante, reutilizar carpetas existentes y soportar padres faltantes/reintentos sin duplicados.
- Probar desde Spreadsheet vacío + carpeta vacía, y repetir ejecuciones para comprobar idempotencia. Cubrir fallos parciales y concurrencia.
- Crear carpetas no autoriza guardar documentos/evidencias/archivos/respaldos en Drive GOS; la restricción vigente sigue activa y BackupManager no se usará como respaldo.
- El conector sigue sin permitir verificación runtime en esta sesión; la confirmación del estado vacío procede del usuario. La prueba real de permisos/creación queda pendiente de entorno autorizado; el diseño y mocks pueden continuar.
- Próximo paso F-33: ampliar el esquema declarativo para incluir la jerarquía de carpetas, diseñar ambos inicializadores y sus pruebas aisladas, además de completar el mapa de consumidores de Sheets.


## Estándar obligatorio de todas las hojas — F-33 (2026-11-30)
- Cada hoja debe tener encabezados completos, normalizados y sin vacíos/duplicados, con estilo visual uniforme aplicado desde FindOrCreate.
- Cada hoja debe tener filtros configurados sobre su rango de encabezados/datos, sin duplicarlos en reejecuciones.
- Cada hoja debe tener su propia columna ID. El ID será único, estable y no dependerá de la posición/número de fila. El formato y método de generación se definirán centralmente en F-33 antes de implementarse.
- Las relaciones entre tablas deben declararse en una matriz central: campos origen/destino, cardinalidad, obligatoriedad y reglas de integridad. Usar IDs estables; documentar si una tabla es genuinamente independiente.
- SchemaRegistry debe incluir metadatos de encabezados, estilo, filtros, ID, restricciones y relaciones. Las pruebas deben cubrir duplicados, referencias huérfanas e idempotencia.
- Criterio de salida: todas las hojas declaradas cumplen los requisitos y todas las relaciones previstas están definidas y validadas.


## Protocolo de lectura documental por sesión — registrado 2026-11-30
Se formalizó en Instrucciones.md el requisito de leer documentación antes de comenzar trabajos en cada sesión nueva. Orden obligatorio:
1. Instrucciones.md (normativa, completa).
2. README.MD (requisitos y arquitectura general, completo).
3. checkpoint.md (estado, completo y contrastado con GitHub).
4. plan_de_trabajo_gos.md (completo).
5. tareas_pendientes.txt (completo).
6. Auditoria.txt (completo).
7. Instrucciones.txt (completo).
8. arquitectura_estructura_GOS.md (completo).
9. ChangesLogs.txt (cambios posteriores al checkpoint y relacionados; ampliar según tamaño).
10. Expediente de investigación y documentos de la tarea activa (completos).
11. plantilla_investigacion_implementacion.md cuando aplique.
12. Cualquier documentación técnica adicional del alcance.

El protocolo se repite en cada sesión, incluso si los documentos se leyeron antes. Registrar en cada checkpoint los documentos efectivamente consultados y los inaccesibles/ausentes/contradictorios. La lista base no es exhaustiva. Antes de implementar, verificar rama, HEAD y diferencia con main. No se realizaron cambios funcionales al registrar esta regla.


## Auditoría de preparación para iniciar implementaciones — 2026-11-30
- Rama remota verificada: v1_work HEAD `25bb6972b42c2b34744c487d9873974f647e13ae` antes de registrar esta auditoría; main HEAD `be1d051e85f2eb296171e88a5b08a6b9144b5dec`; comparación: 79 ahead / 0 behind. Los commits documentales de esta auditoría avanzan v1_work; consultar HEAD remoto actual antes de continuar.
- Se leyó la documentación obligatoria en el orden normativo y el expediente F-33, plantilla y auditoría integral.
- Dictamen: F-33 NO LISTA para implementación funcional completa ni para escrituras reales.
- Bloqueo crítico: ID de Spreadsheet en README.MD difiere del fallback SPREADSHEET_ID de gos-core.js. Script Properties no accesibles; destino efectivo no verificado.
- Google Drive/Sheets: DISABLED_BY_ADMIN; pruebas runtime y permisos no verificables.
- Faltan SchemaRegistry/MigrationRegistry, contrato IDs, matriz relacional, inventario completo de consumidores, esquemas Usuarios/Ordenes_Archivo, inicializador Drive separado, bootstrap y pruebas automatizadas.
- No se encontró configuración de despliegue Apps Script para GOS ni harness de pruebas/CI.
- BackupManager sigue expuesto en doPost y escribe respaldos en Drive; conflicto con la restricción vigente. No invocarlo.
- doPost mantiene ScriptLock para casi todas las acciones, incluidas lecturas; definir coordinación sin locks anidados.
- El usuario confirmó Spreadsheet y carpeta raíz vacíos, pero no se ha demostrado que la configuración efectiva apunte a esos recursos.
- Informe completo: auditoria_preparacion_implementacion_F33_2026-11-30.md.
- Alcance de esta sesión: auditoría estática y documental. Sin cambios funcionales, sin pruebas runtime y sin escrituras en Google. main permanece intacta.
- Siguiente paso: resolver el destino canónico/propiedades, completar diseño de F-33 y preparar pruebas aisladas antes de iniciar código funcional.

## Registro de continuidad — corrección de política de respaldos (2026-11-30)
- Commit documental registrado: c9a7c6e43c671fe481ba56715f710b86daa0386b (Instrucciones.md).
- Aclaración: los respaldos sí están permitidos en la carpeta oficial de proyecto GOS; no se permite usar carpetas/recursos de consulta GPSpedia/CATALOG.
- Revisión de código: BackupStorageDestination usa CONFIG.ROOT_FOLDER_ID y subcarpeta Backups; debe verificarse el valor efectivo de ROOT_FOLDER_ID. No deshabilitar BackupManager por la interpretación anterior.
- Sin cambios de código funcional ni escrituras en Drive. main permanece intacta.

## Registro de continuidad — corrección de política de respaldos (2026-11-30)
- Commit documental registrado: 74b954a51c3e4087036900da8d842f8646e9d03f (Instrucciones.txt).
- Aclaración: los respaldos sí están permitidos en la carpeta oficial de proyecto GOS; no se permite usar carpetas/recursos de consulta GPSpedia/CATALOG.
- Revisión de código: BackupStorageDestination usa CONFIG.ROOT_FOLDER_ID y subcarpeta Backups; debe verificarse el valor efectivo de ROOT_FOLDER_ID. No deshabilitar BackupManager por la interpretación anterior.
- Sin cambios de código funcional ni escrituras en Drive. main permanece intacta.

## Registro de continuidad — corrección de política de respaldos (2026-11-30)
- Commit documental registrado: 5b4a8f1c6ca3f189a981ddd20aa5b2001b44b888 (tareas_pendientes.txt).
- Aclaración: los respaldos sí están permitidos en la carpeta oficial de proyecto GOS; no se permite usar carpetas/recursos de consulta GPSpedia/CATALOG.
- Revisión de código: BackupStorageDestination usa CONFIG.ROOT_FOLDER_ID y subcarpeta Backups; debe verificarse el valor efectivo de ROOT_FOLDER_ID. No deshabilitar BackupManager por la interpretación anterior.
- Sin cambios de código funcional ni escrituras en Drive. main permanece intacta.

## Registro de continuidad — corrección de política de respaldos (2026-11-30)
- Commit documental registrado: bfd0ee39fc564eb151a59e95b99600b38f1bfee3 (Auditoria.txt).
- Aclaración: los respaldos sí están permitidos en la carpeta oficial de proyecto GOS; no se permite usar carpetas/recursos de consulta GPSpedia/CATALOG.
- Revisión de código: BackupStorageDestination usa CONFIG.ROOT_FOLDER_ID y subcarpeta Backups; debe verificarse el valor efectivo de ROOT_FOLDER_ID. No deshabilitar BackupManager por la interpretación anterior.
- Sin cambios de código funcional ni escrituras en Drive. main permanece intacta.

## Registro de continuidad — corrección de política de respaldos (2026-11-30)
- Commit documental registrado: ff986ec4a5d991dcc6641e54bfbbf42582df6091 (plan_de_trabajo_gos.md).
- Aclaración: los respaldos sí están permitidos en la carpeta oficial de proyecto GOS; no se permite usar carpetas/recursos de consulta GPSpedia/CATALOG.
- Revisión de código: BackupStorageDestination usa CONFIG.ROOT_FOLDER_ID y subcarpeta Backups; debe verificarse el valor efectivo de ROOT_FOLDER_ID. No deshabilitar BackupManager por la interpretación anterior.
- Sin cambios de código funcional ni escrituras en Drive. main permanece intacta.

## Registro de continuidad — corrección de respaldos (2026-11-30)
- Commit documental: f34c2c1ed4b9a1a6853722b288e44c469d51d150 (arquitectura_estructura_GOS.md).
- Política: respaldos permitidos en carpeta oficial GOS; prohibido usar carpetas/recursos de consulta GPSpedia/CATALOG.
- BackupStorageDestination usa ROOT_FOLDER_ID/Backups; verificar propiedad efectiva antes de escribir. Sin cambios de código ni escrituras Drive.

## Registro de continuidad — corrección de respaldos (2026-11-30)
- Commit documental: 1a95ea5532927ba4dd9ee3150328a9c52fcfedf8 (investigacion_F33_esquema_declarativo_2026-11-30.md).
- Política: respaldos permitidos en carpeta oficial GOS; prohibido usar carpetas/recursos de consulta GPSpedia/CATALOG.
- BackupStorageDestination usa ROOT_FOLDER_ID/Backups; verificar propiedad efectiva antes de escribir. Sin cambios de código ni escrituras Drive.

## Registro de continuidad — corrección de respaldos (2026-11-30)
- Commit documental: b25e4a2d9d48ca4e0732fed2af616f7954c4111b (auditoria_preparacion_implementacion_F33_2026-11-30.md).
- Política: respaldos permitidos en carpeta oficial GOS; prohibido usar carpetas/recursos de consulta GPSpedia/CATALOG.
- BackupStorageDestination usa ROOT_FOLDER_ID/Backups; verificar propiedad efectiva antes de escribir. Sin cambios de código ni escrituras Drive.

## Registro de continuidad — corrección de respaldos (2026-11-30)
- Commit documental: 644f4649f1734c41c570e4f1d942c158b4007bd9 (ChangesLogs.txt).
- Política: respaldos permitidos en carpeta oficial GOS; prohibido usar carpetas/recursos de consulta GPSpedia/CATALOG.
- BackupStorageDestination usa ROOT_FOLDER_ID/Backups; verificar propiedad efectiva antes de escribir. Sin cambios de código ni escrituras Drive.

## Checkpoint de continuidad — aclaración de respaldos GOS/CATALOG (2026-11-30)

### Solicitud y decisión
- El usuario aclaró que la carpeta oficial de proyecto GOS sí puede almacenar respaldos. La prohibición aplica a carpetas/recursos de consulta GPSpedia/CATALOG, no a todo Google Drive GOS.
- Se corrigió la interpretación previa que marcaba BackupManager como incompatible por escribir en Drive.
- Auditoría estática de `services/gos/gos-core.js`: `BackupStorageDestination.save()` obtiene `CONFIG.ROOT_FOLDER_ID` y crea/usa `Backups` bajo esa raíz. El patrón es correcto si el valor efectivo corresponde a la carpeta oficial GOS. No se observó destino CATALOG en ese flujo.
- No se debe deshabilitar BackupManager por la regla anterior. Antes de habilitar escritura se debe verificar el valor efectivo de `ROOT_FOLDER_ID`; si no se puede verificar, fallar de forma segura y nunca usar CATALOG como fallback.

### Documentos actualizados
- `Instrucciones.md` (normativa), `Instrucciones.txt` (solicitud literal), `tareas_pendientes.txt`, `Auditoria.txt`, `plan_de_trabajo_gos.md`, `arquitectura_estructura_GOS.md`, `investigacion_F33_esquema_declarativo_2026-11-30.md`, `auditoria_preparacion_implementacion_F33_2026-11-30.md` y `ChangesLogs.txt`.
- Se mantienen los registros históricos; las entradas nuevas los corrigen explícitamente sin borrar trazabilidad.
- Protocolo de lectura documental verificado en `Instrucciones.md`. README existente es `README.MD`; no se encontró `README.md`. No se encontró archivo de pruebas Beta en el inventario de archivos del repositorio.

### Verificación GitHub
- Rama: `v1_work`; último HEAD verificado antes de este checkpoint: `ce5fc3413c7655ac863ee8595f726a6e8183ebe9`.
- Comparación con `main`: 104 commits ahead, 0 behind; `main` HEAD `be1d051e85f2eb296171e88a5b08a6b9144b5dec`, sin cambios.
- Commit de actualización de ChangesLogs: `36f4e7de832faace93b8f3fe6201252ff7a39d61`.

### Alcance y pruebas
- Solo documentación; no se modificó código funcional ni se realizaron escrituras en Google Drive/Sheets.
- No se pudo comprobar runtime el valor de Script Properties ni ejecutar un respaldo real: Google Drive/Sheets permanece inaccesible desde este entorno.

### Siguiente paso
- Continuar F-33: resolver y verificar el destino efectivo de Spreadsheet y carpeta oficial GOS; completar el inventario de consumidores/esquemas pendientes; cerrar contrato de IDs y matriz de relaciones; diseñar SchemaRegistry/MigrationRegistry, inicializadores Sheets/Drive y bootstrap; preparar y ejecutar pruebas mock. No habilitar escritura real hasta verificar destino y permisos.


# PRIMER CHECKPOINT — APERTURA FORMAL DE IMPLEMENTACIÓN GOS

## Identificación de la etapa
- Fecha: 2026-11-30
- Propósito: establecer el inicio formal de la etapa de implementación del proyecto GOS.
- Repositorio: infogpstech/GPS_operaciones
- Rama de trabajo autorizada: v1_work
- Rama protegida: main — NO MODIFICAR.
- Línea base de main: be1d051e85f2eb296171e88a5b08a6b9144b5dec (confirmada por comparación de ramas).
- HEAD de v1_work verificado al cerrar la actualización documental previa de este checkpoint: `1dcfdf22edfebf4cbdd5fe897b0d174a72dff7c5`.
- Comparación inmediatamente anterior a esta sincronización: v1_work estaba 113 commits adelante y 0 detrás de main; HEAD de main: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`. Esta corrección del checkpoint genera un commit documental adicional en v1_work; main permanece intacta.

## Declaración de inicio
La implementación del proyecto GOS queda formalmente abierta. Este checkpoint no declara funciones nuevas implementadas ni certifica como correctas las tareas históricas. Su primer objetivo obligatorio es revalidar integralmente el proyecto antes de continuar con nuevas implementaciones.

## Regla principal: revalidar incluso lo marcado como completado
Todas las solicitudes, tareas y requisitos, desde el primero hasta el último, deben verificarse nuevamente aunque en el historial, auditorías, listas o checkpoints aparezcan como COMPLETADOS, IMPLEMENTADOS o CERRADOS. La etiqueta histórica no constituye evidencia de funcionamiento actual.

Para cada requisito se deberá comprobar:
1. Solicitud original y alcance exacto.
2. Código/archivo/función realmente responsable.
3. Flujo completo, dependencias, consumidores y relaciones con otros módulos.
4. Comportamiento esperado, permisos, errores y casos límite.
5. Pruebas pertinentes y evidencia reproducible.
6. Regresiones, seguridad, privacidad, integridad, concurrencia, compatibilidad y experiencia móvil cuando corresponda.

Clasificación actual obligatoria:
- VERIFICADO Y CONFORME
- PARCIAL
- NO IMPLEMENTADO
- DEFECTUOSO
- REGRESIÓN
- BLOQUEADO POR DEPENDENCIA
- NO APLICA JUSTIFICADO

Los estados previos se conservan como historia. La nueva clasificación se agrega con fecha y evidencia; nunca se borra el rastro de una declaración anterior.

## Secuencia de arranque
1. Gate 0: auditoría integral de revalidación de todas las tareas históricas.
2. Registrar hallazgos y tareas correctivas en Auditoria.txt y tareas_pendientes.txt.
3. Actualizar plan_de_trabajo_gos.md conforme al resultado verificado.
4. Gate técnico F-33: implementar el esquema declarativo y la inicialización idempotente de Spreadsheet/Drive, encabezados, estilos, filtros, IDs, relaciones, integridad y migraciones, con pruebas aisladas.
5. Continuar con las fases funcionales únicamente cuando sus dependencias estén verificadas y satisfechas.

## Configuración y entorno
- Los identificadores de Spreadsheet y carpeta oficiales de GOS ya están definidos en la configuración/código de servicios Apps Script; no se replican en documentación por la regla de no exponer IDs.
- No se requiere conexión directa de ChatGPT a Google Drive/Workspace para desarrollar el código Apps Script.
- Se permiten inspección de repositorio, desarrollo, pruebas estáticas y pruebas mock/aisladas.
- No afirmar que se ejecutaron operaciones reales de Drive/Sheets o Apps Script si no fueron ejecutadas. Diferenciar claramente evidencia estática, mocks y pruebas runtime reales.
- GOS puede guardar respaldos en su carpeta oficial; nunca usar recursos de consulta GPSpedia/CATALOG para respaldos u operación.

## Documentación de esta sesión
- Instrucciones.md: leído completo en esta sesión; única fuente normativa. Incluye el orden documental vigente y la aclaración de que no se necesita conexión directa de Google para desarrollar Apps Script.
- README.MD: recuperado completo desde GitHub; presenta discrepancias/legado que deben contrastarse con Instrucciones.md. La salida de inspección quedó truncada en el registro de conversación, por lo que se deberá completar la lectura verificable en la siguiente pasada antes de implementar.
- checkpoint.md: recuperado completo; estado anterior desactualizado frente a los nuevos requisitos.
- plan_de_trabajo_gos.md y tareas_pendientes.txt: recuperados desde GitHub; requieren revalidación integral y reconciliación de entradas históricas.
- Auditoria.txt e Instrucciones.txt: recuperados desde GitHub; se detectan afirmaciones históricas de política de Drive que ya fueron corregidas por la normativa posterior. Se conserva trazabilidad y se añade corrección explícita.
- arquitectura_estructura_GOS.md, ChangesLogs.txt, expedientes F-33/FSM y documentos técnicos adicionales: lectura completa pendiente de confirmar en el siguiente ciclo documental, antes de modificar código.
- plantilla_investigacion_implementacion.md: recuperada; aplicar a cada tarea relevante.
- No se declara ausencia de documentos Beta sin completar inventario actualizado.

## Estado al abrir el checkpoint
- Gate 0: PENDIENTE.
- Revalidación de tareas históricas completadas: PENDIENTE.
- F-33: pendiente de implementación y aceptación; la investigación/auditoría estática existente es antecedente, no certificación de conformidad.
- Pruebas de Apps Script/Google runtime: no ejecutadas en esta sesión.
- Cambios funcionales de código: ninguno en este checkpoint.
- main: sin modificaciones; comparación confirma 106 ahead / 0 behind.

## Siguiente paso exacto
Completar el protocolo de lectura documental de Instrucciones.md en su orden exacto, obtener y registrar el SHA real actual de v1_work, realizar la auditoría de revalidación integral desde la primera solicitud hasta la última y convertir cada incumplimiento en tareas verificables. No comenzar cambios funcionales antes de cerrar Gate 0.


---

## Continuidad de sesión — avance de revalidación integral (2026-11-30)

### Estado Git verificado al registrar esta actualización
- Rama de trabajo: `v1_work`.
- HEAD previo a este checkpoint: `bd9ed09ffe72372f6f18bbba8c349c9327b7330f`.
- Rama base `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Comparación previa a este checkpoint: `v1_work` 120 commits adelante y 0 detrás.
- No se modificó `main`.

### Documentos base leídos en esta sesión, en el orden normativo
1. `Instrucciones.md` — leído completo.
2. `README.MD` — leído completo.
3. `checkpoint.md` — leído completo antes de esta actualización.
4. `plan_de_trabajo_gos.md` — leído completo.
5. `tareas_pendientes.txt` — leído completo.
6. `Auditoria.txt` — leído completo.
7. `Instrucciones.txt` — leído completo (5,425 líneas).
8. `arquitectura_estructura_GOS.md` — leído completo.
9. `ChangesLogs.txt` — leído completo.
10. Expedientes F-33, auditoría de preparación, auditoría integral, investigación FSM y plantilla de investigación — revisados.
11. `diario_tecnico_instalador.md` — revisado.
12. Árbol del repositorio y archivos de implementación vinculados — inspeccionados estáticamente.

No se reportan documentos base inaccesibles en esta pasada. No se identificó un expediente Beta con los nombres buscados; no se afirma que no exista fuera del árbol inspeccionado.

### Trabajo realizado
- Revalidación estática amplia de las solicitudes históricas PRIMERO–VEINTICINCOAVO y de F-31 a F-44.
- Inspección ampliada de `main.js`, `services/gos/gos-core.js`, `Utilidades/api-config.js`, `Utilidades/helpers.js`, motores de negocio, `service-worker.js`, `manifest.json`, `index.html`, CSS y portal.
- Se confirmó que el snapshot de código auditado no cambió entre `641414f4e981ce52e0e1f641052babcf97f1558d` y la rama actual; las diferencias intermedias corresponden a documentación de auditoría.
- Se amplió el expediente `auditoria_revalidacion_integral_2026-11-30.md` con H-34 a H-45.
- Se registraron H-34 a H-45 en `Auditoria.txt`.
- Se añadieron 23 tareas atómicas GOS-RV-001 a GOS-RV-023 en `tareas_pendientes.txt`.
- Se actualizó la secuencia de trabajo en `plan_de_trabajo_gos.md`.
- No se modificó código funcional ni se ejecutaron pruebas runtime.

### Hallazgos confirmados en esta pasada
- Seguimiento de geolocalización se inicia antes del login, sin ciclo de vida del watch; se envían ubicaciones mientras hay sesión aunque no exista orden activa y la geocerca mezcla metros con kilómetros.
- El Service Worker elimina cachés ajenas a GOS dentro del mismo origen.
- Manifest referencia iconos PNG no presentes.
- CSS no tiene breakpoints móviles.
- Seis motores de negocio son stubs; la lógica de capacidades de ConsultasEngine infiere valores por reglas genéricas.
- Motor de asignación no compara score y puede devolver un técnico no elegible cuando todos están indisponibles.
- Liberación de cupos no valida propietario; el bloqueo consulta una hoja Usuarios no inicializada y usa sector por defecto.
- Cambios de estado no validan transiciones; historial sin ID propio y sin garantía de persistencia obligatoria.
- Recepción OI/OT puede responder éxito pese a fallo parcial.
- Configuración de RootFolderId puede desviarse desde la hoja operativa.
- Persistencia IndexedDB no implementa Outbox.
- Los servicios heredados AUTH/USERS siguen en el flujo de login/usuarios; no cumplen la independencia requerida.
- El código contiene dependencias externas para QR/mapas/recursos y el QR remite el token a proveedor externo.

### Correcciones de interpretación vigentes
- No se requiere conexión directa de ChatGPT a Google Drive/Workspace para desarrollar código Apps Script, configurar los IDs ya presentes y construir pruebas mock.
- La limitación de no disponer de runtime Google solo impide declarar que se ejecutaron operaciones reales en la cuenta.
- Drive oficial GOS sí puede almacenar evidencias, archivos y respaldos. CATALOG sigue siendo exclusivamente de consulta.
- VEINTEAVO se respeta: autenticación básica, sin validaciones repetitivas ni tokens complejos. Corregir hash/salt, logs de secretos y bloqueo temporal no equivale a introducir revalidación por servicio.

### Estado de gates
- Gate 0: **EN CURSO — NO CERRADO**.
- Trazabilidad completa de cada subrequisito histórico: **PENDIENTE**.
- H-21 a H-45: hallazgos registrados; tareas GOS-RV-001..023 creadas, pendientes de ejecución.
- F-33: **NO IMPLEMENTADO**; continúa como primer gate técnico.
- Pruebas unitarias/mock/runtime: **NO EJECUTADAS**; no existe harness GOS identificado en el repositorio.
- Cambios funcionales: **NINGUNO**.
- Próximo paso: continuar la trazabilidad requisito por requisito, revisar flujos secundarios/handlers restantes y cerrar la matriz Gate 0 antes de abrir cambios funcionales.


## Continuidad — ampliación de Gate 0 y trazabilidad de requisitos (2026-11-30)

### Estado Git antes de este registro
- HEAD de `v1_work`: `ad540b199127e890433d5e88968084417cdb862a`.
- HEAD de `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Comparación: `v1_work` 140 commits adelante, 0 detrás.
- No se modificó `main`.

### Ampliación de la auditoría
- Se corrigió la trazabilidad de CATORCEAVO: el requisito está presente dentro de "TAREAS PENDIENTES DE REVISIÓN POR EL MP" en `Instrucciones.txt`, aunque no tiene encabezado numerado independiente.
- Se inspeccionó el formulario único en `main.js`: campos mínimos para borrador, campos de confirmación, inventario condicional, placa dinámica, servicios, autocompletado de cliente y vehículos, selector de tipo de trabajo.
- Se confirmó que la expiración de borradores solo se ejecuta desde ciertas peticiones; no se encontró trigger temporal en `gos-core.js`. Se confirmó ausencia de validación de VIN de 17 caracteres en `handleCreateOT`.
- Se confirmó H-46: `RBAC.isTech()` reconoce `tecnico_exterior`, pero Agenda y Órdenes usan listas de roles distintas que lo excluyen.
- Se confirmó H-47: `handleSaveOTDetails` escribe cualquier propiedad recibida que coincida con encabezado; `handleCreateOT` no valida VIN de 17 caracteres, unicidad de VIN ni unicidad/formato de ID manual o automático.
- Se confirmó H-48: `main.js` utiliza "Carlos Ruiz" como fallback para operaciones/representación y hay asignación silenciosa a San Pedro Sula cuando falta sector.

### Registros actualizados
- `auditoria_revalidacion_integral_2026-11-30.md`: añadidos H-46, H-47 y H-48; precisión sobre CATORCEAVO.
- `Auditoria.txt`: registrados H-46 a H-48 y corrección de trazabilidad.
- `tareas_pendientes.txt`: añadidas GOS-RV-024 a GOS-RV-027.
- `ChangesLogs.txt`: registrado este bloque de trabajo.
- `README.MD`: retirados enlaces/IDs históricos de recursos y añadido addendum de arquitectura vigente.
- `arquitectura_estructura_GOS.md`, expediente F-33 y auditoría de preparación: añadidas aclaraciones que sustituyen políticas obsoletas sobre Drive y dependencia del conector Google.
- `plan_de_trabajo_gos.md`: replanificación Gate 0 basada en hallazgos.
- No se modificó código funcional.

### Estado actualizado
- Gate 0: **EN CURSO — NO CERRADO**.
- Tareas correctivas derivadas de auditoría: GOS-RV-001 a GOS-RV-027, todas pendientes.
- CATORCEAVO: PARCIAL/DEFECTUOSO; requiere completar validaciones, expiración y criterios dinámicos.
- F-33: NO IMPLEMENTADO; sigue siendo el primer gate técnico.
- Pruebas automatizadas/mock/runtime: no ejecutadas; no hay harness GOS identificado.
- La falta de acceso directo de ChatGPT a Google no bloquea desarrollo ni pruebas mock; no se afirma ejecución runtime real.
- Drive oficial GOS permite respaldos/evidencias; CATALOG permanece read-only.

### Próximo paso
Continuar la trazabilidad requisito por requisito de las solicitudes originales y subrequisitos, revisar handlers/consumidores que aún no están cubiertos, y cerrar Gate 0 antes de implementar cambios funcionales. La siguiente pasada debe cubrir especialmente los flujos de recepción/fotografía, dashboard por rol, firmas, tiempos/horas extra, alertas, mapa/ubicaciones, y contratos de servicios externos.


## Continuidad — tercera pasada de Gate 0 (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de \`v1_work\`: \`a57d297922e5ed5cbbb20aafda3422dfa640c62a\`.
- HEAD de \`main\`: \`be1d051e85f2eb296171e88a5b08a6b9144b5dec\`.
- Comparación antes de este checkpoint: 174 commits adelante, 0 detrás.
- No se modificó \`main\`.

### Nuevos hallazgos H-49 a H-59
- H-49: la UI oculta el enlace administrativo, pero no valida rol al entrar a \`loadSection('admin')\`; la función se expone globalmente.
- H-50: la recepción muestra encuadre aprobado sin medirlo y confunde contraste con nitidez.
- H-51: capacidad de agenda usa cuatro por defecto y devuelve mínimo uno aunque todos estén indisponibles.
- H-52: solo se escribe timestamp de recepción; faltan inicio/pruebas/fin/abandono/entrega; métricas sustituyen duración faltante por 90 minutos; mezcla UTC/local.
- H-53: compensación de almuerzo reasigna/mueve órdenes sin comprobar intervalos reales, usa índices físicos y no recalcula la agenda completa.
- H-54: el centro UI no consume la tabla Notificaciones; los avisos persistidos no se leen y limpiar solo borra memoria local.
- H-55: parser no resuelve links cortos de Maps; ubicación existente no actualiza coordenadas/dirección/división.
- H-56: indisponibilidad permite fecha final anterior y no comprueba solapamientos/duplicados.
- H-57: clasificación de viajes ignora división y usa lista fija de ciudades.
- H-58: varias hojas carecen de ID propio; Log_Rendimiento reutiliza ID de la orden.
- H-59: firma de técnico se descarga antes de verificar contraseña.

### Tareas y documentos sincronizados
- Tareas correctivas añadidas hasta GOS-RV-038.
- \`auditoria_revalidacion_integral_2026-11-30.md\` consolidó H-49..H-59 y actualizó el estado de Gate 0.
- \`Auditoria.txt\` incluye H-49..H-59.
- \`tareas_pendientes.txt\` incluye GOS-RV-028..038.
- \`plan_de_trabajo_gos.md\` sincronizado con GOS-RV-001..038.
- \`ChangesLogs.txt\` registra la tercera pasada.
- Se corrigieron textos obsoletos en \`plan_de_trabajo_gos.md\`, \`arquitectura_estructura_GOS.md\`, investigación F-33, auditoría de preparación y tareas: no se requiere conector Google para desarrollar/mocks; Drive oficial GOS permite evidencias/respaldos; CATALOG read-only; BackupManager debe completarse, no eliminarse.
- \`README.MD\` fue sanitizado para retirar IDs/URLs históricos de recursos.
- No se modificó código funcional.

### Estado
- Gate 0: **EN CURSO — NO CERRADO**.
- Tareas GOS-RV-001..038: **PENDIENTES** de implementación y pruebas.
- F-33: **NO IMPLEMENTADO**; sigue siendo el primer gate técnico.
- Pruebas: no hay harness GOS identificado; no se han ejecutado pruebas mock ni runtime en esta sesión.
- No es necesario acceso directo ChatGPT-Google para desarrollar Apps Script ni pruebas mock. La prueba runtime se debe distinguir de las pruebas aisladas.
- \`main\` permanece intacta.

### Siguiente actividad
Continuar con los requisitos secundarios que aún requieren trazabilidad explícita: experiencia de recepción y firmas, dashboard y reportes por rol, horas extras, notificaciones, mapa y geolocalización, gestión de evidencias, portal de cliente y contrato read-only de CATALOG. Después cerrar la matriz de Gate 0 y comenzar F-33.


## Continuidad — cuarta pasada Gate 0: roles y propiedad de datos (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de \`v1_work\`: \`ae065bc438cfcea96e202365f8ed8e8c4a09acd0\`.
- HEAD de \`main\`: \`be1d051e85f2eb296171e88a5b08a6b9144b5dec\`.
- Comparación antes de este checkpoint: 211 commits adelante, 0 detrás.
- No se modificó \`main\`.

### Nuevos hallazgos H-60 a H-66
- H-60: la navegación muestra Agenda, Planificación, Reportes, Órdenes, Consulta Técnica, Clientes y Técnicos a todos los roles; solo oculta Administración y \`loadSection\` no verifica permiso.
- H-61: existe tensión entre el requisito original de impedir solicitudes directas y VEINTEAVO, que prohíbe revalidaciones por servicio y privilegia sesión/UI. Se documentó decisión pendiente; no inventar una solución incompatible.
- H-62: Agenda y Órdenes filtran por sector, no por técnico asignado; el técnico ve órdenes de compañeros. El Dashboard sí filtra por técnico.
- H-63: Asesor ve agenda y órdenes de todas las divisiones porque el filtro solo distingue técnico/no técnico.
- H-64: el formulario fija la división al sector del usuario; Jefe no puede crear cupos en cualquier división. RBAC bloquea toda edición fuera de su sector sin distinguir cupos creados por asesores de otras divisiones.
- H-65: alias de rol no normalizados; "Jefe de División" con tilde puede no recibir privilegios; "Supervisor" hereda permisos de Asesor aunque no figura en la matriz original.
- H-66: CRUD de usuarios, getUserRole, verifyPassword y changePassword de GOS_CORE usan \`getGpsPediaUsersSheet()\`, que abre la hoja Users de GPSpedia; login UI llama AUTH heredado. Esto implica escritura de usuarios desde GOS a GPSpedia y contradice CATALOG read-only y la propiedad de datos propia.

### Registros sincronizados
- Se añadieron GOS-RV-039 a GOS-RV-045 en \`tareas_pendientes.txt\`.
- \`Auditoria.txt\` registra H-60 a H-66.
- \`auditoria_revalidacion_integral_2026-11-30.md\` amplía la matriz y el estado hasta H-66.
- \`plan_de_trabajo_gos.md\` sincronizado hasta GOS-RV-045.
- \`ChangesLogs.txt\` registra la cuarta pasada.
- No se modificó código funcional.

### Estado de Gates
- Gate 0: **EN CURSO — NO CERRADO**.
- Hallazgos registrados: H-01 a H-66.
- Tareas correctivas: GOS-RV-001 a GOS-RV-045, todas pendientes; GOS-RV-040 requiere decisión de arquitectura.
- F-33: **NO IMPLEMENTADO**.
- No se han ejecutado pruebas automatizadas/mock/runtime; no se encontró harness GOS.
- No se requiere acceso directo de ChatGPT a Google para desarrollar Apps Script ni mocks.
- Drive oficial GOS permite documentos, evidencias y respaldos; GPSpedia/CATALOG es read-only.
- \`main\` permanece intacta.

### Próxima actividad
Completar la trazabilidad detallada de los subrequisitos restantes, especialmente el flujo de portal/QR, reporte de horas extra, métricas, historial por VIN, recepción/firmas y servicios CATALOG. Después consolidar la matriz Gate 0, revisar todas las tareas derivadas y comenzar F-33 con investigación/plan/pruebas mock, sin esperar acceso Google.


## Continuidad — quinta pasada Gate 0: portal, historial, métricas y backend (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de \`v1_work\`: \`0e2679a7d5d9953a19921515e6f8d8e5934cc4cc\`.
- HEAD de \`main\`: \`be1d051e85f2eb296171e88a5b08a6b9144b5dec\`.
- Comparación antes de este checkpoint: 240 commits adelante, 0 detrás.
- No se modificó \`main\`.

### Nuevos hallazgos H-67 a H-72
- H-67: el portal obtiene Firma Digital de OI, mientras la recepción guarda firmas en OT; posible firma vacía en el portal.
- H-68: el historial por VIN solo consulta OI y fotos; no incorpora OT ni dispositivos/seriales/IMEI/SIM.
- H-69: el reporte mensual de horas extra no se genera automáticamente el día primero y no actualiza un mes ya persistido.
- H-70: métricas administrativas mezclan años y no filtran por mes/tipo de trabajo; gráficos no cumplen comparaciones mensuales requeridas.
- H-71: duraciones, horarios, geocerca, rutas, alertas y capacidad siguen dispersos como constantes operativas.
- H-72: doPost aplica ScriptLock global de 10 segundos también a lecturas, generando contención entre usuarios.

### Tareas y documentos sincronizados
- Se añadieron GOS-RV-046 a GOS-RV-051.
- \`Auditoria.txt\` registra H-67 a H-72.
- \`tareas_pendientes.txt\` incluye GOS-RV-046..051.
- \`plan_de_trabajo_gos.md\` sincronizado con GOS-RV-001..051.
- \`auditoria_revalidacion_integral_2026-11-30.md\` actualizada con H-67..H-72 y el estado de 51 tareas.
- \`ChangesLogs.txt\` registra la quinta pasada.
- \`Instrucciones.md\` aclara que el ID oficial de Drive GOS se declara explícitamente en código/configuración; no se requiere conector Google para desarrollo o mocks.
- \`tareas_pendientes.txt\` y expedientes F-33/plan fueron corregidos para permitir archivos/evidencias/respaldo en Drive oficial GOS y no bloquear desarrollo por falta de acceso directo.

### Estado de Gate 0
- Gate 0: **EN CURSO — NO CERRADO**.
- Hallazgos acumulados: H-01 a H-72.
- Tareas correctivas: GOS-RV-001 a GOS-RV-051, pendientes de implementación/pruebas; GOS-RV-040 requiere decisión de arquitectura.
- F-33: **NO IMPLEMENTADO**.
- Código funcional modificado: ninguno.
- Pruebas automatizadas/mock/runtime: no ejecutadas; no se identificó harness GOS.
- La falta de conector ChatGPT-Google no bloquea Apps Script ni mocks.
- Drive oficial GOS permite respaldos/evidencias; GPSpedia/CATALOG permanece read-only.
- \`main\` intacta.

### Próxima actividad
Cerrar la trazabilidad de cada subrequisito restante y revisar el resto de los handlers/consumidores; luego consolidar matriz final Gate 0. Una vez cerrada, iniciar F-33 con investigación específica, diseño de IDs/relaciones, SchemaRegistry, FindOrCreate y harness mock. No esperar acceso directo de ChatGPT a Google para iniciar desarrollo.


## Continuidad — sexta pasada Gate 0: autenticación y configuración (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de \`v1_work\`: \`d24f1fcc7929109f790d7f09250309ada4b7beb7\`.
- HEAD de \`main\`: \`be1d051e85f2eb296171e88a5b08a6b9144b5dec\`.
- Comparación antes de este checkpoint: 260 commits adelante, 0 detrás.
- No se modificó \`main\`.

### Hallazgos nuevos H-73 a H-75
- H-73: \`handleChangePassword\` permite omitir contraseña actual y cambiar la de cualquier usuario conocido.
- H-74: el formulario de configuración modifica solo AppState y muestra éxito sin guardar en Spreadsheet; RootFolderId se presenta como editable.
- H-75: CONFIG prioriza Script Properties sobre IDs oficiales de código; se requiere fuente de verdad explícita en código, sin depender de acceso Google.

### Tareas actualizadas
- Se añadieron GOS-RV-052, GOS-RV-053 y GOS-RV-054.
- Tareas correctivas acumuladas: GOS-RV-001 a GOS-RV-054.
- Se amplió auditoria_revalidacion_integral_2026-11-30.md hasta H-75.
- Auditoria.txt registra H-73..H-75.
- plan_de_trabajo_gos.md y ChangesLogs.txt sincronizados.
- Se corrigió GOS-RV-043 para incluir al Desarrollador en la creación de cupos multi-división.

### Estado
- Gate 0: **EN CURSO — NO CERRADO**.
- Hallazgos acumulados: H-01 a H-75.
- Tareas: GOS-RV-001..054; todas pendientes, salvo GOS-RV-040 que requiere decisión de arquitectura.
- F-33: **NO IMPLEMENTADO**.
- Código funcional modificado: ninguno.
- Pruebas automatizadas/mock/runtime: no ejecutadas.
- No se requiere acceso directo ChatGPT-Google para desarrollar Apps Script ni pruebas mock.
- Drive oficial GOS permite evidencias y respaldos; GPSpedia/CATALOG es read-only.
- \`main\` permanece intacta.

### Siguiente actividad
Completar trazabilidad de los requisitos pendientes de los módulos de administración, clientes, técnicos, reportes, portal, consultas CATALOG y recepción; cerrar Gate 0 y luego iniciar F-33. El diseño/implementación de F-33 deberá usar los IDs oficiales ya definidos en código, sin depender de Script Properties desconocidas ni de conexión directa de ChatGPT a Google.


## Continuidad — séptima pasada Gate 0: integridad de clientes (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de \`v1_work\`: \`cd5031bd6b049bbbf2a16e772644afaf48cbb1ae\`.
- HEAD de \`main\`: \`be1d051e85f2eb296171e88a5b08a6b9144b5dec\`.
- Comparación antes de este checkpoint: 267 commits adelante, 0 detrás.
- No se modificó \`main\`.

### Hallazgo H-76
- \`handleCreateClient()\` no exige datos mínimos ni detecta duplicados; acepta una fila vacía o reintentos repetidos.
- Se añadió GOS-RV-055 para validación, claves de coincidencia, idempotencia e ID estable.

### Estado acumulado
- Hallazgos registrados: H-01 a H-76.
- Tareas correctivas: GOS-RV-001 a GOS-RV-055.
- Gate 0: **EN CURSO — NO CERRADO**.
- F-33: **NO IMPLEMENTADO**.
- Código funcional modificado: ninguno.
- Pruebas mock/runtime: no ejecutadas; no hay harness GOS identificado.
- No se requiere acceso directo de ChatGPT a Google para desarrollo Apps Script ni mocks.
- Drive oficial GOS permite documentos/evidencias/respaldos; CATALOG read-only.
- \`main\` permanece intacta.

### Próximo paso
Continuar inspección de handlers restantes y completar trazabilidad de cada requisito histórico. Priorizar contratos de clientes/técnicos, permisos por rol, portal/QR, consulta CATALOG, evidencias y respaldo. Al cerrar Gate 0, comenzar F-33 con IDs oficiales de código, SchemaRegistry, relaciones, FindOrCreate y pruebas mock.


## Continuidad — octava pasada Gate 0: F-42, F-43 y portal (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de \`v1_work\`: \`967134a09d7605506b2a8ce28099be8f72e24fe7\`.
- HEAD de \`main\`: \`be1d051e85f2eb296171e88a5b08a6b9144b5dec\`.
- Comparación antes de este checkpoint: 299 commits adelante, 0 detrás.
- No se modificó \`main\`.

### Nuevos hallazgos H-78 a H-81
- H-78: no hay ciclo de vida de materiales/dispositivos por OT; existen campos puntuales de IMEI/SIM, pero no movimientos/estados ni prevención de doble instalación.
- H-79: F-43 no está implementado; no hay getUserMedia, lector QR ni OCR; solo selector de archivos y compresión canvas.
- H-80: el portal expone Observaciones internas de OI como "Observaciones Autorizadas", sin campo público separado.
- H-81: el token del portal no tiene revocación/regeneración/expiración.

### Tareas y ajustes
- Se añadieron GOS-RV-056 a GOS-RV-059.
- \`Auditoria.txt\` y \`tareas_pendientes.txt\` actualizados.
- \`plan_de_trabajo_gos.md\` sincronizado hasta GOS-RV-059.
- \`auditoria_revalidacion_integral_2026-11-30.md\` actualizada hasta H-81 y 59 tareas.
- Se amplió GOS-RV-017 con noindex/nofollow en la página final del portal.
- Se refinó GOS-RV-032 para considerar retraso, almuerzo y traslados; GOS-RV-006 para idempotencia de estados; GOS-RV-007 para asignación manual y automática.
- \`ChangesLogs.txt\` registra la octava pasada.
- No se modificó código funcional.

### Estado de Gate 0
- Gate 0: **EN CURSO — NO CERRADO**.
- Hallazgos acumulados: H-01 a H-81.
- Tareas correctivas: GOS-RV-001 a GOS-RV-059.
- F-33: **NO IMPLEMENTADO**.
- Código funcional modificado: ninguno.
- Pruebas mock/runtime: no ejecutadas; no se encontró harness GOS.
- No se requiere acceso directo ChatGPT-Google para desarrollar Apps Script ni mocks.
- Drive oficial GOS permite evidencias y respaldos; GPSpedia/CATALOG read-only.
- \`main\` permanece intacta.

### Próxima actividad
Completar trazabilidad de F-34 a F-44 y requisitos históricos pendientes, consolidar el mapa requisito → archivo/handler → consumidor → prueba, y cerrar Gate 0. Luego iniciar F-33 con IDs oficiales, esquema declarativo, relaciones, migraciones y harness mock.


## Continuidad — matriz de trazabilidad histórica creada (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de \`v1_work\`: \`37292bb2d86cbfc0a98b331e1e722f5f597f1588\`.
- HEAD de \`main\`: \`be1d051e85f2eb296171e88a5b08a6b9144b5dec\`.
- Comparación antes de este checkpoint: 308 commits adelante, 0 detrás.
- No se modificó \`main\`.

### Nuevo artefacto
- Se creó \`matriz_trazabilidad_revalidacion_GOS_2026-11-30.md\`.
- La matriz enlaza PRIMERO–VEINTICINCOAVO, A-01–A-30 y F-31–F-44 con estado revalidado, archivos/handlers, hallazgos y tareas correctivas.
- Se incorporó referencia en \`Auditoria.txt\`, \`auditoria_revalidacion_integral_2026-11-30.md\`, \`plan_de_trabajo_gos.md\` y \`ChangesLogs.txt\`.
- La matriz es una primera versión; requiere cierre por subrequisito y evidencia de prueba.

### Estado
- Gate 0: **EN CURSO — NO CERRADO**.
- Hallazgos: H-01 a H-81.
- Tareas correctivas: GOS-RV-001 a GOS-RV-059.
- F-33: **NO IMPLEMENTADO**.
- Código funcional: sin cambios; solo documentación/auditoría.
- Pruebas automatizadas/mock/runtime: no ejecutadas.
- \`main\` permanece intacta; \`v1_work\` 308 commits adelante y 0 detrás antes de este checkpoint.

### Próxima actividad
Continuar cerrando subrequisitos no cubiertos por la matriz, revisar que cada tarea histórica tenga evidencia verificable y completar el mapa requisito→handler→consumidor→prueba. Después cerrar Gate 0 y comenzar F-33.


## Continuidad — novena pasada Gate 0: checklist y despacho (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de \`v1_work\`: \`24c911c4cee8922481d81646a24b26fcc244debb\`.
- HEAD de \`main\`: \`be1d051e85f2eb296171e88a5b08a6b9144b5dec\`.
- Comparación antes de este checkpoint: 322 commits adelante, 0 detrás.
- No se modificó \`main\`.

### Hallazgos H-82 y H-83
- H-82: no hay checklist técnico versionado por OT; solo checklist fotográfico/calidad. GOS-RV-060.
- H-83: Dashboard y Agenda no forman una consola unificada por estados, filtros y acciones contextuales. GOS-RV-061.

### Trazabilidad
- Matriz \`matriz_trazabilidad_revalidacion_GOS_2026-11-30.md\` ampliada con A-01..A-30 y F-31..F-44.
- F-37 corregido para señalar GOS-RV-060; F-34 vinculado a GOS-RV-061.
- \`ChangesLogs.txt\` registra la novena pasada.
- Tareas correctivas acumuladas: GOS-RV-001 a GOS-RV-061.
- Hallazgos acumulados: H-01 a H-83.

### Estado
- Gate 0: **EN CURSO — NO CERRADO**.
- F-33: **NO IMPLEMENTADO**.
- Código funcional modificado: ninguno.
- Pruebas mock/runtime: no ejecutadas.
- No se requiere acceso directo ChatGPT-Google para desarrollar Apps Script ni mocks.
- Drive oficial GOS permite documentos/evidencias/respaldos; CATALOG read-only.
- \`main\` intacta; \`v1_work\` 322 commits adelante y 0 detrás antes de este checkpoint.

### Próxima actividad
Completar la revalidación de requisitos restantes y verificar consistencia de toda la matriz; luego cerrar Gate 0 y comenzar F-33 con investigación/diseño/pruebas mock.


## Continuidad — novena pasada Gate 0: trazabilidad operativa F-34 a F-44 (2026-11-30)

### Estado Git antes de este checkpoint
- HEAD de `v1_work`: `e239d7bd2d5204e65194027c52733c8da44a99ff`.
- HEAD de `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Comparación: `v1_work` está 323 commits adelante y 0 detrás de `main`.
- No se modificó `main`.

### Documentación y alcance revisados
- Se consultaron nuevamente `Instrucciones.md`, `README.MD`, `tareas_pendientes.txt`, `checkpoint.md`, `Auditoria.txt`, `ChangesLogs.txt`, `plan_de_trabajo_gos.md`, `Instrucciones.txt`, `arquitectura_estructura_GOS.md`, la auditoría de preparación F-33, la investigación FSM y la matriz de trazabilidad.
- Se inspeccionó el árbol completo (94 archivos). No se encontró suite de pruebas, `package.json`, workflow CI, manifiesto Apps Script de GOS ni archivo/lista Beta identificable.
- El registro histórico ya contiene H-82/GOS-RV-060 (checklist técnico versionado) y H-83/GOS-RV-061 (consola unificada de despacho); no se duplicaron.
- La matriz `matriz_trazabilidad_revalidacion_GOS_2026-11-30.md` se amplió con el mapa detallado de F-34 a F-44: archivo/handler, consumidor real, brecha, tareas y pruebas de aceptación.
- El QR actual usa un generador externo y transmite la URL con token; se vinculó con GOS-RV-017, sin crear una tarea duplicada.
- Se confirmó que `handleSendNotification` escribe `Notificaciones`, mientras la UI calcula alertas desde `getOrders` y no lee la hoja persistida.

### Estado de F-34 a F-44
- F-34: parcial; Dashboard y Agenda siguen separados, sin consola unificada — H-83 / GOS-RV-061.
- F-35: defectuoso; asignación no aplica elegibilidad/score correctamente — GOS-RV-007.
- F-36: parcial; historial sin ID/idempotencia y sin timeline visible — GOS-RV-006, 037.
- F-37: no implementado; checklist fotográfico no sustituye checklist técnico versionado — H-82 / GOS-RV-060.
- F-38: parcial; historial VIN no integra OT ni ciclo de dispositivo — GOS-RV-047, 056.
- F-39: parcial; falta separación consistente de tiempos por etapa — GOS-RV-031, 032, 048, 049.
- F-40: defectuoso; ubicación no contextual y unidades mezcladas — GOS-RV-009.
- F-41: parcial; la UI no consume la tabla Notificaciones — GOS-RV-033.
- F-42: no implementado; falta ciclo de materiales/dispositivos por OT — GOS-RV-056.
- F-43: no implementado para cámara/lector/OCR; solo selector de archivos y QR externo — GOS-RV-017, 057.
- F-44: parcial/riesgo alto; URL, token, datos públicos, observaciones y privacidad — GOS-RV-003, 017, 058, 059.

### Estado de Gate 0
- Hallazgos acumulados: H-01 a H-83.
- Tareas correctivas: GOS-RV-001 a GOS-RV-061.
- Gate 0: **EN CURSO — NO CERRADO**.
- F-33: **NO IMPLEMENTADO; no iniciar hasta completar la auditoría histórica y cerrar Gate 0**.
- Código funcional modificado: ninguno.
- Pruebas ejecutadas en esta pasada: ninguna; revisión estática únicamente.
- No se modificó `main`.

### Próximo paso
Completar evidencia y trazabilidad por subrequisito de PRIMERO–VEINTICINCOAVO y A-01–A-30, cotejando cada afirmación histórica con el consumidor real y una prueba de aceptación reproducible. Después cerrar Gate 0 y comenzar F-33 con SchemaRegistry, IDs, relaciones, FindOrCreate, migraciones e harness mock.


## Continuidad — décima pasada Gate 0: investigación FSM (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de \`v1_work\`: \`cb074b5ec0cea88d0e718b9bb5c465158bbc2598\`.
- HEAD de \`main\`: \`be1d051e85f2eb296171e88a5b08a6b9144b5dec\`.
- Comparación antes de este checkpoint: 334 commits adelante, 0 detrás.
- No se modificó \`main\`.

### Hallazgo H-84
- El benchmark funcional de Salesforce Field Service, Dynamics 365, ServiceTitan, Jobber, Odoo y ERPNext está documentado.
- Faltan muestra comparable de reseñas comerciales actuales y verificación de precios/planes/ediciones. F-31 sigue PARCIAL.
- Se creó GOS-RV-062.

### Documentación corregida
- \`plan_investigacion_funciones_FSM_GOS_2026-11-30.md\`: política actual de Drive oficial GOS permitido y CATALOG read-only.
- \`Auditoria.txt\`: las afirmaciones históricas de prohibición general de Drive GOS quedaron marcadas como supersedidas.
- \`matriz_trazabilidad_revalidacion_GOS_2026-11-30.md\`: F-31 actualizado con GOS-RV-062.
- \`ChangesLogs.txt\`: décima pasada registrada.

### Estado
- Gate 0: **EN CURSO — NO CERRADO**.
- Hallazgos: H-01 a H-84.
- Tareas correctivas: GOS-RV-001 a GOS-RV-062.
- F-33: **NO IMPLEMENTADO**.
- Código funcional: sin cambios; solo documentación/auditoría.
- Pruebas mock/runtime: no ejecutadas.
- No se requiere acceso directo ChatGPT-Google para desarrollo Apps Script ni mocks.
- Drive oficial GOS permite evidencias/respaldos; GPSpedia/CATALOG read-only.
- \`main\` intacta.

### Próxima actividad
Completar verificación de subrequisitos restantes y comprobar consistencia entre matriz, auditoría y tareas. Luego cerrar Gate 0 y empezar F-33 con SchemaRegistry, IDs, relaciones, migraciones, FindOrCreate y harness mock.


## Continuidad — undécima pasada Gate 0: estado terminal de geocerca (2026-11-30)

### Estado Git previo a este checkpoint
- HEAD de `v1_work`: `e4b4ea501ab2358954b31fad829e5ba7291bf60a`.
- HEAD de `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Comparación: `v1_work` está 344 commits adelante y 0 detrás de `main`.
- No se modificó `main`.

### Hallazgo y trazabilidad
- H-86 confirma que la finalización automática por geocerca establece `Instalación completada`, pero la UI solo limpia `activeOrder` y Wake Lock con `Finalizada`/`Cancelada`, mientras el backend registra métricas solo para `Finalizada`.
- H-86 y GOS-RV-064 ya están registrados en `auditoria_revalidacion_integral_2026-11-30.md`, `Auditoria.txt` y `tareas_pendientes.txt`; esta actualización los sincroniza con matriz, plan, changelog y checkpoint.
- GOS-RV-064 exige transición terminal coherente, registro único de métricas/historial, limpieza de orden activa y liberación de Wake Lock.
- No se modificó código funcional.

### Estado de Gate 0
- Hallazgos acumulados: H-01 a H-86.
- Tareas correctivas: GOS-RV-001 a GOS-RV-064.
- Gate 0: **EN CURSO — NO CERRADO**.
- F-33: **NO IMPLEMENTADO**.
- Pruebas: ninguna ejecutada; revisión estática y documental.
- No existe harness GOS ni lista/archivo Beta identificable en el árbol revisado.
- `main` permanece intacta.

### Próximo paso
Completar la consistencia de la matriz y el plan con H-85/H-86 y GOS-RV-063/064; después continuar la auditoría por subrequisito histórico PRIMERO–VEINTICINCOAVO y A-01–A-30. No iniciar F-33 hasta cerrar Gate 0 con evidencia verificable.


## Continuidad — duodécima pasada Gate 0: resolución de contradicción geocerca/entrega (2026-11-30)

### Estado Git previo
- HEAD de `v1_work`: `57efa96058c05a63851620ca78f762d9e07213de`.
- HEAD de `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Comparación: 345 commits adelante, 0 detrás.
- `main` no se modifica.

### Decisión basada en requisitos
- El requisito ONCEAVI ordena cambiar a `Instalación completada` al abandonar el sitio tras pruebas con monitoreo y guardar evento, fecha, hora, ubicación y notificar dashboards.
- El requisito de firma digital separa la recepción preinstalación de la firma/confirmación postinstalación al entregar el vehículo.
- Por tanto, `Instalación completada` es hito de ejecución técnica, no estado terminal administrativo. `Finalizada` solo después de entrega y firma. `Cancelada` es independiente.
- La orden debe seguir visible y pendiente de entrega, pero no debe continuar como objetivo de seguimiento GPS ni mantener Wake Lock por una instalación ya completada. El contexto activeOrder debe limitarse a estados que realmente requieren seguimiento.

### Corrección de auditoría
- H-86/GOS-RV-064 se corrige: defecto frontend de ciclo de seguimiento y rehidratación; se retira la falsa afirmación de que backend solo registra métricas en `Finalizada`.
- Se confirmó que `handleUpdateOrderStatus` llama a `handleLogPerformance` y `handleLunchAndRescheduling` en ambos estados; H-87/GOS-RV-065 registra riesgo de duplicación en secuencia instalación→entrega.
- H-88/GOS-RV-066 registra que Historial_Estados no recibe lat/lng como snapshot del evento automático y que watchPosition puede disparar llamadas repetidas antes de la primera respuesta.
- Referencias estáticas observadas: `main.js` checkArrivalStatus aprox. L357, markStatus L403, selección activeTechJob L3203; `gos-core.js` handleUpdateOrderStatus L320 y condición de métricas L382.

### Registros actualizados
- `Instrucciones.txt`: solicitud original de resolución registrada.
- `Auditoria.txt` y auditoría integral: H-86 corregido; H-87/H-88 añadidos.
- `tareas_pendientes.txt`: GOS-RV-064 reformulada; GOS-RV-065 y 066 añadidas.
- Matriz F-40, plan, changelog y este checkpoint sincronizados.
- Hallazgos acumulados: H-01..H-88.
- Tareas correctivas: GOS-RV-001..GOS-RV-066.

### Pruebas y alcance
- Inspección estática de `Instrucciones.txt`, `main.js`, `services/gos/gos-core.js`, `README.MD` y registros de auditoría.
- No se ejecutaron pruebas unitarias/mock/runtime ni Apps Script/Google Sheets.
- No se modificó código funcional.
- Gate 0 continúa abierto; F-33 no se inicia.

### Siguiente paso
Continuar la auditoría histórica por subrequisito y revisar H-41/GOS-RV-006/037 junto con H-87/H-88 para fijar la máquina de estados, idempotencia, ubicación de eventos y el hito único de métricas por tipo de trabajo. Solo después se podrá cerrar Gate 0 y comenzar F-33.


## Corrección de consistencia documental posterior al commit f719f224 (2026-11-30)
- Se detectó y corrigió una frase heredada en el plan que todavía describía GOS-RV-064 como cierre terminal, y el resumen de tareas 064 como aceptación vigente.
- El plan ahora declara explícitamente la aceptación anterior supersedida y sincroniza H-01..H-88 / GOS-RV-001..066.
- La entrada histórica original de GOS-RV-064 se conserva, pero marcada como no ejecutable; la reformulación siguiente es la aceptación vigente.
- No se modificó código. Pruebas: consistencia textual/documental; no runtime.
- Commit anterior: `f719f224c8f2d5a913707d336381b2f43685f0f7`.
- Siguiente paso: continuar auditoría histórica H-41 y trazabilidad de subrequisitos; Gate 0 sigue abierto.

## Continuidad — decimotercera pasada Gate 0: máquina de estados y cierre de entrega (2026-11-30)

### Estado Git verificado
- Repositorio: infogpstech/GPS_operaciones.
- Rama de trabajo: v1_work.
- HEAD verificado al iniciar esta pasada: e1734d965cd20d37657fcd86edc6ae9b0ca786c4.
- main: be1d051e85f2eb296171e88a5b08a6b9144b5dec.
- Comparación main...v1_work después del commit documental de auditoría 0c043ba7261998c991c6e1bdb32e7b47d005e30f: 348 commits adelante, 0 detrás.
- main no fue modificada. La API de GitHub informa que la protección de rama está deshabilitada tanto para v1_work como para main (protected=false); se respeta la instrucción de no modificar main y no se alteró configuración de ramas.

### Documentación consultada y contraste
- Instrucciones.md: normativa y protocolo de auditoría.
- README.MD, checkpoint.md, plan_de_trabajo_gos.md, tareas_pendientes.txt, Auditoria.txt, Instrucciones.txt y ChangesLogs.txt: consultados para continuidad, reglas, hallazgos y tareas.
- auditoria_revalidacion_integral_2026-11-30.md y matriz_trazabilidad_revalidacion_GOS_2026-11-30.md: consultados en las secciones H-41, H-67, H-87, H-88 y tareas vinculadas.
- Código inspeccionado: services/gos/gos-core.js y main.js; handlers de estado, recepción, OT, historial, métricas, geocerca y formulario de entrega.
- El árbol no identifica una lista de pruebas Beta ni harness reproducible; la limitación se conserva como pendiente.

### Hallazgos confirmados
- H-41: handleUpdateOrderStatus escribe el estado antes de intentar guardar Historial_Estados; el error de bitácora se captura y la operación puede responder éxito. No hay máquina de estados, validación de actor/precondiciones ni idempotencia.
- GOS-RV-006: se amplió para exigir validación backend de transiciones, evento único, integridad OI/OT/recepción y precondiciones de Finalizada.
- GOS-RV-037: se amplió para proteger consumidores posicionales del historial; handleGetOvertimeReport lee columnas por índices fijos row[0], row[1], row[2] y row[4]. Log_Rendimiento usa el ID de OI como ID de fila, sin identidad propia de evento.
- H-87/GOS-RV-065: se mantiene riesgo de duplicación de rendimiento y reajuste entre Instalación completada y Finalizada.
- H-88/GOS-RV-066: se mantiene ausencia de snapshot de coordenadas e idempotencia del evento de geocerca.
- H-89/GOS-RV-067 (nuevo): la lista de órdenes permite Finalizada desde En Camino, Llegó y Vehículo recibido; backend no exige firma/confirmación. El formulario de entrega escribe firmaDigital en Ordenes, mientras Firma_Cliente_Entrega/FechaHora_Entrega declaradas en OT no tienen escritura identificada.
- Corrección de H-67/GOS-RV-046: las firmas de recepción se guardan en OT; la firma del flujo de entrega se guarda actualmente en OI. GOS-RV-046 debe distinguir los tipos de firma y su fuente canónica.

### Respaldos previos a la actualización documental
Se conservaron los blobs originales de GitHub (commit padre e1734d965cd20d37657fcd86edc6ae9b0ca786c4) para reversión:
- Instrucciones.txt: a35a1b04bdaaf8fedb57640b9f0db8d9dde78643
- Auditoria.txt: 269add6cbded03e57a935ad552e446cdc082ec07
- auditoria_revalidacion_integral_2026-11-30.md: 227f2e3c14b555792433557c60a269358b2bad96
- tareas_pendientes.txt: 356757bc1ef1dff4da6632b74ad0f7644eef7c3b
- matriz_trazabilidad_revalidacion_GOS_2026-11-30.md: 4d509c0b86cdee77499ff25bfde049966297ffa8
- plan_de_trabajo_gos.md: 06dad21c9a6a7ae9ebb2426a3342370abc7987ff
- checkpoint.md: 1eadd5121d49f709e74a823014b2e7bac8d8e413
- ChangesLogs.txt: c0b3d83ebfd3faa970c9be0fc0d78ff828353536

### Alcance, pruebas y estado
- Solo documentación y auditoría; no se modificó código funcional.
- Pruebas ejecutadas: inspección estática y comparación documental. No se ejecutaron pruebas unitarias, mock, runtime, Apps Script, Google Sheets ni concurrencia.
- Hallazgos acumulados: H-01 a H-89.
- Tareas correctivas: GOS-RV-001 a GOS-RV-067.
- Gate 0 continúa abierto; F-33 no se inicia.

### Siguiente paso exacto
Continuar la revisión de todos los consumidores de Historial_Estados y Log_Rendimiento, definir la matriz canónica de estados/transiciones por tipo de trabajo y terminar la trazabilidad de las firmas OI/OT y el portal. Después revisar la consistencia de H-41/H-67/H-87/H-88/H-89 con las tareas 006/037/046/065/066/067. No modificar código funcional hasta completar Gate 0.


### Precisión del checkpoint y verificación de rama
- El SHA e1734d965cd20d37657fcd86edc6ae9b0ca786c4 corresponde al HEAD de partida de esta pasada, no al commit generado durante ella.
- Commit de auditoría generado: 0c043ba7261998c991c6e1bdb32e7b47d005e30f.
- La comparación posterior a ese commit confirmó 348 commits adelante y 0 detrás respecto de main.
- GitHub informa protected=false y protección deshabilitada para main y v1_work. La instrucción operativa de no modificar main se mantiene; no se alteró la configuración de ramas.

### Hallazgo adicional de integridad del repositorio — H-90
- La API de GitHub devuelve main protected=false, protection.enabled=false y checks requeridos desactivados; v1_work tampoco está protegida.
- Se creó GOS-RV-068 para configurar protección server-side de main, sin alterar su contenido. No se cambió ninguna configuración de ramas en esta actividad.
- Hallazgos acumulados tras esta revisión: H-01 a H-90. Tareas correctivas: GOS-RV-001 a GOS-RV-068.

## Continuidad — matriz FSM OI/OT y reconciliación (2026-11-30)
- Verificados nuevamente documentos normativos y continuidad, así como handlers de estado, creación OT, lista de órdenes y formulario de entrega.
- Se observa la diferencia de ciclo: handleUpdateOrderStatus escribe el estado en Ordenes (OI); creación de OT registra estado Recepción en Ordenes_Trabajo y cambia OI a Vehículo recibido. No se encontró FSM aprobada y exhaustiva que separe ciclos y precondiciones por tipo de trabajo.
- H-91/GOS-RV-069 creado. Se generó matriz FSM documental como borrador, no aprobado: matriz_estados_GOS_Gate0_2026-11-30.md.
- Hallazgos acumulados H-01 a H-91; tareas GOS-RV-001 a GOS-RV-069.
- No se modificó código funcional. Gate 0 abierto; F-33 no iniciado.
- Siguiente paso: inventariar consumidores de estado en dashboard/portal/agenda/geocerca/recepción, métricas, horas extra y cancelación; reconciliar todos los tipos de trabajo y excepciones con requisitos históricos, ampliar pruebas de aceptación.


## Continuidad — revalidación de consumidores OI/OT (2026-11-30)
- Reinspeccionados en vivo branch v1_work: handleUpdateOrderStatus, handleCreateOT, handleGetOrders, handleGetClientPortalData, renderOrdersModule, markStatus y portal operativo.
- H-92/GOS-RV-070: enlace QR/portal generado desde main.js apunta a origin + /portal.html; portal operativo está en Interfaces/HTML/portal.html y portal raíz es stub. Verificar despliegues y rutas.
- H-93/GOS-RV-071: handleUpdateOrderStatus escribe estado recibido sin FSM/rol/precondición observables en el handler; complementar H-89/H-91.
- H-94/GOS-RV-072: handleCreateOT incrementa contador y registra OT; no se observó lock/idempotencia en el bloque inspeccionado. Verificar cardinalidad, concurrencia y reintentos.
- Conteo de hallazgos/tareas se incrementa a H-94 y GOS-RV-072. Gate 0 abierto; sin cambios funcionales ni pruebas runtime.
- Próximo paso: inventario de consumidores restantes y reconciliación de requisitos históricos, no implementación.


## Continuidad — geocerca y evidencia de entrega (2026-11-30)
- H-95/GOS-RV-073: la función checkArrivalStatus cambia a Instalación completada al detectar salida de área durante estado de pruebas; investigar como evento inferido, sin evidencia estructurada de pruebas aprobadas.
- H-96/GOS-RV-074: UI de cierre envía firmaDigital/fechaInstalacion al handler OI; en el handler inspeccionado persiste en Ordenes, no se evidenció escritura en campos de firma/fecha de entrega OT, complementando H-89.
- Hallazgos H-96 y tareas GOS-RV-074 acumulados; Gate 0 abierto, sin cambios funcionales ni pruebas runtime.
- Próxima actividad: auditar dashboard/agenda, filtros de estados, consumidores de reportes y excepciones de flujo, documentar discrepancias.


## Continuidad — métrica de cierre versus hito técnico (2026-11-30)
- H-97/GOS-RV-075: renderDashboardModule agrupa Instalación completada y Finalizada bajo el conteo "Completadas"; no distingue pendiente de entrega/cierre administrativo.
- Tarea pendiente: reconciliar métricas en dashboard, agenda, reportes y backend con los hitos acordados. Gate 0 permanece abierto; sin implementación funcional.


## Continuidad de sesión — Gate 0 iniciado (2026-11-30)
- Verificación actual de GitHub: HEAD v1_work `ef1a21c21711d2f5060774f9b4e093204f982a78`; main `be1d051e85f2eb296171e88a5b08a6b9144b5dec`; v1_work 369 commits adelante y 0 atrás.
- main no se modificó. No se realizaron cambios de código.
- Se reanudó auditoría estática de dashboard, órdenes, estados, historial, métricas, OT y geocerca.
- Evidencia parcial: dashboard agrupa Instalación completada y Finalizada; acción genérica de Finalizar aparece en lista desde varios estados previos; handler de estado OI no evidencia FSM integral; escritura del historial es capturada y no garantiza atomicidad; métricas y reajuste se invocan en ambos hitos; Log_Rendimiento agrega registros sin idempotencia visible en el bloque inspeccionado.
- Estos puntos se relacionan con H-89/H-91/H-93/H-95/H-96/H-97 y GOS-RV-067/069/071/073/074/075, no se duplican como nuevos hallazgos.
- Gate 0 sigue abierto. La lectura documental de esta sesión y la revalidación integral de consumidores no han concluido; no se declara avance certificado ni se ejecutaron pruebas runtime.
- Siguiente paso: terminar lectura documental normativa e inspeccionar consumidores restantes de Agenda, Reportes, horas extras, eventos, portal, filtros y tipos de trabajo; reconciliar contra FSM y requisitos históricos.


## Revalidación Gate 0 — continuación 2026-11-30 (estática, no certificada)
- Rama comprobada: v1_work; commit documental anterior 007255e4898b5674a3b39a2e85de7d961bc5ec14. main se mantiene fuera de modificaciones.
- Revalidación preliminar de consumidores: dashboard, renderizador de agenda, reportes operativos, horas extras, recepción de vehículo, generación OT y registro de rendimiento.
- Dashboard semanal: agrupa estados 'Finalizada' e 'Instalación completada' como completadas; la clasificación de hitos administrativos y técnicos sigue pendiente de reconciliación FSM.
- Orders UI: acción genérica 'Finalizar' disponible en estados 'En Camino', 'Llegó' y 'Vehículo recibido'; requiere verificar flujo OI/OT y entrega, no se aprueba aún.
- handleUpdateOrderStatus: escritura del estado principal precede al intento de Historial_Estados, que se captura en catch; no se observa atomicidad garantizada.
- Al marcar Finalizada o Instalación completada, se ejecutan reprogramación de almuerzo y registro de rendimiento; revisar duplicación de efectos y disparadores.
- handleSaveVehicleReception: crea registro de recepción, actualiza OI y opcionalmente OT mediante escrituras separadas; fallo parcial/consistencia pendiente.
- handleCreateOT: incrementa numeración y crea OT, y posteriormente cambia estado OI; se observa chequeo de OT existente por OI, pero se debe probar idempotencia y concurrencia en casos de carrera.
- Horas extras: cálculo deriva eventos del historial; contempla estados iniciales/fin, reglas de ventanas horarias y sector; el reporte mensual persiste una copia, con comprobación de mes existente. Requiere validación temporal, eventos múltiples y registros incompletos.
- Motores agenda.js, planificacion.js y reportes.js están vacíos (2 líneas cada uno); no evidencia de extracción funcional de la lógica.
- Evidencia exclusivamente estática. No se ejecutó entorno Apps Script, prueba real de Sheets/LockService, ni suite runtime; no asignar PASS.
- Gate 0 sigue abierto; no iniciar implementación funcional.


## Revalidación adicional de Agenda, Portal y horas extras — 2026-11-30 (estática)
- Agenda: renderAgendaModule construye pestañas de sector para roles no técnicos; técnico se fuerza a su sector, pero lista de roles técnicos no incluye técnico exterior y aliases/acento. Reconciliar con H-46, H-62, H-63 y RBAC antes de cambios. La Agenda filtra órdenes por sector en la vista y conserva polling/cache; la vista y sus permisos deben contrastarse con controles backend, no solo UI.
- Agenda: semana visible se construye desde fecha actual + 8 días; día y fecha se comparan con ISO mediante toISOString (UTC), revisar discrepancias de zona local; reservas/borradores, domingos y slots extraordinarios necesitan casos límite.
- Portal: revalidada la ruta getClientPortalData; el token se coteja contra Ordenes, pero la carga expone observaciones de la OI y el portal las rotula como observaciones autorizadas. Reconfirmación de H-80/GOS-RV-058; campo interno/publico debe separarse.
- Portal: data de vehículos, usuarios, fotos y observaciones se interpolan en innerHTML en el portal operativo; confirma riesgo XSS de H-25/H-31/A-13, requiere escape contextual o DOM seguro, y pruebas payloads.
- Portal QR: renderDigitalReceipt compone URL con origin + /portal.html, envía URL con token a api.qrserver.com para generar QR. Reconfirmación de H-92/GOS-RV-070 (ruta/subdirectorio) y exposición a proveedor externo; investigar generación local, token lifecycle y no exponer tokens en logs/consultas.
- Horas extra: handleGetOvertimeReport consume Historial_Estados por índices de fila (OI_ID row[2], estado row[4]), selecciona primer inicio y último fin según orden de filas, usa parseDateTime y splitRangeByDays, además de límites diarios. Puede producir resultados sensibles a orden, timezone, eventos incompletos/repetidos y a que Instalación completada y Finalizada ambos se consideren fin; confirmar H-41/GOS-RV-037 y H-87/H-97. El reporte se guarda con comprobación mensual no protegida por lock y retorna cálculo incluso si ya existe una persistencia previa, lo que requiere reconciliar consistencia/idempotencia.
- No se agregan IDs de hallazgo duplicados; esta evidencia revalida y amplía H-25/H-31/H-80/H-92/H-97 y GOS-RV-003/017/037/058/059/070/075.
- Motores de negocio AgendaEngine, PlanificacionEngine y ReportesEngine: inspección de archivo confirma exportación stub (solo name), no funcionalidad; matriz trazabilidad ya los identifica como no implementados.
- Evidencia estática, sin ejecución en Apps Script, navegador autenticado o Sheets real. Gate 0 permanece abierto.


## Continuidad — recuperación y diseño de servicios GOS (2026-11-30)

### Estado Git verificado antes de esta actividad
- Repositorio: infogpstech/GPS_operaciones.
- Rama de trabajo: v1_work.
- HEAD inicial de esta actividad: 057b1ad7446242db25c1bc306262566b7adac6d8.
- main: be1d051e85f2eb296171e88a5b08a6b9144b5dec.
- Comparación: v1_work 372 commits adelante y 0 detrás.
- main reporta protected=false; no se modificó ni se intentará modificar.
- No se encontró un archivo independiente pruebas_beta.md/lista_pruebas_beta.md ni un directorio de pruebas en el árbol auditado. La ausencia se registra como pendiente de harness, no como prueba aprobada.

### Documentos consultados y evidencia
- Instrucciones.md: SHA ee1b0fcd6376c302b34db5c75f6bf800c73d2708; normativa revisada.
- README.MD: SHA 39767e7f6d37d759970e7ad8095df17be9777581; nombre real en mayúsculas.
- tareas_pendientes.txt: SHA b2808abd9f4bc62a232129b5f0289610ee7f1eef; 1,114 líneas, revisadas secciones Gate 0, F-33 y GOS-RV-045/GOS-RV-016.
- checkpoint.md: SHA 49b749a4e5c3f6b7d1c20fc3ed77642586de219c; se revisaron el estado acumulado y la última continuidad.
- plan_de_trabajo_gos.md: SHA 11236292fd35fb798a10de3838526c20d0eaa42c; secuencia Gate 0 → F-33.
- Auditoria.txt: SHA 2ded4f9fc647a37ecee335253777e693a7e13a11; H-66, propuesta de ocho dominios y auditorías recientes.
- Instrucciones.txt: SHA ce17e49b34aab7b70d1ab7e5d467c91a0af3bf11; 5,521 líneas. Se inspeccionaron las secciones históricas de microservicios, independencia GOS/CATALOG y las solicitudes recientes; no se certifica relectura exhaustiva de todo el histórico en esta pasada.
- arquitectura_estructura_GOS.md: SHA 13a2b87179de4990b34a35b1e83f281e27b07d10.
- ChangesLogs.txt: SHA d7ff853995d3767eb4f79d8ccc5139d207d644a2.
- auditoria_revalidacion_integral_2026-11-30.md: SHA 4e25753bc4bfeaae658d3532b6442536dbd80701.
- matriz_trazabilidad_revalidacion_GOS_2026-11-30.md: SHA 9bb530f0c4ffce5572efca6ba8e06fbfe82daf78.
- investigacion_F33_esquema_declarativo_2026-11-30.md: SHA 9f9b43b10f42e135e5e7a54d2a28f1d2bd341867.
- investigacion_referencias_FSM_2026-11-30.md: SHA df1ab08487d77f96d7748598a191d3163e440ed3.
- plantilla_investigacion_implementacion.md: SHA 5092d2f31ec053654e14b53d4b864e050a4d76c8.
- Se consultaron también services/gos/gos-core.js, services/gos/despachador.js, services/GPSpedia/catalog.js, Utilidades/api-config.js, main.js, portal operativo, index.html y service-worker.js.

### Trabajo realizado
- Se recuperó la propuesta histórica de ocho dominios GOS: GOS-Auth, GOS-Admin, GOS-Orders, GOS-Scheduler, GOS-Dispatch, GOS-Reception, GOS-Files y GOS-Reports.
- Se definió GPSpedia-ReadOnly como adaptador externo CATALOG, fuera del conjunto de servicios propios.
- Se documentaron responsabilidades, límites, acciones actuales y estrategia de migración en arquitectura_servicios_GOS.md.
- Se verificó que api-config declara seis endpoints; las llamadas directas inspeccionadas en main.js y portal operativo usan AUTH, CATALOG y GOS_CORE.
- GOS_CORE contiene 71 funciones y 48 acciones doPost, y aún consulta/escribe la hoja Users de GPSpedia mediante getGpsPediaUsersSheet.
- Se detectó services/GPSpedia/catalog.js (2,354 líneas) como código fuente GPSpedia dentro del repositorio GOS; no se encontró importación desde los entrypoints inspeccionados. No se eliminó.
- Se registraron H-98/H-99 y GOS-RV-076/GOS-RV-077.
- Se documentó que ocho dominios lógicos no equivalen a ocho despliegues ya existentes; modularizar primero con persistencia/locking compartidos.

### Estado y pruebas
- Actividad documental y auditoría estática solamente; no se modificó código funcional ni endpoints.
- No se ejecutaron pruebas unitarias, mock, Node, Apps Script, Sheets ni runtime.
- Gate 0 continúa abierto; F-33 no implementado.
- GOS-RV-045 sigue pendiente: usuarios y autenticación aún dependen de GPSpedia.
- GOS-RV-040 sigue requiriendo decisión de arquitectura/RBAC.
- GOS-RV-076 y GOS-RV-077 quedan pendientes de implementación/auditoría adicional.
- La rama main permanece intacta.

### Siguiente paso exacto
1. Continuar Gate 0 desde los consumidores pendientes del portal, agenda, horas extras y reportes, y completar trazabilidad histórica.
2. Completar búsqueda en todo el árbol y en despliegues/automatizaciones de referencias a services/GPSpedia/catalog.js antes de decidir su retiro.
3. Resolver GOS-RV-040 y el plan seguro de migración de usuarios GOS-RV-045.
4. Cerrar Gate 0 con evidencia; después iniciar F-33.
5. Solo después de F-33 e integridad OI/OT, implementar la separación de dominios GOS-RV-076 y el adaptador read-only GOS-RV-077.


## Continuidad — precisión del contrato CATALOG y matriz de acciones (2026-11-30)
- Commit documental anterior de arquitectura: a1872b575980828490eb5ae0010b7cefd5c620c9.
- Se completó la matriz con las acciones getClients/createClient dentro de GOS-Orders.
- Se detectó contradicción entre la referencia histórica de nueve consultas/estructuras en GOS-RV-016 y el uso actual de una sola integración CATALOG/getCatalogData.
- Se creó H-100/GOS-RV-078 para validar el contrato real sin inventar endpoints/campos.
- No hubo cambios de código ni endpoints; Gate 0 permanece abierto.
- Siguiente paso: continuar la revalidación Gate 0 pendiente y completar evidencia de contrato CATALOG cuando se disponga de la respuesta real; después F-33.


## Continuidad — regla de independencia de servicios y enrutador central (2026-11-30)
- HEAD verificado al iniciar esta actualización: 80bd5e132cc90cbf2ece752e99153c12499e1aa2 en v1_work.
- Regla nueva aprobada por el usuario: los ocho servicios GOS son independientes, cada uno con deployment y URL Apps Script propios.
- El frontend utiliza un único ServiceRouter que mantiene las URL y enruta acciones; UI y motores no llaman endpoints directamente.
- CATALOG es ruta externa separada, exclusivamente read-only.
- No se utilizarán tokens ni verificaciones repetitivas entre servicios que agreguen latencia innecesaria. La autorización de operaciones sensibles se conserva en límites de entrada; no colocar secretos en frontend ni asumir privacidad de URL pública.
- Se sustituye la propuesta previa de mantener GOS_CORE como endpoint permanente/modularización única. GOS_CORE será retirado gradualmente después de migrar y probar los ocho deployments.
- Riesgo técnico registrado: ScriptLock no se comparte entre proyectos Apps Script. Propietarios de datos y coordinación de escrituras entre servicios deben quedar resueltos antes de habilitar concurrencia multi-servicio.
- Nueva decisión/hallazgo H-101 y tarea GOS-RV-079.
- No se modificó código funcional ni deployments. Gate 0 continúa abierto; F-33 sigue siendo dependencia.
- Siguiente paso: revisar topología/contratos de los ocho deployments, resolver GOS-RV-040 con esquema de autorización de baja latencia y continuar Gate 0; no saltar F-33.


### Registro de commit — regla ServiceRouter
- Commit que incorporó esta regla y su checkpoint: 078a29211fd00c9bbce5a13238daac4236972998.
- Rama: v1_work.
- Verificación posterior: HEAD 078a29211fd00c9bbce5a13238daac4236972998; main permanece en su rama protegida sin modificaciones; comparación 375 adelante / 0 detrás.
- Alcance: documentación arquitectónica, auditoría, tareas, plan, instrucciones y continuidad. Sin código funcional ni deployments.


## Continuidad — reconciliación de topología ServiceRouter (2026-11-30)

### Estado Git verificado
- Repositorio: infogpstech/GPS_operaciones.
- Rama de trabajo: v1_work.
- HEAD antes de esta actualización: 505eef3cd91d098ea5d9ece07d3d485fbb392323.
- main: be1d051e85f2eb296171e88a5b08a6b9144b5dec.
- Comparación: v1_work 376 commits adelante, 0 detrás.
- main no se modificó. GitHub reporta protected=false; se mantiene la regla operativa de no tocarla.

### Documentación revisada en esta sesión
- Instrucciones.md: lectura completa; normativa vigente.
- README.MD: revisado completo.
- checkpoint.md: revisado completo y contrastado con HEAD.
- plan_de_trabajo_gos.md y tareas_pendientes.txt: revisadas para Gate 0, F-33 y GOS-RV-076..079.
- Auditoria.txt: revalidación de H-98..H-101 y auditoría Gate 0.
- Instrucciones.txt: lectura histórica por bloques hasta el final; se conservaron solicitudes originales y sus precedencias.
- arquitectura_estructura_GOS.md, ChangesLogs.txt (desde el checkpoint anterior), arquitectura_servicios_GOS.md, investigación F-33, matriz FSM y plantilla de investigación: consultados en el alcance de la continuidad.
- No se encontró archivo independiente de pruebas Beta ni directorio de pruebas automatizadas en el árbol revisado.

### Hallazgos de continuidad
- Se detectó contradicción en arquitectura_servicios_GOS.md y en la versión histórica del plan: ambos conservaban texto que posponía los deployments independientes, aunque H-101/GOS-RV-079 y la instrucción vigente exigen ocho servicios independientes.
- El código actual tiene routeAction genérico en Utilidades/api-config.js, pero API_ENDPOINTS conserva AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE. main.js todavía consume AUTH/login, CATALOG/getCatalogData y muchas acciones GOS_CORE.
- No hay ocho URLs/deployments GOS configurados ni contratos tipados/versionados del ServiceRouter.
- Se define como regla de integridad un servicio escritor único por entidad; la coordinación multi-dominio debe ser idempotente y compensable. No se asume que ScriptLock se comparte entre proyectos.

### Trabajo realizado
- Reconciliación documental de la topología obligatoria en arquitectura_servicios_GOS.md, plan_de_trabajo_gos.md, tareas_pendientes.txt y arquitectura_estructura_GOS.md.
- Ampliación de la evidencia H-101 en Auditoria.txt, sin duplicar el hallazgo.
- No se modificó código funcional, endpoints, deployments ni la rama main.

### Respaldos previos
Las versiones anteriores se conservan íntegramente como blobs Git en el HEAD padre de esta actualización:
- arquitectura_servicios_GOS.md: `47f4e25693ffb9396973668d9941bf1024241071`
- plan_de_trabajo_gos.md: `beaf20b8ad5020f49a6a6e2415f64bf53bab284c`
- tareas_pendientes.txt: `9eca4d78feabef83832151ca76b714bb7f15b0f5`
- Auditoria.txt: `6dc12a53b7b3ef2dbe34d1df4ebcf75ca13ca216`
- checkpoint.md: `5c3ef90b50871049e34fbf104cda86454367a67c`
- ChangesLogs.txt: `dc3ec34d2d357fe79e0bb044d9ad3e0f35e6f8d9`
- arquitectura_estructura_GOS.md: `7ea816f67bdb3f6f1a39cf19049729d469bf598c`

### Pruebas y límites
- Verificación estática de API_ENDPOINTS, routeAction y consumidores directos en main.js.
- No se ejecutaron pruebas unitarias, mocks, navegador, Apps Script, Google Sheets/Drive ni mediciones de latencia.
- No se declara completado ServiceRouter, ni se liberó Gate 0 o F-33.

### Siguiente paso
1. Continuar Gate 0: completar la trazabilidad de solicitudes históricas y los consumidores pendientes de Agenda, Portal, Reportes, horas extra, estados OI/OT y firmas.
2. Resolver GOS-RV-040/045 y la autorización de baja latencia antes de habilitar operaciones sensibles.
3. Cerrar Gate 0 y después avanzar a F-33 con SchemaRegistry, IDs, relaciones, migraciones y pruebas mock.
4. Mantener GOS-RV-079 como arquitectura aprobada pero pendiente de implementación; diseñar contratos y ServiceRouter sin cambiar endpoints hasta cumplir sus dependencias.


### Registro de commit — reconciliación de topología ServiceRouter
- Commit de actualización documental: `10a9e98c63c3341e72880ecc4374474ab64023b1`.
- Mensaje: docs(gos): reconcile independent service topology.
- Rama: v1_work; HEAD previo: `505eef3cd91d098ea5d9ece07d3d485fbb392323`.
- Archivos: arquitectura_servicios_GOS.md, plan_de_trabajo_gos.md, tareas_pendientes.txt, Auditoria.txt, arquitectura_estructura_GOS.md, ChangesLogs.txt y checkpoint.md.
- Code review documental: se revisó el diff; cambios limitados a alinear la topología aprobada, propiedad de datos y evidencia del ServiceRouter actual. No se modificó código funcional.
- Verificación posterior al commit 10a9: main continúa en `be1d051e85f2eb296171e88a5b08a6b9144b5dec`; comparación reportó 377 commits adelante y 0 detrás.


## Continuidad de sesión — revalidación Gate 0 y registro GOS-RV-080 (2026-11-30)

### Estado Git comprobado
- Repositorio: infogpstech/GPS_operaciones.
- Rama de trabajo: v1_work.
- HEAD inicial y padre de esta actualización: c63d17cb1e0b2012133c88b617b314bb9d6d6bf3.
- Rama base main: be1d051e85f2eb296171e88a5b08a6b9144b5dec (sin cambios).
- Árbol base: 2a2318947ab34ff21ac1c6d8be328d242dc87a2f.
- La rama main continúa sin modificaciones; se trabajó exclusivamente sobre v1_work.

### Documentación inspeccionada en orden normativo
- Instrucciones.md y README.MD: leídos para procedimiento, alcance y reglas vigentes.
- checkpoint.md, plan_de_trabajo_gos.md, tareas_pendientes.txt, Auditoria.txt e Instrucciones.txt: contrastados con HEAD y con el último estado registrado.
- arquitectura_estructura_GOS.md, ChangesLogs.txt, auditoria_revalidacion_integral_2026-11-30.md, matriz_trazabilidad_revalidacion_GOS_2026-11-30.md, matriz_estados_GOS_Gate0_2026-11-30.md, investigacion_referencias_FSM_2026-11-30.md, auditoria_preparacion_implementacion_F33_2026-11-30.md y plantilla_investigacion_implementacion.md: revisados en el alcance de Gate 0 y la nueva tarea.
- Archivos de código inspeccionados: main.js, Interfaces/HTML/portal.html, portal.html, Motores de negocio/agenda.js, consultas.js, reportes.js, planificacion.js, despachador.js, Utilidades/helpers.js, services/gos/gos-core.js, services/gos/despachador.js y services/GPSpedia/catalog.js.

### Evidencia nueva de revalidación
- Portal: handleGetClientPortalData incluye observaciones y funcionalidades de OT; la vista inserta datos mediante innerHTML. Reconfirmados H-25/H-31/H-80/H-81/H-92.
- Agenda: handleGetOrders devuelve todas las órdenes; el filtrado por sector es frontend. renderAgendaModule mezcla fecha local y toISOString; IndexedDB guarda el conjunto recibido. Reconfirmados H-46/H-62/H-63 y dependencia GOS-RV-040/045.
- Capacidad/reserva: handleGetDivisionTechniciansCount usa fallback 4/1; bookSlot continúa si falla lockSlot. Reauditar contra tareas existentes.
- Reportes: handleGenerateReport filtra periodo sin filtro de sector/actor visible en el handler; motores Agenda/Reportes/Planificación siguen stub.
- Horas extras: identidad basada en requestorUsername del payload, índices posicionales, eventos dependientes del orden físico, estados Instalación completada/Finalizada como cierre y persistencia mensual no idempotente.
- Consulta vehicular: se registra H-102/GOS-RV-080. La UI actual muestra categoría y marca como texto, y un modal expone más capacidades; ConsultasEngine usa heurísticas no certificadas para bloqueo/apertura.

### Solicitud registrada
- Se conservó en Instrucciones.txt la redacción original del requerimiento de ficha resumida de consulta vehicular.
- Nueva tarea GOS-RV-080/H-102 y expediente investigacion_consulta_vehiculos_GOS_2026-11-30.md.
- Dependencias: cierre Gate 0, F-33 y GOS-RV-078 (contrato CATALOG real read-only). Sin cambios funcionales.

### Respaldos
Las versiones previas íntegras se conservan como blobs Git en el HEAD padre c63d17cb1e0b2012133c88b617b314bb9d6d6bf3:
- Instrucciones.txt: 040f29a5f11a62e05f8c12b25c956d6b45097d69
- Auditoria.txt: 4c884da5e1b43a314cce5b277d83d0bdd997d4b1
- tareas_pendientes.txt: 877f8d80ae292b0797764d458f19222e3ceb7b30
- plan_de_trabajo_gos.md: 6cd3860d4bb89a3f18641d1283c013538d9537b3
- checkpoint.md: cfdf62364f342150125cdc334b5ec8c29b692205
- ChangesLogs.txt: a091e705d34533c65b8bf895ab5562efc7b94380
- matriz_trazabilidad_revalidacion_GOS_2026-11-30.md: 9bb530f0c4ffce5572efca6ba8e06fbfe82daf78
- auditoria_revalidacion_integral_2026-11-30.md: 4e25753bc4bfeaae658d3532b6442536dbd80701
- Los archivos de código inspeccionados no se modificaron.

### Pruebas y límites
- Revisión estática de código, contratos locales y documentación.
- No se ejecutaron pruebas unitarias, mock, navegador, Apps Script, Google Sheets/Drive, concurrencia real ni pruebas de despliegue.
- No se declara Gate 0 cerrado, F-33 listo ni GOS-RV-080 implementado.

### Siguiente paso exacto
1. Continuar inventario/revalidación histórica Gate 0, priorizando RBAC y migración de usuarios GOS-RV-040/045, consumidores OI/OT y FSM.
2. Completar investigación de despliegues/automatizaciones externos que puedan consumir services/GPSpedia/catalog.js.
3. Cerrar Gate 0 con evidencia reproducible; después completar F-33 y su harness/mock.
4. Certificar el contrato CATALOG GOS-RV-078; solo entonces implementar GOS-RV-080 mediante DTO de lista blanca.
5. Mantener v1_work como única rama de trabajo y main intacta.



## Continuidad — resolución RBAC y revalidación de usuarios (2026-11-30)
- HEAD padre: e25432ca86e80e0a579a1b1fd664428ca574acc9; rama: v1_work. main protegida de forma normativa y sin cambios.
- Se releyeron VEINTEAVO en Instrucciones.txt, la sección de comunicación/latencia de arquitectura_servicios_GOS.md, tareas GOS-RV-040/045, H-61/H-66, README.MD y el código de autenticación/usuarios.
- Evidencia: main.js llama AUTH/login y persiste usuario completo en localStorage; Legacy/auth/auth.js compara contraseñas en texto plano y las registra en logs; GOS_CORE CRUD usa Users de GPSpedia, hashPassword es SHA-256 sin salt y verifyPassword acepta fallback plaintext; doPost no aplica autorización central; requestorUsername es controlable por payload.
- GOS-RV-040: política resuelta: sin round-trips de autenticación entre servicios; frontend para UX; verificación local del contexto firmado en cada límite público y autorización por acción/alcance; mecanismo criptográfico pendiente de prueba Apps Script.
- GOS-RV-045: crítico pendiente; GOS-Auth será dueño de credenciales y GOS-Admin de usuarios/roles/sectores. F-33 debe definir hoja Usuarios. No migrar/cortar AUTH hasta pruebas piloto y plan no destructivo.
- Creado investigacion_RBAC_usuarios_GOS_2026-11-30.md; actualizados Auditoria.txt, tareas_pendientes.txt, plan_de_trabajo_gos.md, arquitectura_servicios_GOS.md, matriz y auditoría de revalidación.
- Sin cambios funcionales, sin despliegues, sin migración de usuarios y sin pruebas runtime.
- Respaldos previos en el padre e25432ca86e80e0a579a1b1fd664428ca574acc9:
- arquitectura_servicios_GOS.md: ed9a7c004f7ee37c248d2e2b18e89cd2f7e13632
- Auditoria.txt: 536ebdafc92a81807d12fccabf4dde5d4aa1b80b
- tareas_pendientes.txt: e7a001065767083bc922f3173177997256b522f9
- plan_de_trabajo_gos.md: a4125328b292f851ed827f092fd488ea0894d308
- checkpoint.md: 7e790af972432b00612d6b182d07a7de07cb6219
- ChangesLogs.txt: cf23eeb3bcd6a52b8219dcc8910b46d7939e6038
- matriz_trazabilidad_revalidacion_GOS_2026-11-30.md: dcc37ad6ec518897c51f888af114bd8c8131abd3
- auditoria_revalidacion_integral_2026-11-30.md: 24644db2cd8c37a71b87299d9bfb19e0f8020f75
- Registro de commit anterior: e25432ca86e80e0a579a1b1fd664428ca574acc9 (GOS-RV-080/H-102).
- Siguiente paso: continuar Gate 0, completar matriz de roles/acciones y verificar todas las llamadas que leen/escriben usuarios; después F-33 y harness de autenticación.


### Registro de commit — resolución de política RBAC y revalidación de usuarios
- Commit: e223e9e0fe5caa4a0cd2286848051f6d20a912f3.
- Mensaje: docs(gos): resolve RBAC policy and audit user migration.
- Rama: v1_work.
- Archivos: arquitectura_servicios_GOS.md, Auditoria.txt, tareas_pendientes.txt, plan_de_trabajo_gos.md, checkpoint.md, ChangesLogs.txt, matriz_trazabilidad_revalidacion_GOS_2026-11-30.md, auditoria_revalidacion_integral_2026-11-30.md y investigacion_RBAC_usuarios_GOS_2026-11-30.md.
- Code review documental: diff limitado a resolver la interpretación de autenticación en puntos de entrada, ampliar evidencia H-61/H-66 y registrar el plan de migración. No se modificó código funcional.
- Verificación posterior: v1_work HEAD e223e9e0fe5caa4a0cd2286848051f6d20a912f3; main permanece en be1d051e85f2eb296171e88a5b08a6b9144b5dec; comparación 380 adelante / 0 detrás.



## Continuidad — trazabilidad de fuentes CATALOG (2026-11-30)
- HEAD padre: 2f84099b372456d8fa26c115f9d791b264a5250f; rama v1_work.
- Árbol Git completo: 99 entradas, sin truncamiento.
- Inspección de fuentes: services/GPSpedia/catalog.js v2.4.1 (2,355 líneas) y Legacy/catalog/catalog.js v2.4.0 (620 líneas), con configuraciones de Spreadsheet diferentes.
- La URL CATALOG declarada en GOS coincide con la del frontend Legacy; no hay evidencia de cuál fuente corresponde al deployment activo.
- No existe .clasp.json, .github/workflows ni appsscript.json en services/GPSpedia. El manifiesto de Legacy/imagen no acredita CATALOG.
- No se halló importación explícita de services/GPSpedia/catalog.js en los módulos ejecutables inspeccionados.
- GOS consume getCatalogData; la fuente 2.4.1 entrega una estructura amplia con colecciones de cortes y otras áreas. Adaptador debe proyectar lista blanca read-only.
- H-99/GOS-RV-077 y H-100/GOS-RV-078 siguen abiertos; no se modifica ni retira la fuente externa. No hay acceso runtime a Apps Script ni respuesta real.
- Creado auditoria_fuentes_CATALOG_2026-11-30.md; actualizados Auditoria.txt, tareas_pendientes.txt, plan, matriz, revalidación y checkpoint.
- Sin cambios funcionales ni deployments.
- Respaldos en el padre 2f84099b372456d8fa26c115f9d791b264a5250f:
- Auditoria.txt: 61c08582b582d3b8033045661de7adbc36bdcf2e
- tareas_pendientes.txt: ee01ae455ea43276f60bbec00b659ba38f9826cf
- plan_de_trabajo_gos.md: ca56f2297cf2dc915c0a47209004fc56c4241803
- checkpoint.md: abddd55ce80b8e3aff618ca8724d10a8e5898063
- ChangesLogs.txt: 4ee906ad64da7fcfcd144264e50b716042184497
- matriz_trazabilidad_revalidacion_GOS_2026-11-30.md: 0795b564233b29c1ea2a65453182a39e9c4be0fa
- auditoria_revalidacion_integral_2026-11-30.md: acf01e34461a310d68b5659e1a2232a12e3fdaac
- Registro de commit anterior: 2f84099b372456d8fa26c115f9d791b264a5250f (checkpoint RBAC).
- Siguiente paso: continuar Gate 0 con conciliación de firmas, estados OI/OT y automatismos; obtener evidencia externa de deployment CATALOG antes de cerrar GOS-RV-077/078.


### Registro de commit — trazabilidad de fuentes y deployment CATALOG
- Commit: 56ad42ddb1aca8dea4b329a928fbd9de0a1767f1.
- Mensaje: docs(gos): trace CATALOG sources and deployment boundary.
- Rama: v1_work.
- Archivos: Auditoria.txt, tareas_pendientes.txt, plan_de_trabajo_gos.md, checkpoint.md, ChangesLogs.txt, matriz_trazabilidad_revalidacion_GOS_2026-11-30.md, auditoria_revalidacion_integral_2026-11-30.md y auditoria_fuentes_CATALOG_2026-11-30.md.
- Code review documental: cambios limitados a evidencia estática de fuentes CATALOG, configuración de consumidores y límites de verificación de deployment. No se modificó código funcional ni archivos de GPSpedia.
- Verificación posterior: v1_work HEAD 56ad42ddb1aca8dea4b329a928fbd9de0a1767f1; main permanece en be1d051e85f2eb296171e88a5b08a6b9144b5dec; comparación 382 adelante / 0 detrás.



## Continuidad — revalidación de firmas y FSM OI/OT (2026-11-30)
- HEAD padre: b1e40c8bf48830d534b84e5cb53060c7e47fe860; rama v1_work.
- Se inspeccionaron main.js, services/gos/gos-core.js, matriz_estados_GOS_Gate0_2026-11-30.md, tareas y auditoría.
- Hallazgos confirmados: recepción puede seguir tras fallo de saveOTDetails; saveVehicleReception puede informar success con actualización parcial; firma de entrega se guarda en OI y el portal lee OI; markStatus cambia OI y OT solo recibe estado en creación/recepción; cierre genérico omite formulario; backend no valida FSM; historial carece de ID/idempotencia; geocerca cambia estado sin snapshot.
- Corrección H-94: doPost sí aplica ScriptLock global en el monolito actual; handleCreateOT incrementa contador antes de comprobar OT existente y carece de idempotency key/unicidad manual. Lock no se comparte entre deployments.
- Creado auditoria_firmas_FSM_OI_OT_2026-11-30.md y actualizados Auditoria.txt, tareas_pendientes.txt, plan, matriz FSM, matriz trazabilidad y revalidación.
- Sin cambios funcionales, sin pruebas runtime, sin modificaciones a main.
- Respaldos en el padre b1e40c8bf48830d534b84e5cb53060c7e47fe860:
- Auditoria.txt: 3d0a460044510c4b3af4834957104f08eba55da8
- tareas_pendientes.txt: f073852e2e43b687a5e9eca93f3c8155ca55ce59
- plan_de_trabajo_gos.md: fd77a23b80c1ba2b7930ed92e758ca654113a26c
- checkpoint.md: ad1f3901dbd1bc7fdc819a2c2d856be9f558b531
- ChangesLogs.txt: 0f5be8aaa8b53b70e22a26c372d5cecb35e8eb4a
- matriz_estados_GOS_Gate0_2026-11-30.md: ed8bead24ecc49c914e578d5bbff17b389f4a40e
- matriz_trazabilidad_revalidacion_GOS_2026-11-30.md: aa9aca701ef191d4fe269568455ae674ebff03d5
- auditoria_revalidacion_integral_2026-11-30.md: e60630e6001ae5e27569d938ba5f88d8c1f6e9c1
- Registro de commit anterior: b1e40c8bf48830d534b84e5cb53060c7e47fe860 (trazabilidad CATALOG).
- Siguiente paso: revisar automatismos/consumidores de estado restantes y reconciliar firmas OI/OT con todos los tipos de trabajo; luego pruebas mock FSM y F-33.


### Registro de commit — revalidación de firmas y FSM OI/OT
- Commit: e0be4d0a644fafb18c471be87762e3b0892ece1e.
- Mensaje: docs(gos): audit OI OT signatures and state transitions.
- Rama: v1_work.
- Archivos: Auditoria.txt, tareas_pendientes.txt, plan_de_trabajo_gos.md, checkpoint.md, ChangesLogs.txt, matriz_estados_GOS_Gate0_2026-11-30.md, matriz_trazabilidad_revalidacion_GOS_2026-11-30.md, auditoria_revalidacion_integral_2026-11-30.md y auditoria_firmas_FSM_OI_OT_2026-11-30.md.
- Code review documental: se corrigió la interpretación del lock global existente en doPost y se ampliaron los hallazgos de firmas, estados, entrega, idempotencia y geocerca. No se modificó código funcional.
- Verificación posterior: v1_work HEAD e0be4d0a644fafb18c471be87762e3b0892ece1e; main permanece en be1d051e85f2eb296171e88a5b08a6b9144b5dec; comparación 384 adelante / 0 detrás.


### Registro de commit — revalidación de firmas y FSM OI/OT
- Commit: b1de5700b867453d49f8ab54f652e59a94f1e745.
- Mensaje: docs(gos): register OI OT audit checkpoint.
- Rama: v1_work.
- Alcance: checkpoint de la revalidación H-67/H-89/H-91/H-93/H-94/H-95; no se modificó código funcional.
- Estado verificado tras el commit: v1_work HEAD b1de5700b867453d49f8ab54f652e59a94f1e745; main sin cambios; comparación 385 adelante / 0 detrás.


## Continuidad de sesión — auditoría de consumidores OI/OT y contexto personal (2026-11-30)

- HEAD de entrada: 1f089e1bbcd23c0ae1dfc45e2afea045a130cb8f.
- main: be1d051e85f2eb296171e88a5b08a6b9144b5dec; comparación: 386 adelante / 0 detrás.
- Confirmada coincidencia de v1_work con el HEAD recuperado. main permanece intacta.
- Creado contexto_personal_GOS.md en commit 56cb7fe6ae2110bacbf846bb1c366c4f8d037934; contiene estado, restricciones, hallazgos y siguiente paso.
- Auditoría estática de main.js y services/gos/gos-core.js: se confirmó setupGeolocation antes de restaurar sesión; watchPosition sin retención/liberación del watch ID; envío de ubicación sin orden activa; geocerca que puede marcar Instalación completada al salir del radio; finalización genérica visible en estados previos a entrega; handler updateOrderStatus sin FSM/actor/sector/precondiciones; escritura de historial no obligatoria; recepción y creación OT con resultados secundarios no verificados; contador OT antes de comprobar duplicado; updates OT sin lista permitida; efectos repetibles en reprogramación y Log_Rendimiento; getOrders con efectos laterales y sin filtro backend por sector; acceso heredado de usuarios GPSpedia y credenciales SHA-256 sin salt/texto plano.
- Hallazgos ya cubiertos por H-61/H-66/H-67/H-89/H-91/H-93/H-94/H-95 y GOS-RV-040/045/046/067/069/071/072/073: se mantienen vinculados, no se duplican.
- No se modificó código funcional. No se ejecutaron pruebas runtime, unitarias ni navegador. No hubo despliegues.
- Gate 0 continúa abierto; F-33 sigue siendo prerrequisito. La lectura completa secuencial del protocolo documental y el inventario final de consumidores/roles siguen pendientes.
- Siguiente paso: completar la lectura documental ordenada; terminar inventario de dashboard, agenda, portal/QR, notificaciones, reportes, horas extra, métricas, geocerca, reprogramación y recepción; completar matriz de roles/acciones y llamadas de usuarios; registrar nuevos hallazgos no duplicados y tareas; continuar cierre Gate 0/F-33.

### Registro de commit — contexto personal de continuidad
- Commit: 56cb7fe6ae2110bacbf846bb1c366c4f8d037934.
- Mensaje: docs(gos): add personal continuity context.
- Rama: v1_work.
- Archivo: contexto_personal_GOS.md.
- Alcance: registro del estado Git verificado, hallazgos estáticos, restricciones, pruebas realizadas y siguiente paso. Sin cambios funcionales.


### Registro de commit — ampliación de auditoría Gate 0
- Commit: 5506ecb6ee608adf943d1854a17cfd959e9773b3.
- Mensaje: docs(gos): extend Gate 0 consumer audit.
- Rama: v1_work.
- Archivo: Auditoria.txt.
- Alcance: documentar evidencia estática de F-40, consumidores OI/OT, firma/entrega, recepción, creación OT, LockService, reprogramación, métricas, lecturas con efectos y RBAC/usuarios. Sin cambios funcionales.
- Code review documental: se conservaron hallazgos previos y referencias H-/GOS-RV- existentes para evitar duplicados; se corrigió la interpretación del lock global en doPost.


### Registro de commit — subtareas de continuidad Gate 0
- Commit: d27bbc18b428b2866d65ed3f79cfe4041c2b1a93.
- Mensaje: docs(gos): register Gate 0 continuation tasks.
- Rama: v1_work.
- Archivo: tareas_pendientes.txt.
- Alcance: desglosar inventario de consumidores OI/OT, matriz RBAC/usuarios, diseño contextual F-40 e idempotencia/efectos laterales. Son subtareas vinculadas a GOS-RV-/H- existentes, no duplicados ni cierres.


### Registro de commit — solicitud de continuidad
- Commit: c763bae6662d8337575a71c6cef918fa71e27355.
- Mensaje: docs(gos): register continuity session request.
- Rama: v1_work.
- Archivo: Instrucciones.txt.
- Alcance: conservar la solicitud original de continuidad y registrar el alcance ejecutado y los bloqueos pendientes. Sin cambios funcionales.


### Registro de commit — ChangesLogs de continuidad
- Commit: b6b9ac5ebbf5eae1141ae49de30b8240bf9d4a33.
- Mensaje: docs(gos): log Gate 0 continuity audit.
- Rama: v1_work.
- Archivo: ChangesLogs.txt.
- Alcance: registrar los documentos actualizados, hallazgos, commits, pruebas no ejecutadas y siguiente paso. Sin cambios funcionales.


### Registro de commit — mapa de consumidores OI/OT y automatismos
- Commit: 0574510dd7a2a8f83ba6706c6892cc9d17afc155.
- Mensaje: docs(gos): map remaining OI OT state consumers.
- Rama: v1_work.
- Archivo: Auditoria.txt.
- Alcance: ampliar inventario de Agenda, Órdenes, Dashboard, panel técnico, notificaciones, retrasos, reasignación, métricas y horas extra. Se identificaron efectos laterales en getOrders, filtros sectoriales sólo en cliente y mezcla de hitos de ejecución/cierre. Sin cambios funcionales ni pruebas runtime.


### Registro de commit — hallazgo crítico H-103 RBAC
- Commit: a4796dcf956f2441c9b6ec4d31f17e909a32d664.
- Mensaje: docs(gos): audit RBAC privilege escalation paths.
- Rama: v1_work.
- Archivo: Auditoria.txt.
- Alcance: documentar escalamiento de privilegios por alta/edición de roles, cambio de sector, cambio de contraseña sin currentPassword y ausencia de identidad verificable en doPost. Hallazgo H-103 crítico relacionado con GOS-RV-045; sin cambios funcionales.


### Registro de commit — tarea crítica GOS-RV-081
- Commit: 2253eada2efa1df645275e85e2b99de4e069835d.
- Mensaje: docs(gos): add critical RBAC remediation task.
- Rama: v1_work.
- Archivo: tareas_pendientes.txt.
- Alcance: crear GOS-RV-081 para remediar autenticación central, escalamiento de privilegios, cambio de sector, cambio de contraseña y autorización backend. Bloqueada por F-33/Gate 0; sin cambios funcionales.


### Registro de commit — actualización de contexto personal H-103
- Commit: 679a7b4b8979f609554e79ba6f1e0bb378e1d7a6.
- Mensaje: docs(gos): update personal context with RBAC audit.
- Rama: v1_work.
- Archivo: contexto_personal_GOS.md.
- Alcance: actualizar el estado de auditoría, H-103/GOS-RV-081, consumidores y lectura normativa completada. Sin cambios funcionales.


### Registro de commit — ChangesLogs H-103
- Commit: 106f1d29e380788364a3f693690bbd0594d6b4fc.
- Mensaje: docs(gos): log RBAC audit continuation.
- Rama: v1_work.
- Archivo: ChangesLogs.txt.
- Alcance: registrar el mapa de consumidores, H-103/GOS-RV-081, estado de lectura documental y commits posteriores. Sin cambios funcionales.


### Continuidad de auditoría — revalidación documental F-33 (2026-12-01)
- Se retomó desde HEAD anterior, en v1_work; main se mantiene sin cambios.
- Se consultaron plan_de_trabajo_gos.md, tareas_pendientes.txt, Auditoria.txt, Instrucciones.txt, arquitectura_estructura_GOS.md, arquitectura_servicios_GOS.md, matriz FSM, matriz de trazabilidad, investigación FSM, auditoría integral, preparación F-33 e investigación del SchemaRegistry.
- Se reconfirmó que el Gate 0 documental/consumidores sigue abierto. F-33 permanece bloqueado.
- Evidencia revalidada de F-33 ya registrada: discrepancia README vs fallback SPREADSHEET_ID; destino efectivo sin confirmar; findOrCreateSheet no repara hojas incompletas; initializeSystem no es catálogo completo; getHeaderMap no normaliza/detecta duplicados; getNextId no verifica colisiones; lock global puede anidarse en inicialización; faltan harness y restauración BackupManager.
- Commit: b46692ca78adea80bdb2e0507b0611b5ce73aeae.
- Mensaje: docs(gos): revalidate F33 preparation blockers.
- Archivo: Auditoria.txt.
- Sin cambios funcionales, sin escrituras en Google y sin pruebas runtime.
- Siguiente paso: reauditar los requisitos históricos y expedientes específicos por evidencia, seguir el inventario de consumidores/acciones, registrar diferencias y tests; no implementar ni liberar F-33.


### Registro de commits — continuidad documental F-33 (2026-12-01)
- Commit 598ecd12d1f695a0c682c1fab326187987d8b3eb: tareas_pendientes.txt — registrar revalidación y próximos pasos.
- Commit 3b67ae460aa7864de7c83d7ffc3c172c94aeeda1: contexto_personal_GOS.md — actualizar continuidad y estado.
- Commit b4bc22035ca0f4fa75f19aa6b8a64b5264a28cbb: ChangesLogs.txt — registrar actividad.
- Rama: v1_work; sin cambios funcionales ni pruebas runtime.


### Continuidad de auditoría — revalidación Agenda/capacidad (2026-12-01)
- Inspección estática adicional en v1_work de renderAgendaModule, handleGetDivisionTechniciansCount, handleAutoAssignTechnical y handleLunchAndRescheduling.
- Evidencia: fecha inicial de Agenda deriva de toISOString() (UTC); reserva/expiración usa parseo local sin política uniforme; capacidad presenta fallback de cuatro en escenarios sin registros; reprogramación y asignación requieren pruebas de idempotencia y elegibilidad.
- Hallazgos asociados a GOS-RV-007/008/030/032/036/065, revalidados sin duplicación.
- Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y contexto_personal_GOS.md actualizados; este checkpoint se registra en commit siguiente.
- No se modificó código funcional, datos ni recursos Google; no se ejecutaron pruebas runtime.
- Gate 0 abierto; F-33 bloqueado. Próximo paso: continuar la revalidación de consumidores históricos restantes contra evidencia y pruebas.


### Revalidación Gate 0 — Reportes, desempeño y horas extra (2026-12-01)
- Revisados main.js y services/gos/gos-core.js: handleGenerateReport, renderMetricasTab, renderDesempenoTab, handleGetTechnicianMetrics, handleGetOvertimeReport y utilidades.
- Hallazgos: alcance sector/actor backend no visible; horas extra usa requestorUsername payload; eventos no ordenados/validación terminal insuficiente; atribución por asignación actual; ambigüedad de periodo; UTC/local; persistencia mensual con chequeo amplio y error de guardado capturado.
- Asociado a tareas existentes GOS-RV-023/031/049/050/040/045/081 y FSM/idempotencia; no duplicados.
- Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y contexto_personal_GOS.md actualizados. Checkpoint se registra en siguiente commit.
- No código funcional ni pruebas runtime/Google resources. Gate 0/F-33 abiertos.
- Próximo paso: Portal/QR, recepción, caché/sector y consumidores restantes.


### Revalidación Gate 0 — Portal público/QR (2026-12-01)
- Inspección de portal.html redirect, Interfaces/HTML/portal.html, renderDigitalReceipt y handleGetClientPortalData.
- Riesgos: fallback tok_<ID>, servicio QR externo recibe URL con token, querystring, interpolación innerHTML, proyección de observaciones/fotos/daños/firma y controles de cache/referrer/expiración pendientes.
- Vinculado a H-80/H-92 y tareas de seguridad/RBAC/privacidad existentes; sin duplicación.
- Actualizados Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y contexto_personal_GOS.md. Checkpoint se registra en siguiente commit.
- No cambios funcionales ni runtime tests; Gate 0/F-33 abiertos.
- Próximo: recepción, caché/sector y restantes consumidores.


### Revalidación Gate 0 — Recepción/OI/OT (2026-12-01)
- Revisados handleSaveVehicleReception, handleCreateOT, handleSaveOTDetails y handleGetOTDetails.
- Riesgos: recepción repetible, payload confiado, sincronización parcial OI/OT, contador OT consumido antes de deduplicar, ID manual, updates sin allowlist contextual, lectura OT sin proyección sector/actor.
- Vinculado a FSM, idempotencia, RBAC y tareas existentes, sin duplicación.
- Actualizados Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y contexto_personal_GOS.md; checkpoint siguiente commit.
- No código ni runtime. Gate 0/F-33 abiertos.
- Próximo: caché/sesión, sector, ubicación y restantes consumidores.


### Revalidación Gate 0 — sector/cache/session/geolocalización (2026-12-01)
- Revisión de renderOrdersModule, renderAgendaModule, IndexedDB/cache, localStorage y setupGeolocation/checkArrivalStatus.
- Hallazgos: dataset general con filtrado UI; caché no aislada por sesión/sector verificada; sesión local restaurada sin validación; watchPosition antes de sesión y contexto de orden/lifecycle local; transición GPS debe depender de FSM y autorización server-side.
- Asociado a GOS-RV-009/034/040/045/081/F-40, H-103; no duplicados.
- Actualizados Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y contexto_personal_GOS.md; checkpoint siguiente commit.
- No código funcional ni runtime. Gate 0/F-33 abiertos.
- Próximo: inventario restante de consumidores, estados, notificaciones/observabilidad y consolidación Gate 0.


### Revalidación Gate 0 — FSM/notificaciones/automatismos (2026-12-01)
- Revisados updateOrderStatus, expire drafts, delays, reassign, sendNotification y logToSheet.
- Hallazgos: transición sin FSM/idempotencia, payload actor, historial repetido, efectos secundarios, getOrders mutador, expiración eliminación, notificaciones/reassign susceptibles a repetición/concurrencia, logger actor fijo.
- Vinculado a FSM/GOS-RV-022/023/065 y tareas existentes, no duplicados.
- Actualizados Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y contexto_personal_GOS.md; checkpoint siguiente commit.
- Sin cambios funcionales ni runtime; Gate 0/F-33 abierto.
- Próximo: consolidar matriz/expedientes y validar cobertura restante.


### Consolidación parcial Gate 0 — matriz de trazabilidad (2026-12-01)
- Matriz actualizada con evidencia y tareas para Agenda/capacidad/fechas, reportes/métricas/horas extra, Portal/QR, recepción/OT, cache/session/sector, GPS/FSM/notificaciones.
- Clasificación de esta etapa: revalidación estática, no certificación runtime; no duplicar hallazgos ni cerrar Gate 0.
- Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt, contexto_personal_GOS.md y matriz actualizados; checkpoint se registra en commit siguiente.
- No código funcional, no recursos Google ni tests runtime.
- Próximo: completar protocolo documental secuencial y cotejo de historial/Beta, requisitos, contratos y pruebas antes de habilitar F-33.


## Continuidad — matriz de pruebas F-33 Gate 0 (2026-12-01)
- Se verificó comparación de `v1_work` con `main`: 448 commits ahead, 0 behind; base `main` continúa en el commit registrado como base. No se modificó `main`.
- Se recuperaron y cotejaron checkpoint, normativa, README, tareas, auditoría, plan, arquitectura F-33, matriz de trazabilidad y FSM; se revisó la continuidad del Gate 0.
- Creada `matriz_pruebas_F33_Gate0_2026-12-01.md`, con paquetes de pruebas aisladas para SchemaRegistry, encabezados, ID, relaciones, idempotencia, consumidores posicionales, estilos/filtros, bootstrap/seeds, Drive, BackupManager, locks, recuperación e integridad.
- Se registró el avance en Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt, contexto_personal_GOS.md y matriz_trazabilidad_revalidacion_GOS_2026-11-30.md.
- **Estado:** documental/estático; no se modificó código funcional, no se ejecutaron tests, no se efectuaron writes reales de Google Sheets/Drive ni despliegues. F-33/Gate 0 continúa bloqueado.
- **Siguiente paso:** cerrar inventario y contratos de F-33, localizar y reconciliar cada consumidor posicional y cada seed/configuración, y construir harness de mocks con pruebas de idempotencia, recuperación, relaciones y backups. Continuar auditoría sin avanzar a escritura real.


## Continuidad — revalidación dirigida bootstrap F-33 (2026-12-01)
- Revisión de `services/gos/gos-core.js`: initializeSystem parcial, creación dispersa, seeds en múltiples tablas, header map sin detectar colisiones/encabezados vacíos, contador ID sin comprobación final en destino, bootstrap condicionado a Configuración vacía y consumidores posicionales de usuarios/fuente externa.
- Hallazgos añadidos a Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt, matriz de trazabilidad y contexto GOS; asociados a F-33 y GOS-RV-040/045 sin duplicación.
- No se alteró código funcional ni se ejecutaron tests/runtime. F-33/Gate 0 continúa abierto.
- Siguiente: auditar contrato/consumidores del resto de tablas (incluidas escrituras, relaciones y seeds), reconciliar con matriz F-33 y avanzar a harness aislado; no activar recursos reales.


## Continuidad — conciliación preliminar de tablas (2026-12-01)
- Extracción estática literal de gos-core.js: 24 nombres de tablas referenciadas por findOrCreateSheet; 17 declaraciones en initializeSystem; 11 referencias no declaradas directamente allí. El conteo no incluye llamadas dinámicas ni otros archivos y no se considera inventario exhaustivo.
- Se registró discrepancia en Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y matriz de trazabilidad.
- Siguiente fase: rastrear llamadas dinámicas y hojas fuera de gos-core.js, escrituras/lecturas/relaciones por tabla y seeds; completar esquema consolidado antes de tests de inicialización.


## Continuidad — conciliación CRUD/persistencia F-33 (2026-12-01)
- Se revalidaron patrones CRUD en gos-core.js y se registraron riesgos de wrappers sin validación central, archive/delete, IDs de usuario basados en longitud, fuente externa Users, OT/reception parcial, logs/metrics y semillas.
- Creado `catalogo_persistencia_preliminar_F33_2026-12-01.md`, catálogo parcial que clasifica 26 recursos/tablas observados, operaciones y criterios pendientes. Se referenció en auditoría, tareas, changelog, contexto y matriz.
- No se modifica código funcional; sin pruebas runtime, sin writes de Google resources y sin deployment.
- Próxima fase: rastrear handlers/acciones de API y accesos en archivos adicionales, completar relaciones/consumidores y clasificar mutaciones/idempotencia; Gate 0 permanece bloqueado.


## Verificación de estado de rama (2026-12-01, tras conciliación CRUD)
Comparación GitHub con `main`: `v1_work` 478 commits ahead, 0 behind; `main` sin modificación. Esta comparación confirma la relación de ramas, no certifica funcionalidad ni despliegue.


## Continuidad — trazabilidad de operaciones y persistencia F-33 (2026-12-01)
- Se releyó Instrucciones.md completo; se revisaron README.MD y arquitectura_estructura_GOS.md y se contrastó checkpoint. La lectura de todos los documentos obligatorios debe completarse/registrarse individualmente en la siguiente fase si la salida previa quedó truncada en la inspección del conector.
- Estado Git comprobado: main...v1_work = 479 commits ahead, 0 behind; base/main = be1d051e85f2eb296171e88a5b08a6b9144b5dec. main permanece intacta.
- Revisado estáticamente el inicio de services/gos/gos-core.js y handlers visibles de órdenes, estado, historial de vehículo, consulta técnica, configuración y asignación.
- Creado trazabilidad_operaciones_persistencia_F33_2026-12-01.md. Ampliados Auditoria.txt y tareas_pendientes.txt.
- Hallazgos: DAO CRUD sin validación central; FindOrCreate no reconcilia hojas existentes; getters con efectos laterales; seeds operativos; Historial_Estados sin ID visible; relaciones por nombre; BackupManager tolera fallos por tabla y puede reportar éxito parcial; consulta técnica simulada.
- Alcance estático parcial. No se revisó aún el dispatcher completo ni todos los handlers/archivos. No se modificó código funcional; no hubo pruebas runtime ni acceso/escritura a Sheets/Drive.
- Gate 0 / F-33 sigue BLOQUEADO.
- Siguiente paso: inspeccionar dispatcher y mapear todas las acciones API a handlers; después continuar con recepción OI/OT, archivado, usuarios, notificaciones, métricas, Drive, firmas y consumidores frontend; actualizar la matriz de relaciones y el catálogo sin duplicar tickets.


## Continuidad — inventario API/handlers F-33 (2026-12-01)
- Nueva revisión estática de services/gos/gos-core.js: 3,325 líneas; identificadas acciones del switch doPost (aprox. líneas 2476–2525) y 49 funciones handlers/utilidades.
- Creado inventario_api_handlers_persistencia_F33_2026-12-01.md; actualizado Auditoria.txt, tareas_pendientes.txt y ChangesLogs.txt.
- Mapa ampliado a órdenes, OI/OT, recepción, portal, usuarios externos, técnicos, sectores, firmas, notificaciones, métricas, disponibilidad, ubicaciones, archivado y Drive.
- Riesgos: operaciones multi-hoja sin atomicidad/compensación visible; getters con side-effects; Users externo; automatismos que modifican datos; archivado copia-y-borra; contratos de autorización/actor/idempotencia no uniformes.
- No se modificó código funcional; no pruebas runtime ni acceso a Sheets/Drive. Gate 0/F-33 sigue BLOQUEADO.
- Siguiente paso: revisar en detalle doPost y handlers críticos (recepción OI/OT, usuarios, archivado, notificaciones, backup/Drive); luego mapear contratos frontend/API y validar relaciones/índices físicos.


## Continuidad — revisión de operaciones críticas F-33 (2026-12-01)
- Creado auditoria_operaciones_criticas_integridad_F33_2026-12-01.md; actualizados Auditoria.txt, tareas_pendientes.txt y ChangesLogs.txt.
- Revisados en código doPost, handleSaveVehicleReception, handleCreateOT, handleSaveOTDetails, handleArchiveOldOrders, handleDeleteUser, handleLockSlot, handleUnlockSlot y BackupManager.
- Hallazgos bloqueantes: identidad/actor no validado en dispatcher y payload; recepción puede reportar éxito parcial; createOT consume contador antes de comprobar duplicado y usa índice fijo; saveOTDetails no limita campos; archivado copia-y-borra sin verificación; unlockSlot no valida propietario; backup omite tablas y tolera fallos parciales.
- El LockService existente serializa llamadas dentro del mismo proyecto, pero no ofrece transacción multi-hoja ni coordinación entre deployments.
- No se modificó código funcional ni se ejecutaron pruebas. Gate 0 sigue BLOQUEADO.
- Siguiente paso: completar revisión de usuarios, autorización por acción, notificaciones, expiración/retrasos, métricas y frontend; consolidar la matriz de controles y pruebas mock.


## Continuidad — contratos frontend/API y arquitectura de servicios F-33 (2026-12-01)
- Revalidado Instrucciones.md, README.MD, Instrucciones.txt, tareas_pendientes.txt y checkpoint. Instrucciones.md mantiene procedimiento de auditoría/documentación antes de implementación; README y arquitectura_servicios_GOS establecen GOS independiente y CATALOG como única integración externa.
- Revisados main.js (328,698 caracteres), Utilidades/api-config.js, Motores de negocio/autenticacion.js, sincronizacion.js, reportes.js y portal.html.
- Se localizaron 62 llamadas routeAction literales y 39 pares servicio/acción únicos en main.js.
- Hallazgo: main.js aún llama AUTH/login, en contradicción con la norma CATALOG-only; API_ENDPOINTS conserva endpoints heredados AUTH/WRITE/USERS/FEEDBACK. No se afirma que todos los endpoints heredados se usen; sí se confirma uso de AUTH/login.
- Backend de servicio aún es doPost monolítico GOS_CORE; arquitectura objetivo establece ocho servicios/deployments independientes. Los motores de autenticación/sincronización/reportes revisados son stubs.
- routeAction envía {action,payload} sin identidad autenticada ni contexto confiable de actor; localStorage/AppState y requestorUsername no pueden tratarse como autoridad. Pendiente auditar portal real en Interfaces/HTML/portal.html.
- Creado auditoria_contratos_frontend_api_servicios_F33_2026-12-01.md; actualizados Auditoria.txt, tareas_pendientes.txt y ChangesLogs.txt.
- No se modificó código funcional ni se llamaron endpoints; no se usaron Sheets/Drive ni despliegues. F-33/Gate 0 sigue BLOQUEADO.
- Siguiente etapa: revisar frontend completo por módulos/Interfaces, portal, autenticación y rutas de sesión; conciliar contratos/acciones y construir pruebas mock aisladas.


## Continuidad — autenticación y portal del cliente F-33 (2026-12-01)
- Inspeccionados setupAuthListeners en main.js, Interfaces/HTML/portal.html, handleCreateOrder, handleGetClientPortalData, handleVerifyPassword y handleChangePassword.
- Confirmado AUTH/login activo; AppState.setUser recibe result.user, pero routeAction no adjunta sesión GOS verificable a llamadas GOS_CORE.
- Token portal: UUID al crear OI; el frontend usa fallback tok_<id> si falta order.token; backend exige coincidencia exacta y no se observó expiración/revocación/rotación. Parámetro ot se resuelve como ID de OI y se cruza con OT, creando ambigüedad.
- Portal devuelve firmaDigital y más campos de los que muestra; Interfaces/HTML/portal.html inserta datos API en innerHTML sin escape y usa fotos como src sin validar origen/formato: riesgo XSS.
- verifyPassword admite SHA-256 y texto plano; handleChangePassword no exige currentPassword y no valida sesión GOS.
- Creado auditoria_autenticacion_portal_cliente_F33_2026-12-01.md; actualizados Auditoria.txt, tareas_pendientes.txt y ChangesLogs.txt.
- Sin cambios funcionales, llamadas a endpoints, escrituras de Sheets/Drive ni despliegues. Gate 0/F-33 continúa BLOQUEADO.
- Siguiente paso: revisar módulos y vistas restantes por exposición de datos, uso de innerHTML, actor declarado, acciones API y dependencias heredadas; luego consolidar matriz de aceptación de seguridad y contratos mock.


## Continuidad — inventario XSS frontend (2026-12-01)
- Búsqueda estática de main.js encontró 106 asignaciones innerHTML. El conteo incluye plantillas estáticas/estados de carga; no implica que todas sean vulnerables.
- Candidatos dinámicos: autocompletados de ubicaciones/clientes/vehículos, historial, listados y mensajes de error. Riesgo del portal confirmado en revisión anterior.
- Creado inventario_sinks_innerHTML_XSS_GOS_2026-12-01.md; actualizados Auditoria.txt, tareas_pendientes.txt y ChangesLogs.txt.
- Próxima actividad: clasificar cada sink por origen/contexto y diseñar corrección con DOM APIs/allowlists y pruebas XSS mock. Sin cambios funcionales ni pruebas navegador.



## Continuidad — norma de pruebas Beta y resiliencia de herramientas (2026-12-01)
- Registrada nueva norma en Instrucciones.txt: pruebas que requieren deployment Apps Script deben constar en pruebas_beta.md; estado IMPLEMENTADA exige pruebas locales aplicables, Code Review y comparación manual contra respaldo; los fallos de Actions/CLI/Node.js requieren alternativas seguras sin debilitar calidad.
- Creado pruebas_beta.md con plantilla y nueve casos pendientes (autenticación, F-33, OI/OT, agenda, Drive/backup, portal QR, reportes, CATALOG y contratos entre servicios).
- Actualizados Auditoria.txt y tareas_pendientes.txt. Las tareas históricas no se marcaron en bloque como implementadas; se exige revisar evidencia individual antes de cambiar estados.
- No hubo cambios funcionales, despliegues ni pruebas Beta. Gate 0 permanece BLOQUEADO.
- Siguiente paso: continuar auditoría de vistas y módulos restantes, clasificar fuentes de datos y sinks dinámicos, revisar filtros sectoriales y acciones con actor declarado; aplicar métodos alternos si una herramienta de GitHub/CLI/Node falla.



## Continuidad — aislamiento sectorial y renderizado dinámico (2026-12-01)
- Inspeccionados handlers de órdenes, clientes, técnicos y ubicaciones, el estado de sesión de main.js, routeAction y motores Consultas/Despachador.
- Creado auditoria_aislamiento_sectorial_renderizado_GOS_2026-12-01.md.
- Hallazgos H-104 a H-108/GOS-RV-082 a GOS-RV-086: listados completos sin filtro sectorial en backend; filtro de órdenes solo en frontend; agenda conserva datos completos en IndexedDB; localStorage restaura actor manipulable; innerHTML interpola valores de ubicaciones, técnicos y órdenes; ubicaciones no se filtran por división.
- Hallazgo adicional: getOptimalTechnicianForJob calcula score pero no lo usa y fallback no asegura elegibilidad.
- No se modificó código funcional ni se ejecutaron pruebas locales, Code Review, comparación de respaldos o despliegues. Casos Beta deben registrarse en pruebas_beta.md al definir implementación.
- Gate 0/F-33 permanece BLOQUEADO.
- Siguiente paso: completar clasificación contextual de sinks, revisar acciones restantes y matriz de exposición por recurso/rol; después preparar mocks negativos de aislamiento y XSS.

## Verificación de rama tras documentación de auditoría (2026-12-01)
- Comparación GitHub `main...v1_work`: estado ahead; 520 commits adelante y 0 detrás. Base main observada: be1d051e85f2eb296171e88a5b08a6b9144b5dec. main permanece sin modificaciones por esta sesión.
- Los archivos de norma, registro Beta, auditoría sectorial, tareas y changelog están en v1_work. Último bloque documental incluye pruebas_beta.md y auditoria_aislamiento_sectorial_renderizado_GOS_2026-12-01.md.
- Esta comparación confirma divergencia de ramas, no equivale a Code Review, pruebas de integración ni aprobación de despliegue.
- Gate 0/F-33 sigue BLOQUEADO. No se marcaron tareas funcionales como IMPLEMENTADAS porque no se realizaron pruebas locales, comparación de código contra respaldos ni Code Review de implementación.



## Continuidad — autorización por acción y límites de confianza (2026-12-01)
- Revisado dispatcher doPost y handlers de contraseñas, OT, agenda, indisponibilidad, firmas, métricas, viajes, ubicaciones y reasignación.
- Creado auditoria_autorizacion_acciones_GOS_2026-12-01.md.
- Registrados H-109 a H-116/GOS-RV-087 a GOS-RV-094: ausencia de guard central, cambio de contraseña sin currentPassword obligatorio, escritura OT sin allowlist, agenda/indisponibilidad con datos de payload, firmas sin ownership, métricas e historial sin alcance, división de ubicación manipulable y reasignación/configuración sin autorización visible.
- No hubo cambios funcionales, pruebas mock, Code Review, comparación de código contra respaldo ni despliegues. Gate 0/F-33 sigue BLOQUEADO.
- Siguiente: cerrar inventario de acciones del dispatcher y construir matriz RBAC acción-recurso-rol-sector con criterios de rechazo; después diseñar harness local/mock para ejecutar casos negativos sin tocar Apps Script desplegado.



## Continuidad — matriz RBAC preliminar (2026-12-01)
- Revisada la política RBAC resuelta previamente y la arquitectura de ocho servicios; creada matriz_RBAC_accion_recurso_GOS_2026-12-01.md.
- La matriz define perfiles de referencia, permisos atómicos, deny-by-default, reglas de alcance y pruebas locales propuestas. Los permisos no resueltos permanecen condicionados; ocho decisiones de negocio requieren validación histórica antes de codificarse.
- Sin cambios funcionales, sin pruebas ejecutadas, sin despliegues. Gate 0/F-33 permanece BLOQUEADO.
- Siguiente: contrastar los permisos condicionados con requisitos históricos y cerrar el inventario completo de acciones del dispatcher; preparar harness mock para autorización y pruebas negativas.


## Continuidad — clasificación contextual de sinks XSS y contratos API (2026-12-01)
- HEAD inicial de esta sesión verificado en GitHub: `32a3d6874378c2698dd6825122f5659ff08ca280`; base `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Tras registrar la auditoría `auditoria_clasificacion_sinks_XSS_GOS_2026-12-01.md`, commit documental: `7c486eae86d16f985cb83b8b2958764f1e44c117`.
- Recuento reproducible de `main.js`: 6,398 líneas y 106 asignaciones a `.innerHTML`. Se corrige el valor histórico 109 en tareas pendientes mediante nota de conciliación, sin borrar historial.
- Se clasificaron los sinks por fuente y contexto; portal público presenta interpolación directa de campos backend en HTML y atributos, riesgo XSS confirmado como patrón.
- Inventario del dispatcher: 50 acciones en switch; 62 llamadas `routeAction` en `main.js`, 40 pares servicio/acción únicos (38 GOS_CORE, AUTH/login y CATALOG/getCatalogData). No hay pares GOS_CORE del frontend sin handler; 12 acciones del dispatcher no tienen invocación literal en main.js y requieren rastreo de otros consumidores antes de considerarlas huérfanas.
- No se modificó código funcional; no se ejecutaron pruebas de navegador/mocks, endpoints, Apps Script ni despliegues.
- Gate 0/F-33 permanece BLOQUEADO.
- Próximo paso: completar clasificación de consumidores API en archivos restantes y conciliar los hallazgos de XSS con las tareas GOS-RV-004/GOS-RV-084 existentes; preparar pruebas locales negativas y continuar revalidación histórica.


## Registro de commit — contexto personal GOS (2026-12-01)
- Actualizado `contexto_personal_GOS.md` con la continuidad de esta sesión y el siguiente paso; commit de contexto: `eb0f8a4e55402108937bde124f3d71d1cd2b99f8`.
- El registro se incorpora al checkpoint inmediatamente después del commit de contexto. Sin cambios funcionales ni pruebas runtime.


## Registro de commit — Auditoría XSS y contratos API (2026-12-01)
- Añadida a `Auditoria.txt` la clasificación contextual de 106 sinks, la corrección del conteo histórico 109 y la conciliación del dispatcher. Commit: `796212a69dd6accf475aca45b89bd5210ea9d59f`.
- El expediente detallado permanece en `auditoria_clasificacion_sinks_XSS_GOS_2026-12-01.md`.
- No se modificó código ni se ejecutaron pruebas de runtime. Checkpoint actualizado tras el commit documental.


## Registro de commit — tareas pendientes XSS/API (2026-12-01)
- Conciliado en `tareas_pendientes.txt` el recuento de 106 sinks y el avance parcial del mapa de acciones, sin cerrar tareas de implementación. Commit: `7cf128de1d52dee0524075cd8d07871703de5e7e`.
- Las doce acciones sin llamada literal en main.js quedan como rastreo pendiente, no como handlers huérfanos confirmados. Checkpoint actualizado tras el commit.


## Registro de commit — solicitud original de continuidad (2026-12-01)
- Añadida a `Instrucciones.txt` la solicitud original de continuidad de esta sesión, conservando su redacción. Commit: `fdc5610dd1c518281106c55d12a52930c19e7425`.
- Se conserva `Instrucciones.md` como única fuente normativa vigente. Checkpoint actualizado tras el registro.


## Registro de commit — ChangesLogs (2026-12-01)
- Añadido el resumen de clasificación XSS, conciliación del mapa API y archivos documentales actualizados a `ChangesLogs.txt`. Commit: `19acd9aae86f4d049a142884915e6673f1835de4`.
- No se ejecutaron pruebas funcionales ni despliegues. Checkpoint actualizado tras el commit.


## Registro de commit — rastreo de consumidores API (2026-12-01)
- Se amplió `auditoria_clasificacion_sinks_XSS_GOS_2026-12-01.md` con búsqueda en módulos de negocio, portal, helpers y despachadores. Commit: `726d767be293d6a3cdea52aa7d5a53004048cf44`.
- Las doce acciones sin llamada literal en main.js tampoco tienen consumidor frontend localizado en los archivos revisados; no se declaran huérfanas hasta revisar triggers, clientes externos y llamadas backend internas.
- Se mantiene la prohibición de retirar/modificar acciones sin trazabilidad. Checkpoint actualizado tras el commit.


## Cierre de actividad — continuidad y auditoría XSS/API (2026-12-01)
### Estado real de GitHub
- HEAD de `v1_work` antes de este checkpoint: `e61954e5686499c9715ae20d82d85ff31628d6bc`.
- Comparación con `main`: 545 commits ahead / 0 behind; base `main` = `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Rama `main` no se modificó. El último commit de esta actividad actualiza únicamente documentación/checkpoint.

### Documentación de inicio de sesión — control honesto
- Leídos completos: `Instrucciones.md`, `README.MD`, `arquitectura_estructura_GOS.md`, `pruebas_beta.md`, y expedientes específicos de autorización, sinks XSS y contratos inspeccionados.
- Revisados por secciones/últimos registros, pero todavía no completados línea por línea: historial completo de `checkpoint.md`, `plan_de_trabajo_gos.md`, `tareas_pendientes.txt`, `Auditoria.txt`, `Instrucciones.txt`, `ChangesLogs.txt` y `arquitectura_servicios_GOS.md`. La lectura histórica integral continúa como parte del Gate 0; no se declara cerrado el protocolo documental.

### Trabajo realizado
- Clasificación contextual de 106 sinks `.innerHTML` y patrón XSS del portal.
- Recuento anterior 109 conciliado sin borrar historial.
- Inventario de 50 acciones dispatcher, 62 llamadas routeAction y 40 pares únicos en main.js.
- Rastreo de consumidores adicionales en portal, módulos de negocio, helpers y despachadores; doce acciones sin consumidor frontend localizado quedan pendientes de revisar contra triggers, clientes externos y llamadas backend internas.
- Actualizados `Auditoria.txt`, `tareas_pendientes.txt`, `Instrucciones.txt`, `ChangesLogs.txt`, `contexto_personal_GOS.md` y el expediente XSS/API.

### Pruebas y límites
- Pruebas realizadas: análisis estático reproducible de asignaciones `.innerHTML`, conteo de llamadas routeAction, comparación de acciones frontend contra dispatcher y búsqueda de consumidores en archivos indicados.
- No ejecutadas: pruebas unitarias/mocks, navegador/XSS dinámico, Apps Script, endpoints, Sheets/Drive, concurrencia real ni despliegues.
- No se modificó código funcional. No se marca ninguna tarea funcional como IMPLEMENTADA.
- Gate 0/F-33 permanece BLOQUEADO.

### Siguiente paso exacto
1. Completar lectura documental histórica en el orden de `Instrucciones.md`, registrando cada documento terminado.
2. Revisar triggers/ejecuciones programadas y posibles clientes externos para las doce acciones backend sin consumidor frontend localizado; verificar también sus efectos laterales y permisos.
3. Completar mapa frontend/API/dispatcher/handlers y reconciliarlo con matriz RBAC y tareas existentes.
4. Preparar mocks negativos XSS y autorización después de cerrar las dependencias documentales, sin tocar servicios reales.


## Registro de commit — ampliación de contexto personal (2026-12-01)
- Se actualizó `contexto_personal_GOS.md` con el rastreo adicional de consumidores y el siguiente paso exacto. Commit: `05fdcc8200e24115c9ad40e766056d8b1302231b`.
- Se conserva el estado de lectura documental parcial indicado en el cierre anterior; no se afirma Gate 0 cerrado.


## Continuidad — infraestructura Apps Script, triggers y RBAC (2026-12-01)
- HEAD de entrada verificado: `46809a17db91379f20bfe9f269bb055618cd1b2f`; `main...v1_work`: 548 ahead / 0 behind; base main `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Completada inspección del árbol Git (115 entradas) y escaneo de 18 fuentes ejecutables. No hay manifiesto/clasp/workflow/harness GOS ni ocho deployments versionados. No se hallaron triggers en código; triggers manuales live siguen sin verificar.
- Se documentaron doce acciones sin consumidor frontend localizado; varias mutadoras/destructivas continúan en el dispatcher y no pueden considerarse inaccesibles.
- Se creó `auditoria_infraestructura_apps_script_triggers_GOS_2026-12-01.md`; se amplió `matriz_RBAC_accion_recurso_GOS_2026-12-01.md` con decisiones históricas y deny-by-default.
- Node/npm disponibles; no hay checkout local ni runner, por lo que no se ejecutaron pruebas. BETA-GOS-001..009 permanecen pendientes.
- Sin cambios funcionales, endpoints, triggers, Apps Script, Sheets/Drive ni despliegues.
- Gate 0/F-33 sigue BLOQUEADO. Próximo paso: completar la reconciliación histórica y la matriz de persistencia/relaciones; después crear harness mock y ejecutar pruebas locales de schema, RBAC, XSS e idempotencia.


## Registro de commit — auditoría de infraestructura Apps Script y RBAC (2026-12-01)
- Commit documental: `62c419aa5a1900cd4a9b03500666abcd581a8036`.
- Mensaje: `docs(gos): audit Apps Script deployment and RBAC readiness`.
- Archivos: `auditoria_infraestructura_apps_script_triggers_GOS_2026-12-01.md`, `Auditoria.txt`, `tareas_pendientes.txt`, `ChangesLogs.txt`, `Instrucciones.txt`, `contexto_personal_GOS.md`, `matriz_RBAC_accion_recurso_GOS_2026-12-01.md` y este checkpoint.
- Code Review documental: se revisó el diff; solo agrega evidencia, concilia permisos históricos y actualiza continuidad. No modifica código funcional ni configuración de servicios.
- Se actualizó la referencia de rama a 549 commits ahead / 0 behind; main no se modificó.


## Continuidad F-33 — inventario de esquema y relaciones (2026-12-01)
- Revisión estática completa de los nombres de tabla y encabezados encontrados en `gos-core.js`.
- Conteo corregido: 17 definiciones initializeSystem + 24 nombres literales de findOrCreateSheet; 13 coincidentes; unión 28. Once nombres adicionales fuera del inicializador; cuatro definiciones solo aparecen en el bucle dinámico.
- Creado `inventario_esquema_tablas_columnas_GOS_F33_2026-12-01.md`; actualizada `arquitectura_estructura_GOS.md` con árbol real de 115 entradas y tabla de 28 recursos.
- Identificados 12 esquemas sin ID propio/encabezados verificables; Usuarios local sin esquema; Ordenes_Archivo sin encabezados; Log_Rendimiento ID reutilizado; relaciones por texto; BackupManager 10/28.
- Sin cambios funcionales, sin pruebas mock, sin Apps Script, Sheets/Drive ni despliegues.
- Siguiente paso: completar la matriz handler->tabla->columna->efecto y rastrear todos los índices físicos/semillas; definir ownership, claves y relaciones aprobadas antes de diseñar SchemaRegistry. Gate 0/F-33 sigue BLOQUEADO.


## Registro de ampliación — pruebas F-33 y arquitectura (2026-12-01)
- Actualizada `arquitectura_estructura_GOS.md` para distinguir inventario estático de código y validación runtime.
- Añadidos casos F33-SCH-10..14, F33-REL-01..03, F33-BKP-04, F33-SEED-02 y F33-API-01..02 a `matriz_pruebas_F33_Gate0_2026-12-01.md`.
- Actualizados Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y contexto_personal_GOS.md.
- Todos los casos permanecen pendientes de ejecución. Sin cambios funcionales, mocks, Apps Script, Sheets/Drive ni despliegues.


## Registro de commit — ampliación de matriz de pruebas F-33 (2026-12-01)
- Commit documental: `2ca45b1cc3d6fdc979e027a9ac07ceaebba81a29`.
- Mensaje: `docs(gos): extend F33 schema and relation test matrix`.
- Archivos: `arquitectura_estructura_GOS.md`, `matriz_pruebas_F33_Gate0_2026-12-01.md`, `Auditoria.txt`, `tareas_pendientes.txt`, `ChangesLogs.txt`, `contexto_personal_GOS.md` y este checkpoint.
- Revisión del diff: únicamente documentación/matriz de pruebas; sin cambios funcionales.
- Comparación posterior: 552 commits ahead / 0 behind; `main` intacta.


## Continuidad F-33 — matriz handler/persistencia (2026-12-01)
- Se mapearon estáticamente las 50 acciones del dispatcher a tablas/columnas y efectos directos/indirectos.
- Creada `matriz_handler_persistencia_columnas_GOS_F33_2026-12-01.md`; ampliados `inventario_api_handlers_persistencia_F33_2026-12-01.md`, Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y plan.
- Se separaron queries puras de consultas mutadoras y se identificaron las operaciones multihoja, accesos físicos y proyecciones sensibles.
- Sin cambios funcionales, sin tests mock ni runtime. Próximo: consolidar ownership y reglas de columnas por dominio; mapear índices posicionales y seeds restantes; diseñar harness. Gate 0/F-33 sigue bloqueado.


## Registro de commit — matriz handler/persistencia F-33 (2026-12-01)
- Commit documental: `837961809ffab91eb5798c88af8c7664f24b2531`.
- Mensaje: `docs(gos): map all dispatcher persistence effects`.
- Archivos: `matriz_handler_persistencia_columnas_GOS_F33_2026-12-01.md`, `inventario_api_handlers_persistencia_F33_2026-12-01.md`, `Auditoria.txt`, `tareas_pendientes.txt`, `ChangesLogs.txt`, `plan_de_trabajo_gos.md`, `contexto_personal_GOS.md` y este checkpoint.
- Revisión documental del diff completada; sin código funcional. Se registran 50 acciones y funciones internas con side-effects.
- La siguiente actividad es completar ownership y mapeo de índices posicionales/seeds; no iniciar implementación.


## Continuidad F-33 — índices físicos y semillas (2026-12-01)
- Se rastrearon índices físicos y columnas asumidas en Users externo, Historial_Estados, Ordenes_Trabajo, Tecnicos, Configuracion, Firmas_Tecnicos, Reporte_Horas_Extras y Usuarios_Sectores.
- Creado inventario_indices_seeds_compatibilidad_GOS_2026-12-01.md.
- Documentadas 7 categorías de seeds y la dependencia del bootstrap respecto a Configuracion vacía.
- Añadidas pruebas F33-COMP-01..05 y F33-SEED-03..04.
- Sin cambios funcionales ni tests ejecutados. Siguiente: ownership de tablas por dominio, esquema GOS de usuarios y plan reversible; completar revisión de semillas y referencias dinámicas. Gate 0/F-33 sigue bloqueado.


## Registro de commit — índices físicos y semillas F-33 (2026-12-01)
- Commit documental: `61ad1aa690cb6a251aab8573989ef48b7e43969b`.
- Mensaje: `docs(gos): audit positional indexes and seed compatibility`.
- Archivos: `inventario_indices_seeds_compatibilidad_GOS_2026-12-01.md`, matriz de pruebas F-33, Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt, plan y contexto.
- Revisión documental del diff completada; no se modificó código funcional.
- Comparación posterior: 556 commits ahead / 0 behind; main permanece intacta.


## Continuidad F-33 — propiedad única de tablas por servicio (2026-12-01)
- Creada matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md con propietario propuesto para 28 tablas y cuatro entidades nuevas candidatas.
- Actualizada arquitectura_servicios_GOS.md con el modelo de propiedad única y comandos entre dominios.
- Se separa Users/perfil GOS-Admin de Credenciales/GOS-Auth; Reception solicita mutaciones OT a Orders; Dispatch solicita asignaciones a Orders; Scheduler administra Reservas; Reports escribe solo agregados; Files administra archivos; Admin posee registros centrales.
- Sin cambios funcionales ni pruebas mock/runtime. Próximo: completar definición de entidades nuevas y contratos de comandos, migración de usuarios, idempotencia/compensaciones; después harness. Gate 0/F-33 sigue bloqueado.


## Registro de commit — propiedad única de tablas por servicio (2026-12-01)
- Commit documental: `ecaf47817a6a5784ca5fb054da224345b19486b4`.
- Mensaje: `docs(gos): define single-writer ownership across services`.
- Archivos: `matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md`, `arquitectura_servicios_GOS.md`, Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt, plan, contexto y checkpoint.
- Revisión del diff: documentación y propuesta de propiedad única; no modifica código funcional ni despliegues.
- Comparación posterior: 558 commits ahead / 0 behind; main intacta.


## Continuidad de identidad — GOS-Auth/GOS-Admin (2026-12-01)
- Creado plan_migracion_usuarios_GOS_AUTH_ADMIN_2026-12-01.md.
- Verificado frontend: AUTH/login, objeto user en localStorage, restauración sin verificación y routeAction sin contexto de identidad.
- Verificado backend: Users externo, IDs por data.length, índices A:H, SHA-256 sin salt/texto plano, currentPassword opcional; Usuarios local sin esquema.
- Definido esquema objetivo Usuarios/Credenciales/Usuarios_Sectores y migración read-only reversible.
- Auth emite contexto firmado; cada deployment lo verifica localmente, sin introspección/refresh redundante. KDF/firma aún requieren PoC Apps Script.
- Añadidas pruebas F33-AUTH-01..09. No se accedió a cuentas reales ni se modificó código. Gate 0/F-33 bloqueado.


## Registro de commit — migración de identidad GOS-Auth/GOS-Admin (2026-12-01)
- Commit documental: `f2ee489d07ebec9a1e0f48cc72697a09136c1d62`.
- Mensaje: `docs(gos): define auth and admin identity migration`.
- Archivos: plan de migración de usuarios/credenciales, arquitectura de servicios, matriz F-33, Auditoria, tareas, ChangesLogs, plan, contexto y checkpoint.
- Revisión documental: solo contratos/planes y pruebas; sin modificación funcional ni lectura/escritura de cuentas reales.
- Próximo paso: preparar harness aislado para verificar KDF/firma y migración; aún no seleccionar algoritmo ni hacer cutover sin PoC Apps Script.


## Continuidad — harness de pruebas GOS-RV-021 (2026-12-01)
- Preparado package.json con npm test, tests/gos/static-audit.test.js (12 pruebas), tests/gos/README.md y workflow .github/workflows/gos-static-audit.yml.
- El harness usa Node 22 y no tiene dependencias externas, endpoints, Apps Script, Sheets/Drive ni despliegues.
- Las pruebas son caracterización estática de la línea base; los marcadores de riesgo no certifican seguridad.
- Ejecución pendiente de verificar en GitHub Actions; no declarar PASS hasta leer el resultado.


## Resultado de harness — primera ejecución (2026-12-01)
- GitHub Actions run 46656125220, commit 934d8b407879d401bd5f4469fece6cdad92a822b: SUCCESS.
- Job static-audit: 11/11 PASS, 0 FAIL; Node 22.23.5/npm 10.9.9; pruebas ~46 ms.
- Se amplía el harness a 12 pruebas (nuevo marcador de ausencia de validación central del dispatcher) y se actualizan actions checkout/setup-node a v5 por aviso de runtime Node20.
- La ejecución es estática y no certifica Apps Script/Sheets/Drive ni comportamiento runtime. Nuevo run pendiente.


## Continuidad — harness mock Apps Script (2026-12-01)
- Añadido tests/gos/mocks/apps-script.js con implementaciones falsas en memoria para SpreadsheetApp, DriveApp, LockService, PropertiesService, Utilities y ContentService.
- Añadido tests/gos/runtime-characterization.test.js con nueve pruebas: initializeSystem/idempotencia, reparación de headers, duplicados, bootstrap parcial, colisión de IDs, saveOTDetails libre, changePassword sin current, verifyPassword plaintext y BackupManager 10/28.
- Las pruebas caracterizan comportamiento actual y defectos; no son aceptación funcional. Sin endpoints ni recursos Google.
- Próximo: ejecutar workflow, corregir errores del mock sin ocultar fallos; luego añadir pruebas de RBAC, FSM, idempotencia OI/OT y portal.


## Norma registrada — publicación automática de GitHub Pages (2026-12-01)
- El usuario autorizó continuar commits/cambios exclusivamente en v1_work aunque Pages publique automáticamente; usa Pages para verificar cambios funcionales.
- Pages deja de ser un bloqueo para esta rama.
- main intacta. La autorización no permite despliegues Apps Script ni acceso/escritura en datos reales.
- Siguiente: continuar las actividades Gate 0 y harness pendientes; validar 21/21 en Actions y avanzar a pruebas de aceptación mock, sin declarar certificación.


## Continuidad — GOS-RV-022 (2026-12-01)
- Identificado H-105: mock openById aceptaba cualquier ID desconocido como GOS.
- Cambio de harness planeado/implementado: whitelist de IDs sintéticos y error para IDs no autorizados, con prueba runtime de aislamiento.
- Se mantiene código productivo intacto. Estado sujeto a CI, Code Review y comparación de respaldo.
- Próximo: CI para suite de caracterización y endurecimiento incremental del harness; Gate 0 aún bloqueado para despliegues y recursos reales.


## GOS-RV-022 — cerrado con validación de harness (2026-12-01)
- Commit de cambio: 9b31bfe836a9998133b994445019302d819d43fa.
- Mock SpreadsheetApp.openById ahora permite únicamente GOS_TEST y LEGACY_USERS_TEST; otros destinos lanzan excepción.
- Añadida prueba de aislamiento runtime.
- CI run 46690174399: 22/22 PASS, sin fallos.
- Code Review y comparación manual contra respaldo: PASS para el alcance; cambios limitados al mock, prueba y registros.
- Estado: IMPLEMENTADA (CI/local). Apps Script/Beta sigue pendiente Gate 0.
- Próximo: añadir pruebas de aceptación negativas y positivos de seguridad en capas (sesión, actor, permisos/sector) sin alterar código productivo hasta cerrar Gate 0.


## Continuidad — GOS-RV-023 diseño de aceptación de seguridad (2026-12-01)
- Verificado HEAD v1_work: 859eee9c5c42efff304506a5d277bdadd78ce06b; main: be1d051e85f2eb296171e88a5b08a6b9144b5dec; main intacta.
- Se preparó matriz SEC-01..14 para sesiones, actor, rol, sector, permisos, acciones sensibles, bloqueo e idempotencia; documento `diseno_aceptacion_seguridad_GOS_RV-023.md`.
- No se modificó código productivo ni se simularon resultados de aceptación. Los escenarios son diseño, algunos bloqueados por contrato de sesión/KDF y Gate 0.
- Próximo paso: avanzar hacia pruebas de caracterización de límites de autorización aprovechando código real, sin introducir fake pass; revisar el contrato de acción/handler y preparar fixtures aislados.


## GOS-RV-024 — caracterización de liberación de reservas (2026-12-01)
- Hallazgo H-106: unlockSlot libera cupos coincidentes usando fecha/slot sin validar actor, propietario o sector.
- Se añadió marcador runtime de caracterización sintético; no es aceptación ni modifica código productivo.
- Pendiente: definir propiedad/actor con contrato de identidad y corregir el handler; comprobar no-mutación de reservas ajenas.
- Próximo: ejecutar CI del harness actualizado, revisión y comparación contra respaldo.


## Continuidad de sesión — GOS-RV-025 / caracterización de LockService (2026-12-01)
- Se recuperó y verificó la rama autorizada `v1_work`; comparación actual con `main`: 569 commits ahead, 0 behind; `main` permanece en `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- La lectura normativa de `Instrucciones.md` se realizó en los fragmentos disponibles: procedimiento obligatorio, protocolo documental, investigación por implementación, F-33, respaldos GOS separados de CATALOG y revalidación histórica. La lectura completa de todos los documentos base sigue pendiente de reconciliación, no se afirma terminada.
- Se añadió una caracterización en `tests/gos/runtime-characterization.test.js`: al enviar una acción sintética no soportada a doPost, el harness verifica respuesta de error y conteo de adquisición/liberación de ScriptLock.
- Commit del test: `c4bc0177689bd61f84a99463796149b93b2ae986`. En este commit inicial el checkpoint no quedó incluido; se corrige inmediatamente con este commit documental de continuidad. No se considera aprobada hasta ejecutar CI.
- No se ejecutó Apps Script ni se accedió a recursos reales. No se ha podido ejecutar npm test localmente en este entorno; debe verificarse CI por método alterno.
- Próximo: documentar GOS-RV-025 en auditoría/tareas/contexto, verificar CI, revisión y comparación de alcance; continuar ampliando mocks independientes sin falsear aceptación ni Gate 0.


## Resultado CI — GOS-RV-025 (2026-12-01)
- GitHub Actions run 46694084482, commit de prueba `c4bc0177689bd61f84a99463796149b93b2ae986`: SUCCESS.
- Job `static-audit`: 24/24 PASS, 0 FAIL, 0 skipped. El test nuevo confirma adquisición y liberación del lock ante acción no soportada.
- Logs revisados directamente; el test pasó. Esto caracteriza el mock y flujo doPost, no valida lock en Apps Script real.
- Revisión manual del diff: test añadido únicamente al archivo runtime-characterization.test.js; no altera código productivo. Comparación con respaldo lógico (contenido previo obtenido de GitHub) confirma que el agregado está acotado.
- No certifica Gate 0 ni seguridad funcional; pruebas Beta siguen pendientes.


## Registro de commit — GOS-RV-025 (2026-12-01)
- Se actualizó `Auditoria.txt` para registrar el test sintético de ciclo LockService y resultado CI 24/24 PASS. Commit documental: 396f45dbb7a1b660b5b64edfb3b0d3e919bdad52.
- Sin cambios productivos ni acceso a Apps Script/Google real. `main` permanece protegida e intacta.


## Registro de commit — GOS-RV-025 (2026-12-01)
- Se actualizó `tareas_pendientes.txt` para registrar el test sintético de ciclo LockService y resultado CI 24/24 PASS. Commit documental: 5d927f069bf2eec6ee540bb7a2676d4151d71174.
- Sin cambios productivos ni acceso a Apps Script/Google real. `main` permanece protegida e intacta.


## Registro de commit — GOS-RV-025 (2026-12-01)
- Se actualizó `contexto_personal_GOS.md` para registrar el test sintético de ciclo LockService y resultado CI 24/24 PASS. Commit documental: 2fe918d808cd38ded8e7d34c271c17640b4a1533.
- Sin cambios productivos ni acceso a Apps Script/Google real. `main` permanece protegida e intacta.


## Registro de commit — GOS-RV-025 (2026-12-01)
- Se actualizó `ChangesLogs.txt` para registrar el test sintético de ciclo LockService y resultado CI 24/24 PASS. Commit documental: bcce4cec4767843c7b5acf42c6262f9ba4b79188.
- Sin cambios productivos ni acceso a Apps Script/Google real. `main` permanece protegida e intacta.


## Continuidad — GOS-RV-026 / liberación de lock ante excepción (2026-12-01)
- Se añadió test sintético que provoca una excepción en el handler `lockSlot` con fixtures incompletos y verifica que doPost devuelve error y libera ScriptLock.
- Commit del test: `7d91db7eec385c87a77ddbba846931ffecb63467`. Resultado CI pendiente de consulta; no se marca aprobado todavía.
- Se documentó GOS-RV-025 en Auditoria.txt, tareas_pendientes.txt, contexto_personal_GOS.md y ChangesLogs.txt; sus commits quedaron acompañados por checkpoints.
- Próximo: obtener CI para GOS-RV-026, revisar test/fixture y continuar con pruebas negativas de mocks, sin Apps Script real.


## GOS-RV-026 — corrección de caracterización (2026-12-01)
- CI inicial del commit `7d91db7eec385c87a77ddbba846931ffecb63467` falló 24/25: fixture de `lockSlot` no provocó excepción y el handler respondió `success`. La prueba esperaba `error`; el supuesto de test era incorrecto, no un fallo de liberación de lock.
- Se corrigió la expectativa y nombre de la prueba para registrar el comportamiento real observado en el mock: lockSlot con fixture vacía responde success y doPost libera ScriptLock.
- Commit correctivo: `c60d0a194f4189974bfd462e759131513ab77136`; CI de confirmación pendiente.
- La respuesta success con fixture incompleta queda como hallazgo de caracterización (no aprobación funcional); no se modifica código productivo.


## Registro de commit — GOS-RV-026 (Auditoria.txt)
- Registro actualizado en `Auditoria.txt`; commit a3d63ad9f99c320e64a658286affbce63ee5a851. Resultado confirmatorio CI run 46694430738: 25/25 PASS; se mantiene caracterización, no aceptación funcional.


## Registro de commit — GOS-RV-026 (tareas_pendientes.txt)
- Registro actualizado en `tareas_pendientes.txt`; commit 8c24190bc186c69cc55e2164275a894a4b5a17bc. Resultado confirmatorio CI run 46694430738: 25/25 PASS; se mantiene caracterización, no aceptación funcional.


## Registro de commit — GOS-RV-026 (contexto_personal_GOS.md)
- Registro actualizado en `contexto_personal_GOS.md`; commit d5407b8ccc8815375464a72fdcfd65af7c71c2b6. Resultado confirmatorio CI run 46694430738: 25/25 PASS; se mantiene caracterización, no aceptación funcional.


## Registro de commit — GOS-RV-026 (ChangesLogs.txt)
- Registro actualizado en `ChangesLogs.txt`; commit 9195041fff0acc42b36b4f64ec02b6f201601ec4. Resultado confirmatorio CI run 46694430738: 25/25 PASS; se mantiene caracterización, no aceptación funcional.


## Resultado CI — GOS-RV-026 (2026-12-01)
- Run 46694430738, commit `c60d0a194f4189974bfd462e759131513ab77136`: SUCCESS; 25/25 PASS, 0 FAIL, 0 skipped.
- Logs del job revisados; test corregido pasa y caracteriza success en fixture incompleta y release de ScriptLock.
- Sin código productivo. El hallazgo no autoriza handler ni esquema; sigue pendiente F-33/actor/propiedad.


## Registro de commit — CI confirmatorio RV-026
- ChangesLogs actualizado con resultado CI 25/25 PASS. Commit: f77b7557e76115728920d868f1b7fdd978f4557c.


## Continuidad — GOS-RV-025 fallos controlados de LockService (2026-12-01)
- HEAD de inicio verificado: 09397131b850d60250e1f0425b055b4cfc408f31; respaldo íntegro del mock y tests mediante blobs originales 9b00f08fedc1a057c3e99985a3b375414be5444b y 2e7144113c3277d6e40276f4111974b356597c7a.
- Auditoría de doPost: waitLock ocurre antes del dispatcher; si falla, lockAcquired permanece false y no se invoca releaseLock. finally captura errores de releaseLock y los envía a console.error.
- Siguiente cambio autorizado y acotado: inyección de fallos en el mock y dos pruebas de caracterización; no se modifica código productivo.
- Gate 0/F-33 sigue bloqueado; ninguna prueba mock equivale a validación de Apps Script real.


## Implementación — GOS-RV-025 fallos controlados de LockService
- Implementación en harness: mock configurable para fallo de waitLock/releaseLock y dos tests runtime añadidos.
- Archivos limitados a tests/gos/mocks/apps-script.js y tests/gos/runtime-characterization.test.js.
- Comparación previa: archivos originales respaldados en blobs daa256034f9664098d2a00518cdecc1b966f3163 y 75747dc57d87bb80d26b967d367bc7bc8f837088; cambios revisados por sustitución exacta y adición al final del archivo de pruebas.
- CI run 46695593059 sobre commit ce96fa5f6b901aa1ed02b09ff62a51acdc975054: SUCCESS, 27/27 PASS, 0 FAIL, 0 skipped; logs revisados.
- Code Review: aprobado para alcance test-only; diff contra respaldo revisado, sin cambios productivos ni archivos fuera del alcance.
- No equivale a prueba de LockService real, concurrencia o aceptación de F-33.


## Resultado y Code Review — GOS-RV-025 fallos LockService (2026-12-01)
- CI: run 46695593059, SUCCESS; 27/27 PASS, 0 FAIL, 0 skipped.
- Code Review manual: aprobado para el alcance de harness; los dos nuevos escenarios cubren timeout de adquisición y fallo de liberación. Los contadores distinguen intentos de operaciones exitosas.
- Diff cotejado con los blobs de respaldo; sin cambios en código productivo ni en archivos no previstos.
- Próximo: continuar con los escenarios restantes del harness y el inventario Gate 0. F-33 sigue bloqueado; pruebas Beta no ejecutadas.


## Siguiente subcaso — GOS-RV-025 excepciones internas y parseo (2026-12-01)
- HEAD de entrada: dff6be1e813183cf54843a77a325378aa3b3eb18.
- Auditoría: JSON.parse se ejecuta antes de adquirir ScriptLock; el dispatcher se ejecuta después de waitLock; las excepciones de handler pasan por catch y finally.
- Pruebas previstas: excepción provocada por payload ausente en lockSlot y JSON malformado antes de lock. Solo tests/mocks; no tocar código productivo.
- Gate 0/F-33 permanece bloqueado.


## Implementación — excepciones internas y parseo GOS-RV-025
- Se añadieron dos tests al archivo tests/gos/runtime-characterization.test.js.
- Respaldo exacto del archivo previo: blob 87cab78af5a81d099a870ca2c2d6cbf1d5e24007; el cambio consiste exclusivamente en dos bloques test añadidos al final.
- CI run 46696064235: SUCCESS, 29/29 PASS, 0 FAIL, 0 skipped; logs revisados.
- Code Review manual aprobado para alcance test-only; diff cotejado con blob de respaldo, sin cambios fuera de alcance.
- No se modificó mock ni backend productivo; no valida Apps Script real.


## Resultado y Code Review — excepciones internas y parseo GOS-RV-025
- CI run 46696064235, commit 8b9ff2becb0e234c6076a40a8bc0fe8f334d2908: SUCCESS, 29/29 PASS, 0 FAIL, 0 skipped.
- Los tests demuestran que la excepción del handler atraviesa finally y libera el lock mock; el error de parseo ocurre antes de adquirirlo y no intenta liberar.
- Code Review aprobado para el alcance de pruebas; respaldo revisado y sin modificaciones productivas.
- Continuar con los siguientes escenarios independientes de Gate 0/F-33; pruebas Beta permanecen pendientes.


## Siguiente subcaso — GOS-RV-051 exención de lock (2026-12-01)
- HEAD de entrada: e746c9892647991031c8b55a1ea6d38504cd0f9f.
- Auditoría de handleGetTechnicalConsultation: cálculo en memoria sin persistencia visible; doPost la excluye expresamente de waitLock.
- Prueba prevista: verificar datos de respuesta y contadores lock en cero; no ampliar exclusiones.


## Implementación — GOS-RV-051 exención de LockService
- Añadido test para getTechnicalConsultation: respuesta de categoría Moto y contadores de LockService en cero.
- Respaldo del test: blob 83aa5eca4dad127d2bf3819e37e3f585427cd011; cambio limitado a un bloque al final del archivo.
- CI run 46696491034: SUCCESS, 30/30 PASS, 0 FAIL, 0 skipped; logs revisados.
- Code Review manual aprobado; diff cotejado con respaldo, solo test añadido. No se modificó código productivo ni se amplió la lista de acciones exentas.


## Resultado y Code Review — GOS-RV-051 exención de LockService
- CI run 46696491034, commit 54b20dae94e4a594cad0b60e3aacde37192e60c1: SUCCESS, 30/30 PASS, 0 FAIL, 0 skipped.
- El test confirma que getTechnicalConsultation calcula la respuesta esperada para categoría Moto sin adquirir ni liberar ScriptLock.
- Code Review manual aprobado; diff comparado con respaldo, sin cambios de handler ni ampliación de exclusiones.
- No demuestra rendimiento/concurrencia real ni valida otros handlers GET. Gate 0/F-33 sigue bloqueado.


## Siguiente subcaso — GOS-RV-051 guard estático de exclusiones (2026-12-01)
- HEAD de entrada: a23c4afaae69172508d25aa6fd39a3fb7b310e28.
- Se observó que getOrders y otras consultas pueden ejecutar efectos laterales; el único bypass explícito de waitLock es getTechnicalConsultation.
- Próxima prueba: fijar estáticamente esa condición para impedir exclusiones amplias no auditadas. No cambiar backend.


## Implementación — guard estático GOS-RV-051
- Añadido test en tests/gos/static-audit.test.js para proteger la única exclusión explícita de ScriptLock.
- Respaldo del archivo: blob a8e0d592592fa3792391b524d17ecc1d08909f94; cambio acotado a un test al final.
- CI/Code Review pendientes; no se modifica el handler.


## Code Review bloqueante — GOS-RV-051 regex (2026-12-01)
- CI run 46696946465: FAILURE, 30/31 PASS; falla el guard estático por doble escape de la expresión regular.
- El código productivo no fue modificado; la condición fuente examinada sí coincide con la política prevista.
- Se registra observación bloqueante de prueba; debe corregirse y repetir ciclo completo, diff y CI antes de aceptar GOS-RV-051.


## Corrección — guard regex GOS-RV-051
- Se reemplazaron las dos expresiones regulares doblemente escapadas por regex literales correctamente escapadas.
- Respaldo del archivo previo: blob 55e8847ac8793c5b423b62762353a68243f26f87; diff limitado a dos líneas.
- CI/Code Review pendientes; el handler permanece sin cambios.


## Resultado y Code Review — GOS-RV-051 guard estático LockService
- CI run 46697254994, commit bb739d0f4f81106e7b61248dd687f6bcf703ae1f: SUCCESS, 31/31 PASS, 0 FAIL, 0 skipped.
- CI anterior 46696946465 falló 30/31 por doble escape del test; se registró el hallazgo y se corrigió con reinicio del ciclo.
- Code Review aprobado: dos regex corregidas, diff comparado con respaldo; sin cambios productivos.
- La exclusión única de getTechnicalConsultation queda protegida estáticamente. No se ha validado concurrencia real ni se han evaluado todos los GET para exención.


## Siguiente subcaso — timeout LockService GOS-RV-051
- HEAD de entrada: 32f41c34465efc36976f2d7f8db5365d81f7c03c.
- doPost usa waitLock(10000); el mock actual no registra argumentos. Se añadirá registro y aserciones para ruta protegida y consulta exenta.
- Solo mock/tests; no se cambia backend ni se afirma concurrencia real.


## Implementación — timeout waitLock GOS-RV-051
- Mock registra waitTimeouts; pruebas comprueban timeout de 10000 ms en ruta protegida y cero llamadas en getTechnicalConsultation.
- Respaldos de mock/test: ccacd51cf180118c54926814fe0a38eb3aee3390 y 23eef7392261b487247b7453ae7cd5e663d67cab.
- CI/Code Review pendientes; sin cambios productivos ni medición de tiempo real.


## Resultado y Code Review — timeout waitLock GOS-RV-051
- CI run 46697689148, commit 90305c97bddb003b61e886e4fc65e11e50063453: SUCCESS, 31/31 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; mock y aserciones cotejados contra respaldo. Se verifica el argumento de 10000 ms y la ruta exenta sin lock.
- No equivale a medición de latencia, estrés o concurrencia real. Gate 0/F-33 continúa bloqueado.


## Siguiente prueba F33-REC-01/02 — bootstrap parcial
- HEAD de entrada: d5011614fea0e1c37b8f995e8db228e2c214b2c7.
- initializeSystem crea 17 hojas en secuencia y no tiene rollback/catch; el fallo intermedio deja las anteriores creadas. Se auditará mediante error sintético de insertSheet y reintento.
- Solo caracterización mock; F-33 permanece bloqueado.


## Implementación — F33-REC-01/02 bootstrap parcial
- Añadido test runtime que inyecta fallo al crear Prioridades, verifica las dos hojas previas y reintenta hasta completar 17 hojas únicas.
- Respaldo del test: blob 5d14eb4c4ea78510a1d0c062770d2a12ba32d0b3; cambio limitado a un test al final.
- CI run 46698157821: SUCCESS, 32/32 PASS, 0 FAIL, 0 skipped; logs revisados.
- Code Review aprobado para test-only; diff cotejado con respaldo. No es prueba de bootstrap transaccional ni valida Sheets real.


## Resultado y Code Review — F33-REC-01/02 bootstrap parcial
- CI run 46698157821, commit 78bd39c00880b41b1c0d6bedcac407d883d1fa82: SUCCESS, 32/32 PASS, 0 FAIL, 0 skipped.
- El test fuerza fallo en Prioridades; observa Roles/Estados persistidas y un reintento que completa 17 hojas únicas.
- Code Review aprobado; respaldo revisado, sin cambios productivos.
- Limitación: no acredita atomicidad, reparación de encabezados, integridad de seeds ni comportamiento real de Sheets. F-33 sigue bloqueado.


## Implementación — F33-REC-03/04 encabezados y semillas parciales
- Dos pruebas nuevas: cabeceras incorrectas de hoja existente no se reparan; interrupción de seeds Sectores tras SEC001/SEC002 seguida de reintento deja el catálogo incompleto aunque responda success.
- Respaldo del test: blob 94036aad211ce35cdb0fef7597ee8e3339f67074.
- CI run 46699370928: SUCCESS, 34/34 PASS, 0 FAIL, 0 skipped; logs revisados.
- Code Review aprobado: diff limitado a pruebas/documentación; sin cambios productivos. F-33 sigue bloqueado.


## Resultado y Code Review — F33-REC-03/04 encabezados y seeds parciales
- CI run 46699370928, commit 3559200ac29cecf6720bc91ac26d08c1686d1b12: SUCCESS, 34/34 PASS, 0 FAIL, 0 skipped.
- Pruebas confirmaron: encabezados legacy permanecen sin validar aunque initializeSystem responda success; el reintento no completa semillas SEC003-SEC005 después del fallo parcial.
- Code Review: diff solo agrega pruebas y actualiza documentación; no cambia gos-core.js.
- Limitación: comportamiento caracterizado en FakeSpreadsheet; no es validación real de Sheets. Gate 0/F-33 permanece bloqueado.


## Siguiente prueba F33-REC-05/06 — contadores getNextId
- HEAD de entrada: 8da123343334a0e75baac8a033a39516e45a97a0.
- getNextId no valida que getHeaderMap contenga Clave/Valor y solo usa la primera coincidencia de Counter_<prefix>. Se probarán headers incompatibles y claves duplicadas.
- Solo caracterización mock, sin cambios funcionales ni escrituras reales.


## Implementación — F33-REC-05/06 contadores e índices
- Tests añadidos para IDs repetidos por headers Configuracion incompatibles y tratamiento first-match de claves Counter duplicadas.
- Respaldo del test: blob b42b596daed545b9b996ca1be1644924aa2a4a55.
- CI/Code Review pendientes; solo FakeSpreadsheet, sin cambios productivos.


## Resultado y Code Review — F33-REC-05/06 contadores
- CI run 46699810388, commit eaffd36a3eed83daeff4bd079605194f900d93c6: SUCCESS, 36/36 PASS, 0 FAIL, 0 skipped.
- Tests confirman repetición de identificadores con encabezados Configuracion incompatibles y falta de detección de Counter duplicados.
- Code Review aprobado; diff solo tests/documentación. No hay corrección funcional y no se autoriza producción.
- F-33 permanece bloqueado hasta definir esquema, PK/UK, migración y política de recuperación.


## Implementación — F33-REC-07/08 headers duplicados/no textuales
- Tests caracterizan que getHeaderMap conserva el último índice ante nombres repetidos y falla con celdas no textuales.
- Respaldo del test: blob 764a58bd3c576b875cfcfde254dc26b920cfeb4f. CI/Code Review pendientes; no se modifica backend.


## Observación CI — GOS-RV-052 fixture no textual
- CI run 46700140973: 37/38 PASS; fallo en test que usó null, normalizado a '' por FakeRange.getValues. Se registra y cambia a valor numérico 7 para probar trim sobre no-string.
- Test duplicados aprobado. No se modifica backend.


## Resultado y Code Review — F33-REC-07/08 headers
- CI run 46700338122, commit f43d6eae561555262466b2c2c62bbd2abd036e57: SUCCESS, 38/38 PASS, 0 FAIL, 0 skipped.
- El guard de headers duplicados confirma que prevalece el último índice; el de valor numérico confirma excepción al ejecutar trim.
- CI previo 46700140973 falló 37/38 por fixture null normalizado a ''. Se registró y corrigió a número 7.
- Code Review aprobado, sin cambios productivos. Gate 0/F-33 permanece bloqueado.


## Implementación — F33-SEED-05 relaciones demostrativas
- Test añadido: initializeSystem agrega tres mappings de usuario-sector predeterminados a hoja vacía.
- Respaldo del test: blob 1c016391eb3f1356997a8eec19a05294c1e5f3ae.
- CI run 46700665281: SUCCESS, 39/39 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado, solo test/documentación. Se mantiene como riesgo de contaminación, no como comportamiento aceptado.


## Resultado y Code Review — F33-SEED-05 Usuarios_Sectores
- CI run 46700665281, commit cbf8771c4299ec5df5c83adc86536cffcdd45ee3: SUCCESS, 39/39 PASS, 0 FAIL, 0 skipped.
- Se confirma que el bootstrap añade tres asociaciones usuario-sector demostrativas en una hoja vacía sin comprobar existencia/identidad de los usuarios.
- Code Review aprobado; diff test-only. Riesgo de relaciones huérfanas o asociaciones no autorizadas permanece abierto. No se ejecutó en Sheets real.


## Implementación — F33-SEED-06 idempotencia de catálogos completos
- Test compara siete catálogos antes/después de una segunda inicialización; verifica que no se agregan filas duplicadas cuando ya están completos.
- Respaldo del test: blob 68e77400241593d1f18f484561cc6311ea08ea6a.
- CI run 46700988947: SUCCESS, 40/40 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado, test-only. Se mantiene hallazgo de seeds parciales incompletas.


## Resultado y Code Review — F33-SEED-06 catálogos completos
- CI run 46700988947, commit 38f0e5d8d508df5a151994e0ae6dff4208b5aa7d: SUCCESS, 40/40 PASS, 0 FAIL, 0 skipped.
- Dos inicializaciones mantienen estables los siete catálogos completos, sin filas duplicadas.
- Code Review aprobado; solo test/documentación. La prueba no resuelve el caso de seed parcial (F33-REC-04) ni los datos demostrativos (F33-SEED-05).


## Implementación — F33-SEED-07 Configuracion parcial
- Test verifica que handleGetSystemConfig omite bootstrap al encontrar un parámetro existente y deja Roles/Sectores ausentes pese a responder success.
- Respaldo del test: blob 7eb911c5c6c8174fdc632ab060912ae2778ed422. CI/Review pendientes; solo mock.


## Implementación — F33-SEED-08
- Test integrado de fallo/reintento en handleGetSystemConfig: defaults quedan escritos, bootstrap falla y siguiente llamada devuelve success sin reconstruir hojas faltantes.
- Respaldo test: blob 210d33792150f445b6afb3e34a33c5f31bfac774. CI/Code Review pendientes; solo test.


## Resultado y Code Review — F33-SEED-08
- CI run 46701677962, commit ee5c457cbdf7eb0407c90f710201d7a58cedcf2b: SUCCESS, 42/42 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; diff contra respaldo confirma un test y documentación, sin cambios productivos.
- Riesgo: estado parcial persistente y respuesta success sin reparar; caracterizado en mock, no probado en Sheets real.


## Implementación — F33-CONFIG-09/10
- Tests añadidos para valores duplicados con primer valor vacío/cero y para exclusión de filas inactivas.
- Respaldo test: blob e1b16b59331cde90456e21c042a2f2e92b8f29cd. CI/Code Review pendientes; sin cambios productivos.


## Resultado y Code Review — F33-CONFIG-09/10
- CI run 46702273135, commit e3a99e3fb511d54beef47cc415a2a5181d0a1fe7: SUCCESS, 44/44 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; diff de fixture y documentación cotejado con respaldo. Sin cambios productivos.
- Riesgo de pérdida de primer valor falsy en claves repetidas queda caracterizado; filas Inactivo se filtran. Solo mock.


## Implementación — F33-CONFIG-11
- Test positivo verifica agrupación de tres valores repetidos en arreglo y orden de filas.
- Respaldo test: blob 96bffe2ef0f8b5a17397848a3d02bcff797674bd. CI/Code Review pendientes; solo test.


## Observación bloqueante — F33-CONFIG-11 cross-realm
- CI run 46702601456: 44/45; test falló por comparación de prototipo cross-realm pese a contenido idéntico.
- Normalización con Array.from; CI/review de corrección pendientes. Sin cambios productivos.


## Resultado y Code Review — F33-CONFIG-11 / GOS-RV-053
- CI run 46702806440, commit c27f6b5d8269519feeaad9f9fa19d1cab0635b6c: SUCCESS, 45/45 PASS, 0 FAIL, 0 skipped.
- CI previo 46702601456 falló 44/45 por comparación cross-realm; se corrigió con Array.from y se repitió correctamente.
- Code Review aprobado; diff cotejado con respaldo, solo test/documentación.
- F-33/Gate 0 sigue bloqueado; la prueba es mock y no autoriza cambio productivo.


## Implementación — F33-CONFIG-12
- Test mock aislado para categoría __proto__, orientado a detectar propiedades heredadas/mutación de prototipo en la respuesta.
- Respaldo test: blob 7aa1671b90275866f07bbec792b1c851cdc09f8b. CI/Review pendientes; sin cambios productivos.


## Resultado y Code Review — F33-CONFIG-12 prototype pollution
- CI run 46703300184, commit 40bd6e9e1bdf6cba21730de4477677b4371dcd82: SUCCESS, 46/46 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; diff cotejado con respaldo, solo test/documentación.
- Confirmado: categoría __proto__ agrega propiedad heredada a objetos de respuesta; no es propiedad propia. La exposición depende de permisos de escritura de Configuracion, aún no auditados.
- No se modificó backend. Gate 0/F-33 continúa bloqueado.


## Implementación — F33-OTCONFIG-13/14
- Tests para getter OT sin filtro de Estado y para actualización de primera fila duplicada cuyo valor sigue eclipsado por la segunda fila.
- Respaldo test: blob 982f59af5bbc8ecc27a34a37bd555cc5f84f462c. CI/Review pendientes; sin cambios productivos.


## Resultado y Code Review — F33-OTCONFIG-13/14
- CI run 46703683660, commit b67f20b7bf856953fdb41d1fa98b222f0b3ea97d: SUCCESS, 48/48 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; diff cotejado con respaldo, solo tests/documentación.
- Riesgo: getOTConfig ignora Estado y updateOTConfig actualiza solo primera fila duplicada; getter puede seguir mostrando valor posterior. Sin cambios productivos.


## Implementación — GOS-AUTH-15
- Test de doPost para updateOTConfig sin campos de identidad ni token; comprueba respuesta success y escritura en Configuracion.
- Respaldo test: blob 52c4fff5ba2f318be176809a1d1ece70355ecc63. CI/Review pendientes. Hallazgo limitado a la capa de código; exposición externa no confirmada.


## Resultado y Code Review — GOS-AUTH-15
- CI run 46704118744, commit e9b71b3074dc81eb245b49afb3c9a7670780c424: SUCCESS, 49/49 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; diff contra respaldo, solo test/documentación.
- doPost acepta updateOTConfig sin identidad/token y modifica Configuracion. Riesgo de autorización confirmado en el código; accesibilidad externa del endpoint pendiente de auditar.


## Implementación — GOS-AUTH-16
- Test de seguridad caracteriza eliminación de usuario usando requestorUsername='admin' sin credenciales de sesión/token; el rol se obtiene del registro por nombre declarado.
- Respaldo test: blob 0bbcceb46740b59357d5357838e36c0cdc5ac3fb. CI/Review pendientes; sin cambios productivos. Deployment externo pendiente de revisión.


## Resultado y Code Review — GOS-AUTH-16
- CI run 46704569537, commit 3665c0b14911bdea0dadf81a83849c51fd4d5ec6: SUCCESS, 50/50 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; diff cotejado con respaldo, solo test/documentación.
- El nombre admin autodeclarado basta para obtener rol y borrar usuario; no se valida sesión/token. Riesgo de suplantación confirmado en código; alcance externo pendiente.


## Implementación — GOS-AUTH-17
- Test de seguridad caracteriza updateUserSector mediante doPost con solo username/sector, sin identidad/token; verifica modificación de la relación.
- Respaldo test: blob b1e050092de6dfcbe1cd447333f766823f0439a1. CI/Review pendientes; sin cambios productivos. Deployment externo pendiente.


## Resultado y Code Review — GOS-AUTH-17
- CI run 46704956241, commit a9b238db0c16bda49ff715080fc3ed9c895529e3: SUCCESS, 51/51 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; diff cotejado con respaldo, solo test/documentación.
- updateUserSector modifica asignación sin requestor/token; exposición del deployment no comprobada. Sin cambios productivos.


## Implementación — GOS-DATA-18
- Test de caracterización confirma que saveVehicleReception responde success y crea recepción para orderId inexistente y técnico no registrado.
- Respaldo test: blob af1b60efad447a3b2dab665355ba2b1f1c4739f0. CI/Review pendientes; sin cambios productivos.


## Resultado y Code Review — GOS-DATA-18
- CI run 46705304088, commit eb085f86e08b88e8c387c4309a14570e1d3b0e6f: SUCCESS, 52/52 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; diff cotejado con respaldo, solo test/documentación.
- saveVehicleReception acepta orden inexistente y técnico no registrado; crea recepción huérfana y responde success. Sin cambios productivos.


## Implementación — GOS-DATA-19
- Test de idempotencia envía dos veces el mismo payload de recepción y verifica dos filas/IDs distintos para la misma orden.
- Respaldo test: blob 361175c77992b7a657982b84ed541f332ec55eb2. CI/Review pendientes; sin cambios productivos.


## Resultado y Code Review — GOS-DATA-19
- CI run 46705626032, commit 1e0b58cc686b8807e9e9ef0573bceab941439564: SUCCESS, 53/53 PASS, 0 FAIL, 0 skipped.
- Code Review aprobado; diff contra respaldo, solo test/documentación.
- saveVehicleReception no es idempotente; solicitudes idénticas duplican recepciones. Solo mock, sin cambios productivos.


## Resultado y Code Review — F33-SEED-07
- CI run 46701337606, commit d0898d7545616b999344b9ee275692a5a034772c: SUCCESS, 41/41 PASS, 0 FAIL, 0 skipped.
- Code Review manual aprobado tras comparar el diff con su padre: test y documentación, sin cambios productivos.
- La condición queda caracterizada: Configuracion parcialmente poblada omite initializeSystem; el getter responde success y Roles/Sectores faltan. F-33 continúa bloqueado.


## Continuidad de sesión — 2026-12-01 (GOS-RV-022)
- Repositorio: infogpstech/GPS_operaciones; rama exclusiva: v1_work.
- HEAD verificado al iniciar: c3608781067b65f4eaef0251fb032494642fcc5e. main: be1d051e85f2eb296171e88a5b08a6b9144b5dec; comparación GitHub: v1_work 651 commits ahead, 0 behind. No se escribió en main.
- Documentación base revisada en esta sesión: Instrucciones.md, README.MD (nombre real; README.md no existe), checkpoint.md, plan_de_trabajo_gos.md, tareas_pendientes.txt, Auditoria.txt, Instrucciones.txt, arquitectura_estructura_GOS.md, ChangesLogs.txt (tramo posterior al checkpoint), pruebas_beta.md, plantilla_investigacion_implementacion.md y expedientes de seguridad/operaciones F-33.
- Estado contrastado: último registro de tareas contiene GOS-RV-022 (aislamiento SpreadsheetApp.openById) y GOS-RV-023 (diseño de aceptación de seguridad). El código y la prueba de RV-022 ya estaban implementados en commit 9b31bfe836a9998133b994445019302d819d43fa; los registros aún lo mostraban pendiente.
- Revisión del cambio RV-022 contra blobs previos: apps-script.js cf268d33dc133b9830efe806842157f913f22136 y runtime-characterization.test.js 24620445b520eff5e46cd16d4c2a886069369463. Diff acotado a whitelist del mock y test negativo; sin cambios en backend.
- CI run 46705626032 sobre 1e0b58cc686b8807e9e9ef0573bceab941439564: SUCCESS, 53/53 PASS, 0 FAIL, 0 skipped. El run es posterior al cambio RV-022 e incluye la prueba de aislamiento.
- Limitación de entorno: clonación local no disponible por resolución DNS de github.com; se utilizó evidencia GitHub Actions existente. No se ejecutaron Apps Script, Sheets, Drive ni pruebas Beta.
- GOS-RV-022 queda cerrada como IMPLEMENTADA (CI/mocks) y Code Review aprobado, exclusivamente test-only.
- GOS-RV-023 sigue BLOQUEADA para aceptación ejecutable: faltan contrato real de sesión/actor, PoC de firma/KDF compatible, matriz RBAC definitiva y capa de autorización de producción importable/testable. No se fabricaron pruebas que simulen seguridad inexistente.
- Próximo paso: continuar Gate 0/F-33 con el siguiente subcaso de caracterización seguro que no dependa de autorización no definida; mantener SEC-01..14 como diseño, no aprobación. No tocar código productivo ni despliegues hasta resolver los gates.


## Continuidad — GOS-RV-024 (2026-12-01)
- Tras el checkpoint de GOS-RV-022, se revisó el siguiente hallazgo de autorización H-106: handleUnlockSlot elimina reservas coincidentes por fecha/slot sin validar actor, propietario ni sector.
- Commit de caracterización: c2a83a7b39c0795e563f21afe97dc902bbdd8c45. Respaldo del test: 524a10b72b97b69c9d5929458e99456fbf2aa8db.
- Code Review del diff aprobado para test-only: solo test y documentación, sin cambio del backend.
- CI 46705626032: SUCCESS, 53/53 PASS. La prueba confirma el riesgo en mock, no la aceptación de la operación.
- Estado: caracterización terminada; corrección de unlockSlot permanece BLOQUEADA hasta definir actor/propiedad/sector y pruebas negativas de no-mutación dentro del contrato de seguridad GOS-RV-023.
- Próximo: mantener GOS-RV-023 como bloqueo real y continuar con el siguiente caso de integridad/contrato que pueda caracterizarse sin inventar identidad ni modificar producción.


## Siguiente actividad — GOS-DATA-20 (2026-12-01)
- Revisión de handleCreateOT identificó H-117: el contador OT se incrementa antes de verificar si ya existe una OT para la OI; una repetición devuelve la OT existente pero consume otro número.
- Dependencias auditadas: Ordenes.ID/VIN, Configuracion.OT_Base_Number/OT_Auto_Numeration/OT_Generation_Method, Ordenes_Trabajo.ID/OI_ID y getHeaderMap.
- Registrado GOS-DATA-20 en tareas_pendientes.txt y Auditoria.txt antes de editar tests.
- Alcance autorizado: caracterización en mocks; no tocar backend ni Spreadsheet/Drive real.
- Respaldo previo del test: tests/gos/runtime-characterization.test.js blob 42dd7d18ccbd2ec3847a40bb1d3d2e784a32e305.
- Siguiente paso exacto: añadir el test sintético de reintento OT, ejecutar CI, revisar diff y actualizar los registros/checkpoint en el commit de cierre.


## GOS-DATA-20 — test añadido, validación pendiente (2026-12-01)
- Añadido test runtime sintético para el reintento de handleCreateOT cuando ya existe una OT vinculada a la OI.
- El test verifica retorno de OT-1001 en ambas llamadas, contador 1000→1001→1002 y ausencia de filas OT adicionales.
- Cambio exclusivo en tests/gos/runtime-characterization.test.js; respaldo previo blob 42dd7d18ccbd2ec3847a40bb1d3d2e784a32e305.
- No se modificó services/gos/gos-core.js ni se accedió a Sheets/Drive reales.
- Estado: CI y Code Review pendientes. Siguiente paso: validar workflow, revisar el diff contra respaldo y actualizar checkpoint de cierre.


## GOS-DATA-20 — cierre de caracterización (2026-12-01)
- CI run 46709772528, commit db09bd520adaa16120d163a65ded30b58256682d: SUCCESS, 54/54 PASS, 0 FAIL, 0 skipped.
- Log confirma que el test "handleCreateOT consumes OT counter when returning an existing OT" pasó como prueba 41.
- Code Review y comparación aprobados: diff test-only contra respaldo 42dd7d18ccbd2ec3847a40bb1d3d2e784a32e305; no se modificó backend.
- H-117 queda caracterizado; no es corrección funcional. Gate 0/F-33 sigue abierto.

## GOS-DATA-21 — auditoría inicial (2026-12-01)
- H-118: handleCreateOT acepta manualOtId sin comprobar si el mismo ID OT ya existe para otra OI; la búsqueda de duplicados solo coteja OI_ID.
- Registrado test de caracterización con dos OI sintéticas; alcance exclusivo de harness, sin modificar backend.
- Siguiente paso: añadir prueba de colisión de ID manual, ejecutar CI, revisar diff y actualizar checkpoint.


## GOS-DATA-21 — test añadido, validación pendiente (2026-12-01)
- Test sintético agregado: dos OI diferentes, modo manual y manualOtId ya asignado a la primera OT.
- El caso comprueba que la segunda llamada responde success y deja dos filas con ID OT-MANUAL-777.
- Cambio exclusivo en tests/gos/runtime-characterization.test.js; sin cambios en services/gos/gos-core.js ni recursos reales.
- Estado: CI/Code Review pendientes. Siguiente: verificar workflow, revisar diff y registrar resultado.


## GOS-DATA-21 — cierre de caracterización (2026-12-01)
- CI run 46710274508, commit d241a4c6c37bfd0ba73047ed799550c90f732157: SUCCESS, 55/55 PASS, 0 FAIL, 0 skipped.
- Code Review y comparación aprobados: test-only contra respaldo 4b4309f41995a08a2aaacc1c106d0e1dfb7fbd61; sin cambios productivos.
- H-118 confirmado: manualOtId repetido entre OI distintas produce ID OT duplicado. Corrección pendiente F-33/FSM.

## GOS-DATA-22 — auditoría inicial (2026-12-01)
- H-119: handleCreateOT busca OT existente usando índice físico fijo otData[i][1] en lugar del índice de columna OI_ID; reordenar columnas evita detectar la OT y puede provocar otra inserción/desalineación.
- Registrado test de caracterización con columnas ID/Estado/OI_ID. No modificar backend ni esquema.
- Siguiente: añadir prueba, ejecutar CI, revisar diff y actualizar checkpoint.


## GOS-DATA-22 — test añadido, validación pendiente (2026-12-01)
- Test runtime sintético agregado para Ordenes_Trabajo con encabezados reordenados ID/Estado/OI_ID.
- Verifica que handleCreateOT no encuentra la OT existente, crea OT-1001 y escribe campos en posiciones incompatibles con los encabezados.
- Cambio exclusivo en tests/gos/runtime-characterization.test.js; sin cambios de producción ni recursos reales.
- Estado: CI/Code Review pendientes. Siguiente: validar workflow, revisar diff y registrar resultado.


## GOS-DATA-22 — cierre de caracterización (2026-12-01)
- CI run 46710691538, commit 66caa2adf1606ba0270775a94ddf6f8ff64a1f2e: SUCCESS, 56/56 PASS, 0 FAIL, 0 skipped.
- El log confirma que el test "handleCreateOT misses an existing OT when OI_ID column is reordered" pasó como prueba 43.
- Code Review y comparación aprobados: test-only contra respaldo 6a6416793e346420585f0e35393e6f7935c8ad37; sin cambios productivos.
- H-119 confirmado: el handler usa índice físico fijo y puede insertar una OT adicional y desalinear campos ante columnas reordenadas.
- Correctivo bloqueado por F-33/SchemaRegistry y migración de consumidores; no se cambió backend.

## Próxima prioridad — GOS-RV-023 / Gate 0
- El siguiente bloqueo prioritario es el contrato real de sesión/actor, PoC de firma/KDF compatible con Apps Script, matriz RBAC rol-sector-acción y capa de autorización importable/testable.
- SEC-01..14 siguen siendo diseño; no se marcarán como aceptación sin implementación real y pruebas de no-mutación.
- GOS-RV-024 (propiedad de reservas) y correcciones H-117/H-118/H-119 dependen de ese contrato y de F-33.
- No hay autorización para despliegues Apps Script ni acceso a Sheets/Drive reales. No inventar resultados ni avanzar con una capa de autorización simulada.


## 2026-12-01 — Política normativa de seguridad básica y rendimiento
- Rama: v1_work. HEAD previo verificado: db4fcd5b4f4d0dd02513afa1a06636b5db6b78b7. main protegido sin cambios: be1d051e85f2eb296171e88a5b08a6b9144b5dec.
- Solicitud registrada literalmente en Instrucciones.txt.
- Actualizada Instrucciones.md con política proporcional: roles/privilegios en frontend; servidores limitados a comunicación con Sheets y controles técnicos mínimos; hash sencillo para contraseñas; evitar verificaciones remotas/repetidas y mecanismos costosos; priorizar latencia y mantenimiento.
- Revisión de impacto: GOS-RV-023/SEC-01..14 exigían sesión/actor, firma/KDF y RBAC en servidor. Estos prerrequisitos quedan reemplazados por la norma nueva para el modelo general; los hallazgos AUTH históricos se conservan como evidencia, pero no bloquean por sí solos el avance.
- Sin cambios de código frontend/backend, endpoints, despliegues ni esquema. No se ejecutó CI; actividad documental.
- Limitación expresada en la norma: controles frontend no resisten a quien manipule deliberadamente el navegador o invoque endpoints directamente; no se afirma lo contrario.
- Siguiente: continuar Gate 0/F-33 por integridad de esquema y persistencia, sin convertirlo en una capa de autorización servidor ni agregar llamadas de seguridad redundantes.


## 2026-12-01 — GOS-UI-SEC-01 registrada para etapa final
- Solicitud del usuario registrada literalmente en Instrucciones.txt.
- Añadida a Instrucciones.md como medida disuasoria de última etapa, sin alterar la política de seguridad básica ni introducir verificaciones remotas.
- Alcance: disuasión ligera de consola y opción contextual Inspeccionar; mantener el resto del menú contextual.
- Limitación técnica documentada: no se puede garantizar el bloqueo de DevTools ni impedir la inspección de recursos ya entregados al navegador.
- Creada tarea GOS-UI-SEC-01 en tareas_pendientes.txt con criterios de aceptación y pruebas escritorio/móvil.
- No se modificó código; no se ejecutó CI. Se preserva el orden: primero Gate 0/F-33 e integridad de datos, esta tarea queda reservada para la última etapa.
- Siguiente paso vigente: continuar Gate 0/F-33 desde la matriz handler/persistencia y el contrato de propiedad/esquema; no implementar aún el bloqueo del navegador.


## 2026-12-01 — F-33-API-01: búsqueda estática de doce acciones sin consumidor
- HEAD de partida: 13d8f1eebda9cc482a77c2da7bb93a1f16f629ba; rama v1_work. main verificada en be1d051e85f2eb296171e88a5b08a6b9144b5dec, sin cambios.
- Releídos Instrucciones.md, README.MD, tareas_pendientes.txt, checkpoint.md, Auditoria.txt, Instrucciones.txt, pruebas_beta.md, plan, matrices F-33, arquitectura de servicios, plantilla de investigación y contexto.
- Revisión del dispatcher confirma 50 acciones únicas.
- Búsqueda estática en 22 archivos JS/HTML no encontró referencias literales a las doce acciones: updateOTConfig, deleteTechnicianSignature, getOTDetails, getSavedSignatures, getTechnicalConsultation, getSpecialTravelHistory, generateBackup, initializeSystem, getAgendaConfig, updateStatistics, archiveOldOrders y updateUserSector.
- Clasificadas: siete escrituras/comandos explícitos; getAgendaConfig con bootstrap indirecto; tres lecturas con posible creación de hoja; getTechnicalConsultation cálculo de payload sin consulta CATALOG.
- Se documentan riesgos concretos de archivado, respaldo parcial, seeds, escritura por índice fijo, idempotencia y proyección completa de OT.
- Se amplía el test estático para revisar los 21 archivos frontend/versionados inspeccionados y exigir que las doce acciones estén en el expediente de auditoría.
- No se cambió código productivo ni se consultaron/modificaron Sheets, Drive o deployments. Gate 0/F-33 permanece BLOQUEADO.
- Siguiente paso: auditar archiveOldOrders en harness aislado (fallo de append/copia parcial/reintento), sin modificar backend productivo; luego continuar con BackupManager y updateStatistics.


## GOS-DATA-23 — archivado de órdenes, caracterización añadida
- HEAD de partida: 37124f6be02c545b9b1228f030192496591d600d en v1_work; main permanece en be1d051e85f2eb296171e88a5b08a6b9144b5dec.
- H-120: archiveOldOrders copia todas las órdenes elegibles y luego elimina origen sin verificar cada append.
- Se añadieron dos pruebas runtime mock: fallo en segundo append + retry; fallo en segundo delete + retry. Ambas esperan demostrar copias duplicadas y estado parcial.
- Solo se modificó tests/gos/runtime-characterization.test.js; el handler productivo y recursos reales permanecen intactos.
- CI, comparación contra respaldo y Code Review pendientes de esta caracterización.
- Se corrigió en el expediente anterior la descripción del alcance: 21 archivos frontend y un wrapper de servicio adicional (22 archivos JS/HTML en total).
- Siguiente: ejecutar npm test por GitHub Actions, revisar logs/diff; si confirma H-120, continuar con GOS-DATA-24 BackupManager (cobertura/fallos parciales).


## GOS-DATA-23 — cierre de caracterización (2026-12-01)
- Commit: eb7342b2046ef4395f2bfae97c6373071ab65e93.
- Respaldo previo del runtime test: blob a75bc6d5ce9f37f63ef3e3c5b0729f863c48470e; comparación confirmó que el archivo solo recibió dos tests adicionales.
- CI 46723600952: SUCCESS, 58/58 PASS, 0 FAIL, 0 skipped. Test 44: fallo del segundo append y duplicación tras retry. Test 45: fallo del segundo delete y duplicación tras retry.
- Code Review manual aprobado para caracterización test-only. No se modificó services/gos/gos-core.js, mock compartido, servicios reales ni datos.
- H-120 confirmado: archiveOldOrders no ofrece recuperación/idempotencia frente a fallo parcial.
- GitHub Pages asociado a este commit: build/deployment SUCCESS; no se ejecutó despliegue Apps Script.
- Siguiente tarea: GOS-DATA-24 — auditar BackupManager, su cobertura 10/28, errores por hoja absorbidos y resultado success con backup parcial; caracterizar fallo/reintento en mocks sin cambiar producción.


## GOS-DATA-24 — BackupManager, caracterización añadida
- HEAD de partida: 67b2f658286086a52af846b3d0f93d81420c3e5c en v1_work.
- H-121: BackupManager respalda una lista fija de 10 recursos frente a los 28 del inventario F-33; los errores individuales se registran como warning y el método puede devolver success con el archivo incompleto.
- Se añadieron dos pruebas runtime: fallo de lectura de Clientes que aun produce archivo y respuesta success; lista estática exacta de diez recursos.
- Solo se modificó tests/gos/runtime-characterization.test.js; no se tocó BackupManager, Drive real ni Sheets.
- CI/Code Review pendientes. Siguiente: ejecutar npm test y revisar el archivo/diff; si se confirma, continuar con GOS-DATA-25 updateStatistics/idempotencia.


## GOS-DATA-24 — cierre de caracterización (2026-12-01)
- Commit: 800d80b8e9bf6e09ac17b6ebf92d041bab9dd596.
- Respaldo previo runtime test: blob 16d501eae5575c0561170b0511ad6cfbd223db0c; comparación confirma que solo se añadieron dos pruebas.
- CI 46724322058: SUCCESS, 60/60 PASS, 0 FAIL, 0 skipped. Test 46 confirma success con Clientes omitida tras fallo de lectura; test 47 fija la lista exacta de diez recursos. El test 9 preexistente ya compara la cobertura de diez frente a 28 recursos.
- Code Review aprobado; no se modificó BackupManager, mocks compartidos ni datos reales.
- H-121 confirmado en mock: el backup puede informar success con una tabla omitida. Los 18 recursos fuera de la lista fija no se incluyen; restauración y Drive real no probados.
- GitHub Pages build/deployment pendiente de confirmación; no se desplegó Apps Script.
- Siguiente: GOS-DATA-25 — caracterizar updateStatistics ante reintentos/duplicados y su ausencia de clave idempotente, sin cambios productivos.


## GOS-DATA-25 — updateStatistics, caracterización añadida
- HEAD de partida: f9313972ecd84b94cff8d59cbcd134eff42531b0; rama v1_work.
- H-122: handler agrega por Marca/Modelo/Técnico/Tipo Trabajo, sin eventId/idempotencyKey; una repetición incrementa Cantidad. Zona/Servicio no participan en la clave y conservan valores del primer registro.
- Confirmado estáticamente: handleUpdateStatistics solo aparece en su definición y dispatcher; updateStatistics no tiene otro consumidor interno en gos-core.js ni referencia literal en los archivos frontend inventariados.
- Se añadieron dos pruebas runtime mock: reintento idéntico duplica el conteo y combinación igual con distinta Zona/Servicio se fusiona en la primera fila.
- Solo se modifica tests/gos/runtime-characterization.test.js; no se cambia el handler ni datos reales.
- CI/Code Review pendientes. Siguiente: npm test y revisión de diff; luego estudiar getAgendaConfig/bootstrap indirecto.


## GOS-DATA-25 — cierre de caracterización (2026-12-01)
- Commit: bb9c909eb5917b1ca27cef01cd4b6bb15e3c1a8f.
- Respaldo previo runtime test: blob 0dd9d118f4a3552f9b0db0001d9995c0b5f59651; comparación confirma que solo se añadieron dos tests.
- CI 46724900446: SUCCESS, 62/62 PASS, 0 FAIL, 0 skipped. Test 48 demuestra incremento por retry; test 49 demuestra mezcla de zona/servicio.
- Code Review aprobado para caracterización test-only. No se modificó services/gos/gos-core.js, mock compartido ni datos.
- H-122 confirmado en harness; la política funcional de agrupación sigue pendiente. La acción no tiene consumidor frontend literal ni llamada interna adicional localizada.
- GitHub Pages run 46724896478 pendiente al momento de este checkpoint; no se ejecutó despliegue Apps Script.
- Siguiente tarea: GOS-DATA-26 — auditar getAgendaConfig y su llamada indirecta a getSystemConfig, caracterizando el bootstrap/escrituras de hojas que pueden ejecutarse durante una consulta.


## GOS-UX-GPS-02 — revisión pendiente de permiso y caché local de ubicación
- Solicitud registrada: evitar que el cambio de pestaña/vista vuelva a solicitar acceso a geolocalización.
- Aclaración: el permiso real lo almacena/administra el navegador; la aplicación no puede guardarlo ni impedir su revocación. La caché local debe guardar temporalmente la última coordenada válida, timestamp y precisión, no una concesión ficticia.
- Revisar setupGeolocation, getCurrentPosition/watchPosition, lifecycle de vistas y eventos focus/visibilitychange/pageshow; evitar prompts y watchers repetidos.
- Coordinar con GOS-G0-CONT-03/F-40; respetar TTL, precisión, logout, cambio de usuario, revocación y fallback.
- Tarea añadida a tareas_pendientes.txt y auditoría. Este commit es documental; no se modificó código funcional ni se ejecutaron pruebas.
- Continuación técnica general: GOS-DATA-26, auditoría de getAgendaConfig/bootstrap indirecto.


## GOS-DATA-26 — getAgendaConfig y bootstrap indirecto, caracterización añadida
- HEAD de partida: 899de31e392af55730ef6e1cddcadb346bde60d8; rama v1_work.
- H-123: getAgendaConfig llama handleGetSystemConfig; si Configuracion no existe/está vacía, la consulta crea la hoja, agrega ocho parámetros y ejecuta initializeSystem, que crea hasta 17 hojas y semillas.
- Si Configuracion ya tiene datos, omite initializeSystem aunque falten otras hojas; el resultado puede usar defaults de turnos y cantidad de técnicos.
- Se añaden dos pruebas runtime por doPost: workbook vacío con bootstrap/retry idempotente; Configuracion poblada con sistema incompleto y sin bootstrap.
- Cambios test-only y documentación de tarea; sin cambios en backend productivo ni datos reales. CI/Review pendientes.


## GOS-DATA-26 — corrección de expectativa de prueba
- CI inicial 46726014971: 63/64 PASS; una falla por expectativa de 17 hojas.
- La consulta crea Configuracion antes de invocar initializeSystem, que añade otras 17; el total correcto es 18.
- Se corrigen solo las dos expectativas del test nuevo (primera consulta y reintento); test standalone initializeSystem conserva su expectativa previa de 17.
- Reejecutar CI; no hay cambios en código productivo.
