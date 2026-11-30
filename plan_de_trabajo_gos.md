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

## Fase 3 — Seguridad de sesión y credenciales
3.1 Definir tokens temporales con generación segura, expiración, revocación y almacenamiento en PropertiesService.
3.2 Validar token y permisos en servidor para cada acción protegida; eliminar confianza en requestorUsername recibido del cliente.
3.3 Migrar contraseñas con salt/HMAC y eliminar texto plano con transición controlada.
3.4 Actualizar login, renovación y cierre de sesión en frontend.
Dependencias: modelo de usuarios, contrato de sesión y pruebas de permisos/ataques.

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
5.5 Implementar autenticacion.js con contrato seguro de Fase 3.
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
4. Tokens y credenciales.
5. Drive/CATALOG, motores, OI/OT, responsive y Outbox.


## Repriorización por requisito del usuario — 2026-11-29

### Seguridad básica (sin autenticación redundante)
1. Mapear el login existente y su origen de usuarios.
2. Planificar migración reversible de cuentas desde Users externo a almacenamiento propio GOS, sin bloquear usuarios.
3. Aplicar hash unidireccional con salt por usuario y bloqueo temporal tras varios intentos fallidos.
4. Mantener rol/privilegios cargados al iniciar sesión; retirar solo revalidaciones repetitivas en servicios cuando se identifiquen. Conservar validación de datos e integridad.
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

Se separa la lógica en dominios funcionales. No se crearán múltiples despliegues de escritura que operen directamente sobre el mismo Spreadsheet sin coordinación: LockService de un proyecto Apps Script no coordina proyectos distintos. La primera etapa será modularización interna con router único y capa compartida de persistencia/locking. La separación de URLs/deployments se evaluará después.

## Dominios objetivo
1. GOS-Auth: login básico, hash+salt, bloqueo temporal, carga inicial de rol.
2. GOS-Admin: usuarios, roles, permisos, sectores y configuración.
3. GOS-Orders: OI, OT, clientes, vehículos, VIN, estados e historial.
4. GOS-Scheduler: agenda, turnos, cupos, reservas, borradores y capacidad.
5. GOS-Dispatch: asignación/reasignación, disponibilidad, habilidades, carga, viajes y retrasos.
6. GOS-Reception: recepción, checklist, daños, firmas y comprobantes.
7. GOS-Files: fotografías, PDF y evidencias en Drive propio.
8. GOS-Reports: rendimiento, horas extra, SLA y exportaciones.
9. GOS-GPSpedia-ReadOnly: adaptador para las nueve consultas técnicas por entregar.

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
- Hash+salt y bloqueo temporal.
- No tokens complejos ni revalidaciones repetidas.
Resultado: GOS administra sus cuentas sin bloquear usuarios existentes.

### Fase 2 — Backend por dominios
- Extraer router, configuración, DAO, validación, locking y logs.
- Separar Orders, Scheduler, Dispatch, Admin y Reception.
- Definir política de escrituras y bloqueo compartido.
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
Dashboard en vivo aprobado. Spreadsheet ID: [identificador omitido]. Folder ID indicado [identificador omitido], sin guardar documentos/archivos desde servicios. FindOrCreate de hojas y columnas, encabezados normalizados, filtros, negrita +2px, tablas. Relaciones referenciales. ID compacto con prefijo y contador seguro. Rol Desarrollador. UI compacta uniforme, iconos expandibles, sombras grises, botones '+' normalizados. CSS central ui y una definición por selector; JS funciones únicas, módulos por función. Estructura tipo Android Studio, HTML por dominio, servicios Apps Script dedicados. CATALOG solo Cortes read-only. Deshabilitar escritura de archivos Drive y revisar backups.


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
6. Resolver política de almacenamiento de evidencias, manteniendo la prohibición de Drive.
7. Actualizar documentación, checkpoint, auditoría y changelog tras cada cambio estructural y cotejar con el estado real.


## Fase de inicialización automática del esquema (F-33)
1. Definir esquema declarativo de pestañas, columnas, relaciones, IDs, validaciones, filtros y ordenamientos.
2. Implementar FindOrCreate idempotente desde Sheets vacías y reparar estructuras incompletas.
3. Crear CONFIGURACIÓN vía FindOrCreate y migrar parámetros operativos desde constantes por fases.
4. Proteger datos e integridad; implementar migraciones incrementales no destructivas.
5. Gestionar concurrencia, fallos parciales, logs y versionado; bloquear uso si faltan elementos críticos.
6. Probar inicialización vacía, repetición, reparación, datos preservados, configuración, relaciones, filtros y errores.
7. Actualizar inventario de arquitectura con esquema objetivo y estado comprobado.
