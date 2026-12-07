# Plan ejecutable de remediación — GPS Operations Suite

Fecha: 2026-11-29
Repositorio: infogpstech/GPS_operaciones
Rama de trabajo: v1_work
Rama protegida: main (no modificar)

## Principios
- Instrucciones.md es la única normativa vigente.
- Auditar y documentar antes de modificar.
- Crear respaldo antes de cada edición; comparar todos los cambios.
- No eliminar archivos duplicados hasta verificar sus consumidores y rutas públicas.
- GPSpedia solo podrá consultarse mediante CATALOG, read-only, para capacidades Sí/No.
- Un stub, comentario o registro histórico no demuestra una implementación.

## Fase 1 — Infraestructura PWA y saneamiento
1.1 Completar precache de todos los módulos importados (iniciado en este commit).
1.2 Probar instalación, actualización, iconos y carga offline de recursos estáticos.
1.3 Añadir .gitignore; eliminar logs y respaldos temporales tras conservar evidencia; resolver portal.html raíz frente a Interfaces/HTML/portal.html preservando QR y rutas públicas; eliminar un despachador solo tras verificar consumidores.
Dependencias: inventario del árbol, rutas públicas y consumidores.

## Fase 2 — Concurrencia backend
2.1 Inventariar cada función mutadora de Spreadsheet/Drive en services/gos/gos-core.js.
2.2 Aplicar LockService.getScriptLock(), waitLock(10000), try/finally y releaseLock() en escrituras; no bloquear lecturas.
2.3 Probar concurrencia, timeout y liberación ante excepciones.
Dependencias: mapa de mutaciones y límites de transacción.

## Fase 3 — Seguridad básica de acceso y credenciales (política vigente)
3.1 Organizar roles, privilegios, permisos y visibilidad de acciones en el frontend, según Instrucciones.md.
3.2 No implementar sesiones firmadas, tokens internos, middleware, RBAC de servidor ni validaciones de identidad/rol por solicitud.
3.3 Mantener un hash sencillo para contraseñas y evitar su exposición en texto claro o logs; no añadir KDF costosa, salt obligatorio ni rondas avanzadas.
3.4 Migrar la fuente de usuarios a almacenamiento propio GOS solo después de aprobar esquema F-33, inventario de cuentas y plan reversible.
Dependencias: propiedad de Usuarios/Credenciales, contrato F-33 y pruebas aisladas de migración.

## Fase 4 — Independencia de datos y Drive
4.1 Verificar SPREADSHEET_ID y ROOT_FOLDER_ID efectivos.
4.2 Auditar todas las funciones de fotos, firmas, PDF y evidencias.
4.3 Garantizar Año/Mes/ID_Orden/{Fotografias,PDF,Documentacion,Evidencias}.
4.4 Aislar las operaciones GOS y retirar AUTH/WRITE/USERS/FEEDBACK de integraciones operativas solo después de migrar autenticación y funciones a servicios GOS autorizados.
Dependencias: fases 2 y 3, pruebas con datos de prueba.

## Fase 5 — Motores de negocio
5.1 Corregir getOptimalTechnicianForJob: comparar score, actualizar minScore, excluir indisponibles y devolver null si nadie es elegible; exportar ES Module.
5.2 Implementar agenda.js con slots, expiración y bloqueos.
5.3 Implementar busqueda.js reutilizando Levenshtein sin duplicar lógica.
5.4 Implementar reportes.js con métricas incrementales y exportaciones.
5.5 Implementar autenticacion.js con el contrato básico de contraseña definido por Instrucciones.md, sin sesión ni RBAC de servidor.
5.6 Implementar sincronizacion.js con Outbox tras garantizar autenticación e idempotencia.
Dependencias: backend estable y contratos de datos.

## Fase 6 — Frontend, OI/OT y responsive
6.1 Extraer formularios de recepción, firma y detalle a vistas independientes.
6.2 Separar UI de Órdenes de Instalación y Órdenes de Trabajo.
6.3 Migrar estilos inline a clases semánticas por bloques verificables.
6.4 Implementar breakpoints 768px/480px y navegación móvil con targets táctiles de 48px.
6.5 Probar escritorio, tablet, móvil, roles y regresiones.
Dependencias: contratos de motores y APIs.

## Fase 7 — Outbox y certificación
7.1 Cola IndexedDB idempotente con estados, reintentos/backoff y sincronización al evento online.
7.2 Probar desconexión durante llegada, recepción, fotos y firma; verificar ausencia de duplicados.
7.3 Ejecutar node --check, pruebas unitarias, integración, PWA, permisos, concurrencia y Drive.
7.4 Revisar árbol por .bkp, logs, duplicados y temporales.
7.5 Registrar evidencias finales en Auditoria.txt, tareas_pendientes.txt, ChangesLogs.txt y checkpoint.md.

## Orden inmediato
1. Validar precache y PWA.
2. Saneamiento seguro de Fase 1.
3. LockService en escrituras.
4. Migración de usuarios y credenciales con seguridad básica, sin tokens ni autorización en servidor.
5. Drive/CATALOG, motores, OI/OT, responsive y Outbox.


## Repriorización por requisito del usuario — 2026-11-29

### Seguridad básica (sin autenticación redundante)
1. Mapear el login existente y su origen de usuarios.
2. Planificar migración reversible de cuentas desde Users externo a almacenamiento propio GOS, sin bloquear usuarios.
3. Aplicar hash sencillo de contraseña y evitar texto claro/logs; no exigir salt, KDF costosa ni bloqueo avanzado.
4. El frontend organiza roles/privilegios y visibilidad; los servidores no validan rol/identidad por solicitud. Conservar validaciones técnicas de datos e integridad.
5. No construir tokens complejos, refresh, revocación distribuida ni llamadas de autenticación entre servicios.

### GPSpedia read-only
1. Obtener del proyecto GPSpedia las nueve URLs/estructuras de consulta autorizadas.
2. Documentar método, parámetros, respuesta y límites de cada estructura.
3. Implementar cliente read-only; solo consultar capacidades de bloqueo, apertura y botón de pánico por vehículo/cliente.
4. Sustituir handler simulado por datos reales y manejar errores/sin respuesta sin inventar capacidades.
5. Comprobar que no existan escrituras en GPSpedia ni llamadas a AUTH/USERS/WRITE/FEEDBACK.

### Operación GOS
Prioridad funcional: órdenes de instalación/trabajo, técnicos, agenda, horarios, turnos, asignación/despacho y optimización de duración.

### Próxima dependencia
No inventar las nueve URLs ni contratos. Localizar en GPSpedia el contrato vigente o solicitarlo cuando no esté disponible. No cambiar todavía la fuente de usuarios hasta contar con migración probada.


================================================================================
PLAN DE ARQUITECTURA Y EJECUCIÓN REVISADO — 2026-11-29
================================================================================

## Decisión arquitectónica
GOS tendrá servicio y almacenamiento propios. GPSpedia será una integración técnica externa exclusivamente read-only, pendiente de los dos archivos y URL que entregará el usuario.

Se separa la lógica en ocho servicios GOS independientes, cada uno con su propio proyecto/deployment Apps Script, URL, configuración y ciclo de versión. Esta independencia es la topología final aprobada por el usuario y no queda supeditada a una futura evaluación. El frontend mantiene un único ServiceRouter que centraliza las ocho URLs y la ruta externa CATALOG; UI y motores invocan operaciones lógicas, nunca endpoints directamente. La falta de ScriptLock compartido se resuelve asignando un único servicio propietario/escritor por entidad y diseñando idempotencia y compensaciones para operaciones entre dominios; no se permitirá que varios servicios escriban libremente la misma entidad. La UI organiza roles y visibilidad; los servidores realizan únicamente las operaciones solicitadas y validaciones técnicas mínimas de estructura e integridad, conforme a Instrucciones.md.

## Dominios objetivo
1. GOS-Auth: login básico y verificación/cambio de contraseña con hash sencillo; sin sesiones, tokens ni claims.
2. GOS-Admin: usuarios, roles, permisos, sectores y configuración.
3. GOS-Orders: OI, OT, clientes, vehículos, VIN, estados e historial.
4. GOS-Scheduler: agenda, turnos, cupos, reservas, borradores y capacidad.
5. GOS-Dispatch: asignación/reasignación, disponibilidad, habilidades, carga, viajes y retrasos.
6. GOS-Reception: recepción, checklist, daños, firmas y comprobantes.
7. GOS-Files: fotografías, PDF y evidencias en Drive propio.
8. GOS-Reports: rendimiento, horas extra, SLA y exportaciones.
**Integración externa (no es un noveno servicio GOS):** GPSpedia-ReadOnly, adaptador CATALOG read-only. El contrato vigente observado es CATALOG/getCatalogData; no inventar nueve URLs/acciones.

## Estructura interna propuesta
services/gos/router.js
services/gos/shared/{config,database,validation,locking,errors,audit-log}.js
services/gos/auth/auth-service.js
services/gos/admin/admin-service.js
services/gos/orders/orders-service.js
services/gos/scheduler/scheduler-service.js
services/gos/dispatch/dispatch-service.js
services/gos/reception/reception-service.js
services/gos/files/files-service.js
services/gos/reports/reports-service.js
services/gos/integrations/gpspedia-readonly-client.js

Frontend: main.js debe convertirse gradualmente en inicializador/router; extraer vistas y lógica por módulos, sin reescritura total de una sola vez.

## Fases ordenadas por dependencias

### Fase 0 — Integridad operativa inmediata
- A-01 geocerca metros/km.
- A-02 aislamiento de cachés.
- A-03 asignación por sector/disponibilidad.
- A-11 reglas extraordinarias/expiración.
- A-13 URL/token QR.
Resultado: evitar asignaciones incorrectas, estados GPS falsos y daño a otra PWA.

### Fase 1 — Persistencia y cuentas GOS
- Verificar Spreadsheet y Drive efectivos.
- Diseñar esquema Usuarios GOS.
- Preparar migración reversible; no cambiar fuente hasta tener plan probado.
- Hash sencillo de contraseña según Instrucciones.md; no KDF costosa, salt obligatorio ni sesiones de servidor.
- No tokens complejos ni revalidaciones repetidas.
Resultado: GOS administra sus cuentas sin bloquear usuarios existentes.

### Fase 2 — Backend por dominios
- Definir contratos y propietarios de datos/acciones para los ocho servicios independientes.
- Preparar los proyectos/deployments separados y el ServiceRouter central, respetando Gate 0, F-33 y GOS-RV-045; GOS-RV-040 ya está resuelto a nivel de política simple.
- Asignar un único servicio escritor por entidad; definir idempotencia, coordinación y compensación para operaciones entre dominios. No asumir locks compartidos entre proyectos.
- Clasificar lecturas puras vs mutaciones; retirar lock de lecturas puras y mover efectos secundarios a comandos de mantenimiento.
Resultado: modularidad real sin colisiones ni autenticación encadenada.

### Fase 3 — Flujo OI/OT y recepción
- Vista independiente OI y OT.
- Validación VIN y creación OT idempotente.
- Máquina de estados.
- Recepción/checklist/firmas.
- Subida de fotos/PDF a Drive propio y metadatos en Sheets.
- Portal QR con URL base correcta y token válido.
Resultado: trazabilidad completa desde reserva hasta entrega.

### Fase 4 — Agenda y despacho inteligente
- Motor de slots y capacidad.
- Asignación por sector, disponibilidad, habilidades, carga, duración y tiempo real de ruta.
- Retrasos, almuerzo, viajes especiales y reasignación.
- Tablero de despacho con filtros y timeline por técnico.
Resultado: optimización reproducible y no basada en round-robin defectuoso.

### Fase 5 — Offline y experiencia de campo
- Outbox IndexedDB idempotente.
- Reintentos y reconciliación.
- Responsive y navegación móvil.
- Seguimiento GPS limitado a técnico activo.
Resultado: operación confiable en cobertura irregular.

### Fase 6 — Integración técnica GPSpedia
Bloqueada hasta recibir dos archivos, URL y contratos de las nueve estructuras. Implementar adaptador read-only para bloqueo, apertura y botón de pánico; respuesta ausente se trata como desconocida, no se infiere capacidad.

### Fase 7 — Funciones de valor agregado
Evaluar y aprobar por separado:
- ETA/ruta por carretera.
- Tablero de despacho en vivo.
- Checklist configurable.
- Alertas SLA.
- Notificaciones al cliente.
- Historial preventivo de vehículos propios.
- Inventario de GPS/arneses por técnico y OT.
No ampliar a combustible, facturación o telemetría completa sin decisión expresa.

### Fase 8 — Certificación
- Tests unitarios de motores.
- Integración con Spreadsheet/Drive de prueba.
- Pruebas reales de concurrencia Apps Script.
- PWA instalación/actualización/coexistencia.
- Offline con desconexión en estado, recepción, fotos y firmas.
- Matriz de roles y sectores.
- Flujo OI -> OT -> recepción -> instalación -> entrega -> portal.
- Pruebas móviles/escritorio.
- Code review, limpieza y actualización documental.

## Criterios transversales
- No declarar cumplido un stub o simulación.
- Cada tarea incluye evidencia reproducible.
- GPSpedia solo read-only y contratos autorizados.
- Ningún servicio GOS escribe datos operativos en GPSpedia.
- No repetir autenticación de sesión entre servicios.
- Mantener validación de datos, integridad, idempotencia y prevención de errores accidentales.
- Ningún despliegue de escritura independiente comparte Spreadsheet sin coordinación comprobada.
================================================================================


## VEINTIDOSAVO: nuevos requisitos
Dashboard en vivo aprobado. Spreadsheet ID: [identificador omitido]. Folder ID indicado [identificador omitido]. Aclaración vigente: los servicios GOS pueden guardar documentos/archivos en la carpeta oficial GOS; nunca en CATALOG/GPSpedia. FindOrCreate de hojas y columnas, encabezados normalizados, filtros, negrita +2px, tablas. Relaciones referenciales. ID compacto con prefijo y contador seguro. Rol Desarrollador. UI compacta uniforme, iconos expandibles, sombras grises, botones '+' normalizados. CSS central ui y una definición por selector; JS funciones únicas, módulos por función. Estructura tipo Android Studio, HTML por dominio, servicios Apps Script dedicados. CATALOG solo Cortes read-only. No deshabilitar Drive propio GOS; verificar que BackupManager escriba solo en la carpeta oficial GOS y nunca en CATALOG/GPSpedia.


## Requisito adicional (2026-11-30): no exponer enlaces ni IDs de recursos
- Prohibido consignar enlaces directos o identificadores de recursos Google Drive/Sheets en documentación, reglas, auditorías, tareas, checkpoints, planes, changelogs, README, ejemplos o documentos de cualquier clase.
- Los valores deberán mantenerse exclusivamente en código/configuración/servicios que los requieran. Saneamiento documental no implica alterar configuración o código operativo.
- Revisar y limpiar registros documentales existentes antes de finalizar.

## Fase de investigación y evaluación funcional (registrada 2026-11-30)
1. Comparar patrones FSM y adaptarlos al flujo de instalación GPS.
2. Auditar candidatos OSS para OCR, mapas/rutas, QR y offline; licencias, dependencias y rendimiento móvil.
3. Evaluar APIs gratuitas/autohospedadas y continuidad, evitando dependencias críticas de pago sin alternativa.
4. Probar escenarios representativos, fotografías, datos vehiculares y GPS móvil.
5. Priorizar F-01 a F-14 y definir criterios de aceptación antes de implementar.
6. Resolver almacenamiento de evidencia y sincronización como dependencias de diseño.


## Nueva fase — Autonomía tecnológica, configuración y documentación viva (2026-11-30)
1. F-32: auditar el árbol real de carpetas y dependencias; documentarlo en arquitectura_estructura_GOS.md.
2. Inspeccionar hoja de cálculo y registrar pestañas, columnas, cantidad, tipos, significados, validaciones y módulos consumidores en dicho MD.
3. Verificar/planificar una hoja dedicada a CONFIGURACIÓN; identificar constantes operativas dispersas y migrarlas en fases, con validación y trazabilidad.
4. Evaluar motores propios y componentes OSS para OCR, rutas, asignación, reglas, datos, evidencias y sincronización, procurando que funciones críticas no dependan de proveedores pagados.
5. Comparar licencias, costos, cuotas, privacidad, seguridad, mantenimiento, rendimiento móvil, self-hosting y posibilidad de reemplazo.
6. Resolver almacenamiento de evidencias en la carpeta oficial Drive de GOS; CATALOG/GPSpedia permanece read-only y nunca recibe archivos.
7. Actualizar documentación, checkpoint, auditoría y changelog tras cada cambio estructural y cotejar con el estado real.


## Fase de inicialización automática del esquema (F-33)
1. Definir esquema declarativo de pestañas, columnas, relaciones, IDs, validaciones, filtros y ordenamientos.
2. Implementar FindOrCreate idempotente desde Sheets vacías y reparar estructuras incompletas.
3. Crear CONFIGURACIÓN vía FindOrCreate y migrar parámetros operativos desde constantes por fases.
4. Proteger datos e integridad; implementar migraciones incrementales no destructivas.
5. Gestionar concurrencia, fallos parciales, logs y versionado; bloquear uso si faltan elementos críticos.
6. Probar inicialización vacía, repetición, reparación, datos preservados, configuración, relaciones, filtros y errores.
7. Actualizar inventario de arquitectura con esquema objetivo y estado comprobado.


================================================================================
REPLANIFICACIÓN POR BENCHMARK FSM — 2026-11-30
================================================================================
Este bloque amplía el plan anterior sin borrar historial. Referencia: investigacion_referencias_FSM_2026-11-30.md.

Principios:
- Adoptar patrones útiles de Salesforce Field Service, Dynamics 365, ServiceTitan, Jobber, Odoo FSM y ERPNext sin replicar licencias ni dependencias.
- Priorizar despacho explicable, móvil robusto, integridad y trazabilidad.
- Incidencias públicas de ERPNext/Tesseract.js/ZXing se convierten en pruebas, no en afirmaciones de fallos generalizados.
- No seguimiento permanente, OCR autoritativo ni APIs pagas/cuotas como única vía.

## Orden de ejecución revisado

### Etapa 0 — Cimientos
0.1 Validar continuidad, rama y normativa.
0.2 Completar saneamiento PWA/rutas y consumidores.
0.3 Seguridad básica de credenciales; roles/permisos en frontend, sin sesión ni RBAC de servidor.
0.4 Resolver política de persistencia de evidencias antes de implementar almacenamiento; no Base64 en Sheets.
0.5 Completar F-33: SchemaRegistry, FindOrCreate idempotente, validación, migración, CONFIGURACIÓN y pruebas con hoja vacía.

### Etapa 1 — Núcleo de órdenes e historial
1.1 Modelo de órdenes OI/OT, estados y transiciones.
1.2 Timeline inmutable F-36.
1.3 Historial de vehículo/dispositivo F-38.
1.4 Checklists versionados F-37.
Dependencia: F-33, permisos y persistencia.

### Etapa 2 — Agenda y despacho
2.1 Modelo de recursos: sector, turno, pausas, ausencias, skills y capacidad.
2.2 Corregir selección/score y excluir no elegibles F-35.
2.3 Agenda, ventanas, expiración y conflictos.
2.4 Consola visual F-34.
2.5 Replanificación con impacto y confirmación; conservar despacho manual autorizado.
Dependencia: órdenes, eventos y rutas/geocodificación intercambiables.

### Etapa 3 — Ejecución móvil
3.1 Outbox IndexedDB idempotente, reintentos/backoff y conflictos.
3.2 Captura de checklist/evidencia online/offline.
3.3 Ciclo de vida de cámara/QR y fallback manual.
3.4 OCR asistido no bloqueante tras benchmark F-43.
3.5 Ubicación contextual/geocerca no autoritaria F-40.
3.6 Responsive y navegación móvil.
Dependencia: contratos de persistencia, límites de almacenamiento y permisos.

### Etapa 4 — Tiempo, alertas y recursos
4.1 Medir traslado, espera, ejecución y pausas F-39.
4.2 Alertas internas deduplicadas F-41.
4.3 Trazabilidad de materiales/dispositivos F-42; inventario formal solo tras definir fuente/propietario.
4.4 Dashboard en vivo incremental y métricas contextualizadas.

### Etapa 5 — Portal y cliente
5.1 Comprobante/QR no predecible y portal privado F-44.
5.2 Evidencias por categoría/etapa y privacidad.
5.3 Comunicación externa opcional, costo y consentimiento documentados.

### Etapa 6 — Certificación
6.1 Métricas operativas y reportes.
6.2 Pruebas offline, cámara, OCR, GPS y despacho concurrente.
6.3 Code Review obligatorio; observaciones que requieren cambios reinician el procedimiento.
6.4 Auditoría, limpieza de temporales, README, tareas, changelog y checkpoint.

Prioridad: integridad/esquema/permisos/estados primero; después timeline/checklist/historial; luego capacidad/agenda/despacho; después offline/cámara/ubicación; OCR, mapas avanzados, alertas externas e inventario formal condicionados a pruebas/decisiones.
Siguiente paso: retomar auditoría técnica de F-33; F-34..F-44 están registrados, no implementados.


## Investigación aplicada, experiencia del técnico y secuencia de implementación (2026-11-30)
Documento rector: `plan_investigacion_funciones_FSM_GOS_2026-11-30.md`.

La investigación no termina en recomendaciones: cada hallazgo se registra como requisito, tarea, prueba de aceptación y fase de implementación. Se debe auditar primero qué existe en GOS y ampliar OI/OT, agenda, turnos, sectores, rotación, ausencias, recepción, historial, dashboard, métricas y PWA; no crear módulos o fuentes de verdad paralelos.

Secuencia: (0) F-33 y defectos de integridad; (1) F-36 timeline, F-38 historial GPS/vehículo y F-37 checklists; (2) F-35 elegibilidad/asignación explicable y F-34 consola visual de despacho en vivo; (3) Outbox, móvil, F-43 cámara/QR/OCR y F-40 ubicación contextual; (4) F-39 tiempos, F-41 alertas y F-42 materiales/equipos; (5) F-44 portal QR; (6) piloto por sector y expansión según métricas.

F-34 es prioridad funcional aprobada, pero depende de F-33 y de la corrección de integridad de órdenes/asignación. El detalle por módulo, problemas de usuarios, pruebas y criterios de salida se mantiene en el documento rector.

### Norma de experiencia del técnico
GOS debe ayudar y coordinar, no hostigar: evitar tracking permanente, alertas excesivas, cronómetros punitivos, rankings simplistas y formularios que interrumpan. Mantener controles razonables de calidad, seguridad y responsabilidad. Las métricas se interpretan con contexto y sirven para mejorar procesos/capacidad, no para sancionar automáticamente.

### Diario de experiencia de campo
`diario_tecnico_instalador.md` será un diario vivo. Cada experiencia personal de campo que el usuario narre en esta conversación se añadirá como entrada resumida, organizada por fecha y tema, preservando detalles importantes, resolución, impacto y aprendizaje. No transcribir literalmente ni inventar información; anonimizar datos personales/clientes por defecto. Las entradas se convertirán en requisitos o mejoras candidatos y se validarán antes de generalizar.


## Gate obligatorio antes de cada implementación — investigación aplicada
Ninguna fase ni tarea pasa directamente de solicitud a código. Para cada implementación se debe abrir un expediente de investigación propio: auditar estado y consumidores GOS; definir problema y comportamiento esperado; especificar requisitos funcionales/técnicos; investigar la herramienta o tecnología concreta (documentación, versión, licencia, mantenimiento, compatibilidad, privacidad, seguridad, rendimiento, móvil/offline, costos, cuotas y alternativas); comparar cómo las plataformas de referencia resuelven ese problema; identificar retos, riesgos y mitigaciones; proponer integración y arquitectura; y establecer pruebas/criterios medibles. Registrar fuentes y fechas, distinguir evidencia de hipótesis y justificar adoptar/adaptar/desarrollar/descartar. Usar plantilla_investigacion_implementacion.md. Solo con investigación suficiente y dependencias resueltas la tarea queda LISTA PARA IMPLEMENTAR; de lo contrario queda BLOQUEADA. La investigación previa no sustituye la específica de la tarea.




## Inicio de ejecución — Fase 0 / F-33 (2026-11-30)
Se verificó v1_work en 08a237da9b99e8378ea663ed9cfef0296fb2367d y comparación con main: 48 commits adelante, 0 detrás. main conserva su HEAD anterior y no se modificó.

Se abrió expediente específico `investigacion_F33_esquema_declarativo_2026-11-30.md`. La auditoría estática confirma que FindOrCreate actual solo inicializa hojas nuevas, el inicializador general declara 17 tablas, hay 28 nombres de pestañas referenciadas por backend, falta versionado/migraciones y existen accesos posicionales. No se modificó código funcional.

**Siguiente secuencia de F-33:**
1. Completar matriz de columnas y consumidores, identificando accesos por índice fijo y relaciones.
2. Definir el SchemaRegistry completo y el contrato compatible de Configuracion.
3. Diseñar migraciones aditivas/reintentables, control de versión, errores y recuperación.
4. Implementar y probar en aislamiento con mocks (hoja vacía, repetición, faltantes, encabezados alterados, datos existentes, concurrencia y fallo parcial).
5. Validar el Spreadsheet real y el mecanismo de respaldo aprobado antes de cualquier migración de producción.

**Disponibilidad:** no se requiere conexión directa de ChatGPT a Google Drive/Sheets para desarrollar Apps Script, usar los IDs configurados ni ejecutar pruebas mock. No afirmar ejecución runtime real sin realizarla. Drive oficial GOS está autorizado para documentos, archivos, evidencias y respaldos; CATALOG es read-only. F-33 sigue siendo el gate técnico previo a F-34 por integridad y diseño, no por falta del conector.


## Ajuste Fase 0 / F-33 — inicialización de Spreadsheet y Drive desde cero (2026-11-30)
El usuario confirmó que el Spreadsheet de GOS y su carpeta de Drive están vacíos. La fase F-33 debe tratar ambos recursos como estructuras nuevas que GOS construirá desde código; no se debe mantener como bloqueo la duda sobre si ya contienen datos previos.

F-33 incorpora dos inicializadores separados, coordinados por un proceso de bootstrap:
1. Sheets / SchemaInitializer: crear pestañas, encabezados, formato, filtros, validaciones y relaciones declaradas.
2. Drive / FindOrCreateFolder: crear la jerarquía de carpetas declarada, verificando cada nombre bajo su carpeta padre, reutilizando coincidencias y creando solo las faltantes, incluidos padres ausentes.
3. Bootstrap coordinador: ejecutar de forma segura, registrar versión/estado, diagnosticar errores parciales y permitir reintentos sin duplicados. No declarar inicialización completa si falla un recurso crítico.
4. Pruebas: Spreadsheet vacío y carpeta vacía; ejecuciones repetidas; carpetas parciales; padres ausentes; nombres repetidos bajo padres distintos; fallos parciales; concurrencia y permisos insuficientes.

La jerarquía de Drive se crea idempotentemente dentro de la carpeta oficial GOS. Se permiten documentos, evidencias, archivos y respaldos en esa carpeta; nunca se escribe en CATALOG. BackupManager debe completarse y probarse, no deshabilitarse por una prohibición general. La prueba runtime de permisos/creación real queda pendiente hasta ejecutarse desde un entorno autorizado, pero no bloquea diseño, código ni mocks.


## Estándar de construcción de hojas — obligatorio en F-33
La inicialización desde cero debe construir cada hoja completamente, no crear solo la pestaña y sus columnas. Cada definición declarativa debe especificar encabezados normalizados, estilo uniforme de encabezados, filtros, columna ID propia y relaciones con otras tablas cuando correspondan.

El ID debe ser único y estable, independiente del número de fila y del ordenamiento. El formato y la generación se definirán en un contrato central, después de evaluar UUID/prefijo/secuencia y sus consecuencias; no se aceptan IDs basados únicamente en la fila. Las relaciones se documentarán en una matriz central con campos origen/destino, cardinalidad, obligatoriedad y reglas de integridad; se usarán IDs estables y se justificarán las tablas sin relaciones.

El SchemaRegistry debe ser la fuente única de estos metadatos. FindOrCreate deberá aplicarlos de forma idempotente, reparar estilos/filtros cuando sea seguro y validar integridad sin borrar datos ni reordenar columnas destructivamente. La aceptación F-33 exige pruebas de encabezados duplicados, IDs duplicados, referencias huérfanas y ejecuciones repetidas.


## Control obligatorio de inicio de sesión — lectura documental
Antes de cada sesión de trabajo se debe cumplir el protocolo de lectura definido en Instrucciones.md, respetando el orden: Instrucciones.md → README.MD → checkpoint.md → plan_de_trabajo_gos.md → tareas_pendientes.txt → Auditoria.txt → Instrucciones.txt → arquitectura_estructura_GOS.md → ChangesLogs.txt → investigación y documentos de tarea activa → plantilla de investigación cuando aplique → demás documentos técnicos del alcance.

La lectura se repite en cada sesión y debe ser completa para los documentos base. Contrastar checkpoint y rama con GitHub. Registrar en el checkpoint los documentos realmente leídos y los que no pudieron consultarse. Esta verificación es previa a implementar y no sustituye auditoría ni investigación específica.


## Gate de preparación previo a F-33 — auditoría 2026-11-30
La auditoría de preparación concluyó que F-33 requiere completar diseño y pruebas antes de habilitar funciones dependientes. Los trabajos pendientes son: (1) configuración reproducible de Apps Script GOS y uso de IDs ya definidos en código; (2) inventario completo de tablas, columnas y consumidores, incluidas Usuarios y Ordenes_Archivo; (3) contrato global de IDs y matriz relacional; (4) SchemaRegistry, MigrationRegistry, FindOrCreate y bootstrap Drive oficial GOS; (5) harness y batería de pruebas mock; (6) BackupManager completo, seguro y restaurable dentro de GOS; (7) diseño de concurrencia que no anide el ScriptLock global existente. La falta de conexión directa de ChatGPT a Google no es un bloqueo de desarrollo.

El usuario confirmó que Spreadsheet y carpeta raíz están vacíos y proporcionó sus IDs para la configuración. No se necesita conector Google para desarrollar el código ni pruebas mock. La verificación runtime de permisos/creación real se declara pendiente hasta ejecutarse en Apps Script autorizado; no es bloqueo para implementación. Informe de referencia: auditoria_preparacion_implementacion_F33_2026-11-30.md.


## Corrección de política de respaldos y separación GOS/CATALOG (2026-11-30)
Los respaldos de GOS están permitidos en la carpeta oficial de proyecto GOS, dentro de su ubicación dedicada (por ejemplo, `Backups`). La prohibición aplica a las carpetas/recursos de consulta técnica de GPSpedia/CATALOG: no se deben guardar allí respaldos, evidencias ni archivos operativos GOS. CATALOG permanece read-only.

El código actual de `BackupStorageDestination.save()` usa `CONFIG.ROOT_FOLDER_ID` y crea/usa `Backups` bajo esa raíz. No se requiere deshabilitar BackupManager por política; debe verificarse que el valor efectivo de `ROOT_FOLDER_ID` corresponda a la carpeta oficial GOS. Si no se puede verificar, el guardado debe fallar de forma segura y no recurrir a recursos CATALOG. Esta corrección no resuelve la discrepancia independiente del Spreadsheet ni el bloqueo de acceso runtime.


## Apertura formal de implementación — 2026-11-30

La etapa de implementación queda formalmente abierta con un Gate 0 obligatorio: revalidación integral de todas las tareas y solicitudes históricas, desde las primeras hasta las más recientes. Ninguna tarea se considerará cumplida solo porque aparezca marcada como completada en documentos anteriores.

**Secuencia de arranque:**
1. Reauditar todas las solicitudes y tareas históricas, incluidas las completadas.
2. Contrastar cada requisito con código real, arquitectura, dependencias, consumidores y flujo completo.
3. Ejecutar pruebas pertinentes y registrar evidencia actual; distinguir pruebas estáticas/mock de ejecución real en Apps Script.
4. Reclasificar cada requisito y registrar correcciones, regresiones y bloqueos en Auditoria.txt y tareas_pendientes.txt.
5. Actualizar la secuencia de implementación conforme a los resultados.
6. Iniciar F-33 como primer gate técnico: esquema declarativo, FindOrCreate, encabezados, estilos, filtros, IDs, relaciones, migraciones e integridad.
7. No avanzar a funciones posteriores hasta superar las dependencias de F-33 que afecten sus datos y operaciones.

La disponibilidad de los IDs de recursos propios de GOS y del código/servicios Apps Script permite desarrollar sin conexión directa a Google Drive o Google Workspace. Se podrán construir y ejecutar pruebas aisladas/mock y validaciones estáticas. La ejecución real en el entorno de Google se registrará únicamente cuando efectivamente se realice.


===============================================================================
REPLANIFICACIÓN POR REVALIDACIÓN GATE 0 — 2026-11-30
===============================================================================
Fuente: auditoria_revalidacion_integral_2026-11-30.md y tareas_pendientes.txt (GOS-RV-001 a GOS-RV-063).

La primera pasada amplia confirma que el proyecto requiere correcciones transversales antes de ampliar funciones. Esta replanificación prevalece sobre cualquier bloque anterior que presente como bloqueo la ausencia de conexión directa de ChatGPT a Google o que prohíba el uso de Drive oficial GOS.

## Orden de trabajo actualizado

0. Gate 0 — cerrar trazabilidad histórica PRIMERO–VEINTICINCOAVO; completar evidencia por subrequisito y convertir brechas en tareas.
1. Seguridad operativa básica: retirar secretos de logs; completar flujo de contraseña con hash sencillo y migración a Usuarios GOS; frontend organiza roles/permisos; no hay sesión ni RBAC de servidor; minimizar DTOs y corregir XSS.
2. F-33 — esquema declarativo: inventario total de tablas/columnas/consumidores; contrato de IDs y relaciones; SchemaRegistry, FindOrCreate, migraciones, configuración y pruebas mock.
3. Integridad OI/OT y estados: transiciones permitidas, historial de eventos con ID y consistencia multihoja de recepción.
4. Agenda y despacho: corregir cupos/propietarios, motor de elegibilidad y asignación, sector/skills/disponibilidad, tiempos y consola de despacho.
5. PWA y ejecución móvil: scope seguro de caché, manifest, responsive, Outbox offline y ciclo de vida de ubicación contextual.
6. Evidencias y respaldos: archivos en carpeta oficial GOS; metadatos/referencias en Sheets; BackupManager completo, verificable y restaurable. No escribir en CATALOG.
7. Consulta técnica y portal: contrato read-only de CATALOG, URL base GitHub Pages, QR sin fuga a terceros y portal seguro.
8. Calidad y documentación: harness, CI, pruebas, Code Review, mapa de arquitectura real y limpieza documental.

## Reglas de disponibilidad y validación
- Los IDs de los recursos GOS y los servicios Apps Script están definidos en la configuración/código. No se necesita conexión directa de ChatGPT a Google Drive/Workspace para desarrollar, inspeccionar estáticamente o ejecutar pruebas mock.
- No afirmar que una prueba runtime se ejecutó en Google si no se hizo. La ausencia de runtime real no impide crear módulos, harness, mocks y validar lógica.
- Drive oficial GOS puede almacenar evidencias, documentos y respaldos. CATALOG es exclusivamente consulta técnica y nunca destino de escritura.
- La autenticación debe seguir VEINTEAVO: básica, sin validación redundante por servicio ni tokens complejos; los defectos de contraseña, logs y bloqueo temporal sí deben corregirse.
- No iniciar F-34–F-44 antes de cerrar los cimientos F-33 que afecten a sus datos, integridad y permisos.

Estado: Gate 0 sigue abierto; F-33 es el primer gate técnico. Las tareas GOS-RV-001..066 son hallazgos revalidados, no cambios ya implementados.
===============================================================================


## Extensión de hallazgos de segunda/tercera pasada
Las tareas GOS-RV-024..063 amplían el orden anterior y quedan integradas en los mismos gates:
- CATORCEAVO: formulario unificado, borrador, expiración autónoma, validación de VIN y datos condicionales.
- Roles: centralizar alias Técnico/Técnico exterior y aplicar permiso al entrar a Administración.
- OT: lista blanca de campos, ID y VIN únicos.
- Datos maestros: eliminar identidad ficticia/sector por defecto y asegurar ID estable en cada hoja/evento.
- Agenda: capacidad solo desde técnicos activos y elegibles; no inventar cupos cuando no hay personal.
- Calidad y operación: fotos, timestamps reales, métricas y replanificación sin solapamientos.
- Coordinación: notificaciones persistentes; validación de indisponibilidad; ubicaciones guardadas y parser de mapas; clasificación de viajes por contexto geográfico.

Estas correcciones no cambian el orden de dependencias: Gate 0 → F-33 → integridad OI/OT → agenda/despacho → PWA/offline/ubicación → evidencias/respaldos → consulta/portal → calidad y piloto.


## Matriz de trazabilidad histórica
La matriz `matriz_trazabilidad_revalidacion_GOS_2026-11-30.md` es el índice de verificación de solicitudes PRIMERO–VEINTICINCOAVO, tareas técnicas A-01..A-29 y funciones F-31..F-44. Cada fila enlaza estado revalidado, archivos/handlers, hallazgos y tareas correctivas. Mantenerla sincronizada con `Auditoria.txt`, `tareas_pendientes.txt` y `checkpoint.md`. La matriz es una primera versión; el Gate 0 no se cierra hasta que cada subrequisito tenga evidencia de prueba.


## Reconciliación de Gate 0 — F-34 a F-44 (2026-11-30)
La matriz `matriz_trazabilidad_revalidacion_GOS_2026-11-30.md` ahora incorpora, para F-34–F-44, archivos, handlers, consumidores, brechas y pruebas de aceptación pendientes. H-82/GOS-RV-060 cubre checklists técnicos versionados; H-83/GOS-RV-061 cubre la consola unificada de despacho. No se declara implementación ni pruebas. El siguiente gate documental es completar evidencia por subrequisito histórico PRIMERO–VEINTICINCOAVO y A-01–A-30; F-33 sigue después del cierre de Gate 0.


## Sincronización de Gate 0 — H-85/H-86 (2026-11-30)
- H-85 / GOS-RV-063: integridad de sesión frontend; resolver junto con H-61/GOS-RV-040 sin contradecir VEINTEAVO.
- H-86 / GOS-RV-064 (aceptación anterior supersedida): `Instalación completada` no cierra la orden; detiene solo el seguimiento GPS transitorio y libera Wake Lock, conservando la OT pendiente de entrega/firma.
- H-87 / GOS-RV-065: métricas y reajuste idempotentes, sin duplicarse entre instalación completada y entrega.
- H-88 / GOS-RV-066: snapshot de coordenadas e idempotencia del evento de salida.
- Estas tareas permanecen pendientes; no se modificó código ni se ejecutaron pruebas.
- El checkpoint y la auditoría acumulada registran H-01..H-88 y GOS-RV-001..066. Gate 0 continúa abierto.


## Resolución de contradicción del flujo geocerca → entrega (2026-11-30)
- Se corrige H-86/GOS-RV-064: `Instalación completada` no es terminal; `Finalizada` exige entrega y firma del cliente.
- H-87/GOS-RV-065: métricas y reajuste pueden ejecutarse en ambos estados y duplicarse; elegir un solo hito de ejecución por tipo de trabajo.
- H-88/GOS-RV-066: el evento automático necesita snapshot de coordenadas y protección idempotente.
- Orden de dependencias: definir transición/semántica de estados y evento idempotente (H-41/GOS-RV-006/037) antes de ajustar limpieza UI y persistencia de métricas; F-40 y F-39 dependen de ello.
- Esta actividad es auditoría documental; no autoriza modificar código todavía.

## Revalidación adicional — cierre de entrega, firma y compatibilidad del historial (2026-11-30)

La revisión de H-41/GOS-RV-006/GOS-RV-037, relacionada con H-87/H-88, detectó H-89/GOS-RV-067. El flujo actual permite marcar Finalizada desde estados previos sin pasar por la entrega; el backend no exige confirmación ni firma y el formulario de entrega persiste la firma en OI, no en Firma_Cliente_Entrega de OT.

Orden obligatorio de dependencias:
1. Definir catálogo canónico de estados, transiciones permitidas, actor autorizado, precondiciones y eventos compensatorios (H-41/GOS-RV-006).
2. Definir esquema de eventos/IDs y migración compatible. Antes de añadir ID a Historial_Estados, migrar el reporte de horas extra que consume posiciones fijas; Log_Rendimiento debe separar ID propio de la referencia a la OI/OT (GOS-RV-037).
3. Resolver fuente canónica por tipo de firma y relación OI↔OT (H-67/GOS-RV-046).
4. Implementar validación backend de entrega/firma antes de Finalizada (H-89/GOS-RV-067).
5. Con la transición/evento idempotente establecidos, resolver limpieza de activeOrder/Wake Lock (GOS-RV-064), único hito de métricas/reajuste (GOS-RV-065) y snapshot de geocerca (GOS-RV-066).

No se inicia implementación funcional en esta actividad. Gate 0 continúa abierto; F-33 espera el cierre integral de la trazabilidad histórica.

## Riesgo de protección de ramas — H-90/GOS-RV-068 (2026-11-30)

GitHub informa que main tiene protected=false y protection.enabled=false. La instrucción de no modificar main se ha respetado, pero no existe bloqueo server-side. Registrar como tarea independiente activar ruleset/protección para impedir push directo no autorizado, force-push y eliminación; exigir PR según política del propietario. Los checks requeridos se configurarán cuando exista CI/harness estable. No modificar contenido de main ni cambiar settings durante esta auditoría.

## Matriz FSM OI/OT — H-91/GOS-RV-069 (2026-11-30)

Se generó `matriz_estados_GOS_Gate0_2026-11-30.md` como propuesta de separación OI despacho y OT ejecución/recepción/entrega. Es borrador de investigación y no autoriza código. Reconciliar tipos de trabajo, excepciones, consumidores, migración, permisos, evento idempotente y evidencia; convertir brechas en tareas y pruebas. Gate 0 permanece abierto.


## Reconciliación OI/OT y portal — adenda 2026-11-30 (Gate 0)
- H-92/GOS-RV-070: corregir URL QR/portal y validar raíz/subdirectorio; identificar stub y portal operativo.
- H-93/GOS-RV-071: backend debe aplicar FSM/rol/precondición a updateOrderStatus; rechazo de transiciones inválidas y efectos idempotentes.
- H-94/GOS-RV-072: proteger contador/creación OT ante concurrencia y reintentos, definir cardinalidad OI↔OT y reconciliación multihoja.
- Estas tareas se incorporan al inventario previo de consumidores; no se implementa funcionalidad antes de Gate 0.


## Adenda — geocerca y evidencia de entrega (Gate 0)
- H-95/GOS-RV-073: evaluar automatismo de salida de geocerca que marca Instalación completada durante pruebas, definir evidencia y transición autorizada.
- H-96/GOS-RV-074: reconciliar firma/fecha de entrega con campos OT, separando recepción, técnico y entrega.
- Validar contra matriz FSM, requisitos históricos, roles, reintentos y fallos parciales. Sin implementación hasta Gate 0.


## Adenda — métricas dashboard (Gate 0)
- H-97/GOS-RV-075: separar instalación técnica completada, pendiente de entrega y cierre administrativo; reconciliar todos los consumidores de métricas.


## Continuidad de Gate 0 — sesión iniciada 2026-11-30
La revalidación de consumidores OI/OT continúa, sin cambios funcionales. HEAD remoto v1_work confirmado en `ef1a21c21711d2f5060774f9b4e093204f982a78`; main en `be1d051e85f2eb296171e88a5b08a6b9144b5dec`, diferencia 369 ahead/0 behind. Evidencia parcial de dashboard, handler de estados, historial y rendimiento añadida a Auditoria.txt/checkpoint. Gate 0 no está cerrado. Próximo bloque: lectura documental completa y consumidores restantes (Agenda, reportes, horas extra, portal, filtros y excepciones), reconciliación FSM y pruebas mock/estáticas pertinentes.


## Continuación Gate 0 — 2026-11-30
1. Completar reconciliación del flujo de estados y consumidores OI/OT, dashboard y Agenda.
2. Auditar integridad de eventos, recepción, creación OT, performance logging y horas extras (casos límites/idempotencia/concurrencia).
3. Inventariar motor stubs y trazabilidad de tareas; priorizar bloqueos sin tocar código funcional.
4. Preparar pruebas reproducibles para Apps Script/Sheets y pruebas de cliente; distinguir pruebas estáticas de runtime.
5. Mantener Gate 0 abierto hasta revisión completa documental y de auditoría; main protegido.


## Gate 0 — revalidación adicional de Portal, Agenda y horas extras (2026-11-30)
- Portal: comprobar filtrado público, escape XSS, observaciones, token y URL QR; ruta de despliegue y proveedor QR.
- Agenda: reconciliar permisos/sector con roles reconocidos y backend; timezone UTC/local, slots y cache/polling.
- Horas extras: reconciliar índice y esquema de eventos, selección de inicio/fin, timezone, estados terminales y persistencia mensual idempotente.
- Confirmar estos consumidores contra matriz FSM y tareas H-25/H-31/H-46/H-62/H-63/H-80/H-92/H-97; mantener Gate 0 abierto.


## Arquitectura de servicios propios — actualización 2026-11-30

Se recupera y desarrolla la propuesta anterior de ocho dominios lógicos GOS: GOS-Auth, GOS-Admin, GOS-Orders, GOS-Scheduler, GOS-Dispatch, GOS-Reception, GOS-Files y GOS-Reports. GPSpedia-ReadOnly es un adaptador externo CATALOG, no un servicio operativo de GOS.

Secuencia y restricciones:
1. Mantener Gate 0 como primera puerta; no iniciar código funcional ni desplegar endpoints mientras siga abierto.
2. Cerrar decisiones de seguridad/RBAC y migración de usuarios (GOS-RV-040/045).
3. Completar F-33 y su infraestructura de datos, IDs, relaciones, migraciones y pruebas.
4. Definir contratos y propietarios de acciones; extraer los ocho dominios internamente dentro de la solución GOS.
5. Mantener persistencia, locking, transacciones e idempotencia coordinados. No separar proyectos Apps Script que escriben al mismo Spreadsheet hasta demostrar una coordinación global.
6. Migrar consumidores por dominio; retirar AUTH y referencias a WRITE/USERS/FEEDBACK solo tras verificar que no quedan llamadas.
7. Implementar GPSpedia-ReadOnly como cliente mínimo CATALOG; eliminar la simulación getTechnicalConsultation después de validar la respuesta real.
8. Auditar services/GPSpedia/catalog.js y retirar el código externo únicamente cuando se confirme que no tiene consumidores ni despliegues.
9. Certificar contratos, regresiones, concurrencia, ausencia de escrituras CATALOG y recuperación de fallos.

Documentación detallada y matriz de acciones: arquitectura_servicios_GOS.md. Tareas nuevas: GOS-RV-076 y GOS-RV-077. Estas tareas no alteran el orden Gate 0 → F-33 → integridad y servicios de dominio.


### Reconciliación específica de CATALOG — GOS-RV-078
La referencia histórica a nueve consultas/estructuras de GOS-RV-016 debe contrastarse con la configuración vigente: una integración CATALOG y la acción getCatalogData. La instrucción actual establece consulta read-only para modelo, nombre, imagen y capacidades técnicas. No crear endpoints ni campos supuestos. La persistencia de resultados operativos, si se requiere, pertenece exclusivamente a GOS. Esta validación precede al adaptador GPSpedia-ReadOnly.


### Topología obligatoria — GOS-RV-079 (decisión del usuario, 2026-11-30)
La propuesta anterior de modularizar primero dentro de un backend único queda reemplazada como topología final. Los ocho dominios deben tener deployments Apps Script independientes y administrarse desde un único ServiceRouter frontend que concentra sus URLs. La UI y los motores no deben invocar servicios directamente ni almacenar URLs. CATALOG se configura aparte en el mismo router como integración read-only. El frontend organiza roles, permisos y visibilidad; los servidores no implementan autenticación, sesión ni autorización por rol/sector. Resolver explícitamente coordinación de escrituras entre deployments, ya que ScriptLock no es compartido. La migración se ejecuta gradualmente, respetando Gate 0 y F-33.



## GOS-RV-080 — Ficha resumida de consulta vehicular (H-102)
La consulta debe mostrar exclusivamente logo de marca, imagen del vehículo, modelo, versión o tipo de encendido, rango de años y aplicabilidad de bloqueo/apertura. Se excluyen fotos/datos de corte, categoría, notas, cableado y capacidades adicionales. La UI debe consumir una proyección de lista blanca, no el objeto CATALOG crudo. No inferir capacidades por ausencia de campo ni por categoría. Dependencias: Gate 0, F-33 y GOS-RV-078 (contrato CATALOG read-only verificado). Investigación inicial registrada en investigacion_consulta_vehiculos_GOS_2026-11-30.md; no implementar hasta liberar las dependencias.

## Continuidad Gate 0 — evidencia adicional 2026-11-30
- Revalidar H-80/H-92 del Portal: observaciones internas, interpolación HTML, token y URL/QR.
- Revalidar H-46/H-62/H-63 y GOS-RV-040/045: handleGetOrders devuelve todas las órdenes; el filtrado por sector ocurre en el cliente; comprobar caché IndexedDB y sesión.
- Revalidar fechas Agenda: mezcla de fechas locales y toISOString(); probar cambio de día y UTC/local.
- Revalidar capacidad y reservas: handleGetDivisionTechniciansCount usa fallbacks 4/1; bookSlot permite continuar si falla lock.
- Revalidar reportes: handleGenerateReport no aplica filtro sector/actor visible en el handler; reportes engine sigue stub.
- Revalidar horas extras: identidad desde requestorUsername, índices posicionales, orden de eventos, estados terminales y persistencia mensual no idempotente.
Gate 0 permanece abierto; no se modifica código funcional durante la auditoría.





## Resolución normativa de roles y migración de usuarios — GOS-RV-040/045 (2026-12-02)
### GOS-RV-040 — política vigente
Instrucciones.md sustituye el diseño anterior de contexto firmado, sesiones y autorización en servidor. El frontend organiza roles, privilegios, permisos y visibilidad; los servidores GOS son una capa ligera de comunicación con Sheets y solo realizan comprobaciones técnicas mínimas de estructura, tipos e integridad. No implementar tokens, claims, middleware, introspección ni validación de roles/identidad por solicitud. La limitación frente a llamadas directas o manipulación del navegador debe documentarse sin presentar el RBAC visual como protección criptográfica.

### GOS-RV-045 — usuarios GOS
GOS-Admin es propietario de perfiles, roles, permisos, sectores y relaciones; GOS-Auth se limita a verificación/cambio de contraseña con hash sencillo. No crear entidad de sesiones ni claims. GOS debe migrar la fuente Users externa a almacenamiento propio una vez aprobado F-33, con inventario de cuentas, IDs/relaciones y plan reversible. CATALOG permanece como única integración GPSpedia read-only. No registrar contraseñas ni credenciales en logs.





## Adenda GOS-RV-077/GOS-RV-078 — trazabilidad de CATALOG (2026-11-30)
La inspección del árbol encuentra dos fuentes GPSpedia-CATALOG: services/GPSpedia/catalog.js v2.4.1 y Legacy/catalog/catalog.js v2.4.0, con configuraciones de datos distintas. La URL CATALOG declarada por GOS coincide con la del frontend Legacy, pero no existe .clasp.json, manifiesto de CATALOG ni workflow de despliegue que demuestre qué fuente está publicada. No asumir correspondencia ni retirar la fuente 2.4.1. GOS solo consume getCatalogData en el código inspeccionado; el handler entrega una estructura amplia que debe reducirse mediante adaptador/DTO read-only. Sin acceso al deployment y sin respuesta real no se certifica el contrato ni la semántica bloqueo/apertura. GOS-RV-077/078 continúan abiertos y bloquean GOS-RV-080.





## Revalidación de firmas y FSM OI/OT — 2026-11-30
Se amplía GOS-RV-046/067/069/071/072/073:
- Firmas de recepción se envían a OT, pero la UI continúa aunque saveOTDetails falle; recepción puede reportarse exitosa con actualización parcial. Firma de entrega se guarda en OI.Firma Digital aunque la OT tiene Firma_Cliente_Entrega/FechaHora_Entrega. Portal lee firma desde OI.
- La acción genérica Finalizar permite saltar el formulario de entrega. El backend escribe estado y firma sin validar FSM ni precondiciones.
- El técnico cambia estados de OI; OT solo recibe estado en creación/recepción. handleCreateOT marca OI Vehículo recibido antes de guardar recepción.
- saveOTDetails acepta cualquier columna enviada; se requiere allowlist por operación.
- Corrección H-94: doPost sí serializa acciones con ScriptLock en el deployment actual. No hay idempotency key; handleCreateOT consume contador antes de revisar OT existente y no valida unicidad de IDs manuales. El lock actual no se comparte entre deployments.
- Geocerca cambia estado a Instalación completada sin snapshot estructurado del evento.
La matriz FSM existente es propuesta; falta aprobar estados/transiciones por tipo de trabajo y alinear todos los consumidores antes de implementar.


## Revalidación F-33 — inventario de esquema antes de SchemaRegistry (2026-12-01)

Nueva evidencia de preparación:
- El inventario de código consolida 28 tablas/recursos, con 17 definiciones en initializeSystem y 11 tablas adicionales usadas fuera del inicializador.
- Doce tablas no tienen ID propio o esquema verificable; la tabla Usuarios local no tiene headers y Ordenes_Archivo se crea sin encabezados.
- Relaciones candidatas se guardan por nombre/texto; falta declarar FK/cardinalidad y migrar consumidores.
- BackupManager incluye solo 10 de 28 tablas y puede dar éxito parcial.
- No hay harness/SchemaRegistry/MigrationRegistry; no ejecutar bootstrap real.

Secuencia F-33 actualizada:
1. Completar matriz handler -> tabla -> columnas -> efectos secundarios, incluidos índices físicos y seeds.
2. Aprobar identidad GOS/propiedad de usuarios y resolver Usuarios local vs Users externo.
3. Definir contrato ID/UK/FK/nullable/ownership/retención y política de archivo.
4. Declarar SchemaRegistry y migraciones; después construir mocks y validar bootstrap desde Spreadsheet vacío.
5. Completar BackupManager, checksum/restauración y pruebas aisladas.
6. Solo tras Code Review, comparación manual con respaldo y aprobación Gate 0, registrar pruebas Beta y validar deployments aislados.


## F-33 — Matriz de persistencia por acción (2026-12-01)

Se completó el mapa estático de 50 acciones de doPost a recursos/columnas/efectos en `matriz_handler_persistencia_columnas_GOS_F33_2026-12-01.md`.

Prioridad inmediata:
1. Separar query/command para las acciones GET que inicializan, expiran, notifican, guardan reportes o crean carpetas.
2. Definir owner de escritura por entidad y permisos/sector por acción.
3. Definir proyecciones de columnas sensibles para OT, portal, usuarios, firmas y métricas.
4. Resolver las referencias por nombre/índice fijo y el contrato de IDs/FK.
5. Diseñar pruebas aisladas y harness; no activar recursos reales.


## F-33 — Compatibilidad de índices y seeds (2026-12-01)
Antes de declarar el esquema listo:
- Migrar los accesos físicos a nombres/SchemaRegistry y probar columnas reordenadas.
- Definir la fuente de identidad GOS; no redirigir Users externo a una hoja vacía.
- Eliminar seeds de usuarios-sector demo y validar catálogos contra requisitos.
- Hacer bootstrap independiente del contenido actual de Configuracion, con versionado e idempotencia.
- Probar hojas parciales, contadores, IDs y seeds en harness mock.


## F-33 — Ownership y coordinación de ocho deployments (2026-12-01)
- Aplicar la matriz de propiedad única antes de SchemaRegistry.
- Cada deployment escribe solo tablas de su propiedad; los demás solicitan comandos al propietario.
- Separar perfiles de usuario (GOS-Admin) de credenciales (GOS-Auth).
- Migrar reservas desde filas temporales de Ordenes a Reservas (GOS-Scheduler).
- Mover binarios y metadatos a GOS-Files; Reception/Orders coordinan por comandos.
- Centralizar Auditoria/Logs/Notificaciones bajo un único escritor o definir partición segura antes de implementar.
- Probar fallos parciales, reintentos, idempotencia y recuperación entre deployments en mocks.


## GOS-RV-040 / GOS-RV-045 — Identidad y migración de usuarios (reconciliación 2026-12-02)
1. Definir schema Usuarios (Admin), Credenciales (Auth) y Usuarios_Sectores con IDs/FK en F-33.
2. No crear PoC de KDF, firmas, sesiones ni tokens: esos mecanismos están supersedidos por Instrucciones.md.
3. Inventariar cuentas/roles/sectores desde una exportación restringida y preparar migración reversible; no escribir en GPSpedia.
4. Probar duplicados, cuentas inactivas, formatos heredados de hash, reset y rollback; no conservar contraseñas en claro.
5. Cambiar ServiceRouter y retirar AUTH/USERS/WRITE/FEEDBACK externos solo tras pruebas, Code Review y autorización de migración.


## GOS-RV-021 — Harness local (2026-12-01)
Se añadió un harness Node 22 sin dependencias y un workflow de pruebas estáticas en v1_work. Primero validar su ejecución y resultados; después ampliar mocks de Apps Script (SpreadsheetApp, LockService, DriveApp, PropertiesService y ContentService). Ninguna prueba del harness puede llamar servicios reales ni desplegar.


## GOS-RV-021 — Resultado inicial de harness
GitHub Actions ejecutó 11/11 pruebas estáticas con éxito en commit 934d8b407879d401bd5f4469fece6cdad92a822b. Se amplía a 12 pruebas y se actualizan actions a v5; el nuevo commit debe volver a pasar. No se considera que estas pruebas implementen ni validen seguridad funcional.


## GOS-RV-021 — Mocks Apps Script
Añadir/ejecutar tests aislados con mocks de SpreadsheetApp, DriveApp, LockService, PropertiesService, Utilities y ContentService. Priorizar bootstrap parcial, headers, IDs, OT, auth, backup y efectos secundarios. Los tests de caracterización de defectos no se cuentan como aceptación ni como implementación.


## Actualización 2026-12-01 — evidencia runtime y continuidad
- DATA-61 a DATA-80 caracterizadas en harness; 20 tests nuevos, CI acumulado 161/161 PASS.
- Matriz F-33 actualizada con resultados, límites y decisiones pendientes.
- Gate 0/F-33 sigue bloqueado; no modificar esquema/handlers productivos ni ejecutar Beta hasta aprobar SchemaRegistry, contratos, ownership, roles/permisos frontend, FSM, proyecciones y migración reversible. No se exige RBAC de servidor.
- Próxima actividad: DATA-82, paquete de decisiones de contrato OT/recepción.


## Actualización 2026-12-01 — DATA-81/82
- Consolidada la evidencia runtime DATA-61 a DATA-80 en la matriz F-33 (20 tests, CI acumulado 161/161 PASS).
- Paquete de 15 decisiones contractuales preliminares creado; ninguna se considera aprobada ni autoriza modificar handlers/esquema.
- Roles/visibilidad se organizan en frontend; no añadir RBAC de servidor, middleware ni sesiones avanzadas.
- Próximo: SchemaRegistry preliminar de 28 tablas, documentación solamente; Gate 0/F-33 sigue bloqueado.


## Actualización 2026-12-01 — DATA-82/83
- DATA-82: paquete de 15 decisiones contractuales preliminares; no aprobadas.
- DATA-83: SchemaRegistry preliminar con 28 tablas actuales y 4 entidades candidatas. Campos no verificados permanecen marcados como pendientes.
- No se exportan datos reales, no se escribe en CATALOG/GPSpedia, no se crean tablas/seeds y no se modifica producción.
- Siguiente: revisar integridad del SchemaRegistry contra catálogo/matriz y completar columnas dinámicas/posicionales.


## Actualización 2026-12-01 — DATA-83/84
- SchemaRegistry preliminar revisado: 28 tablas actuales, 4 candidatas; Usuarios local es recurso auxiliar no registrado referenciado por lockSlot.
- DATA-84 caracteriza el efecto de lockSlot: creación de Usuarios y fallback de sector. Sin RBAC servidor ni cambios productivos.


## Actualización 2026-12-02 — DATA-95/96
- DATA-95 consolida DATA-84..94 en matriz F-33; suite global 173/173 PASS.
- DATA-96 agrega 12 decisiones contractuales pendientes sobre locks, agenda, query/command y horas extras. Ninguna aprobada ni implementada.
- Siguiente: completar auditoría/changelog y solicitar aprobación explícita antes de modificar handlers/esquema. Gate 0/F-33 y Beta siguen bloqueados.


## Bloqueadores normativos DATA-97 — 2026-12-02
- H-101: handlers GOS leen/escriben Users externo (appendRow/setValue/deleteRow) y main.js los consume; contradice independencia GOS y no escritura en USERS heredado.
- H-102-SEC (hallazgo de DATA-97): getUserRole y getOvertimeReport conservan comprobaciones de rol heredadas que contradicen Instrucciones.md; no añadir RBAC de servidor. H-102/GOS-RV-080 corresponde a consulta vehicular y es un hallazgo distinto.
- No cambiar producción sin resolver ownership de usuarios y ajustar el contrato; DATA-92/93 solo caracterizan el comportamiento actual.


## Addendum normativo DATA-135 — seguridad simple y desambiguación de hallazgos (2026-12-02)
- Instrucciones.md prevalece sobre recomendaciones históricas de sesión firmada, token interno, claims, middleware, KDF costosa y RBAC de servidor. Esos diseños no son tareas vigentes.
- La UI administra roles/permisos/visibilidad. Los servidores no autentican ni autorizan por rol/sector; solo realizan comprobaciones técnicas mínimas de payload e integridad. GOS-Auth aplica el hash sencillo solicitado y no emite sesión/token.
- H-101 (DATA-97) sigue siendo bloqueo de propiedad: Users externo y escrituras GOS deben migrarse tras F-33.
- **H-102-SEC** identifica los role lookups heredados del expediente DATA-97; **H-102/GOS-RV-080** identifica la consulta resumida de vehículos. No son el mismo hallazgo.
- No se autoriza migración ni cambios productivos mientras Gate 0/F-33 siga bloqueado.


## DATA-169-R2 — D27 resuelta (2026-12-07)
- Un RoleID escalar por cuenta, administrado por GOS-Admin.
- Backend proyecta el RoleID sin revalidación RBAC por llamada; frontend configura visibilidad con permisos UI.
- No Usuario_Roles ni arrays. CI 47933429434: 305/305 PASS.
- R2 sigue pendiente de completar contratos Admin/Auth, constraints e integridad y Code Review final.


## DATA-169-R2 — auditoría focalizada y plan Admin/Auth (2026-12-07)
- Auditoría focalizada completada: H-R2-01..06; D27 permanece resuelta.
- Plan por fases en plan_implementacion_DATA169_R2_Admin_Auth_2026-12-07.md.
- Implementación inicial autorizada: harness sintético, catálogo RoleID activo, integridad Admin/Auth y allowlists de payload.
- Runtime main.js/gos-core.js, endpoints, SchemaRegistry físico, Apps Script, recursos reales y GPSpedia fuera del alcance. Gate 0/F-33/Beta bloqueados.


## DATA-169-R2 — implementación controlada completada, aprobación pendiente (2026-12-07)
- Auditoría focalizada y plan por fases ejecutados. H-R2-01..08 resueltos en harness/documentación; propuesta Tecnicos_Ubicacion pendiente de aprobación.
- Harness: RoleID configurable/activo, recuperación idempotente, integridad Admin/Auth, CredentialID PK/UsuarioID UNIQUE, allowlists y DTO sin secretos, NFC+trim+lowercase para username.
- CI final run 47937175409: SUCCESS 324/324 PASS, 0 FAIL, 0 skipped. Code Review interno y comparación con backups completados.
- Ownership reconciliado: Tecnicos perfil GOS-Admin; D25 usa TecnicoID; Users externo no se migra ni consulta. Matriz F-33/SchemaRegistry/arquitectura/modelo actualizados.
- No runtime, endpoints, Apps Script, datos reales, GPSpedia ni despliegues. SchemaRegistry sigue borrador.
- DATA-169-R2 queda lista para revisión/aprobación del modelo lógico PK/FK/UK. DATA-170 y Gate 0/F-33/Beta no se liberan hasta aprobación y gates correspondientes.
