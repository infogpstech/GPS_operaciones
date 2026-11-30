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
