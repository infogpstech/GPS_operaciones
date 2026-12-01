# Contexto personal de continuidad — GOS

Fecha de actualización: 2026-11-30
Repositorio: `infogpstech/GPS_operaciones`
Rama de trabajo: `v1_work`
Rama protegida: `main` (no modificar)

## Propósito
Conservar el estado técnico verificado de la sesión, los avances, las restricciones y el siguiente paso para reanudar el trabajo sin repetir auditorías ya documentadas ni asumir que los registros históricos prueban funcionamiento.

## Estado Git verificado
- HEAD de `v1_work`: `1f089e1bbcd23c0ae1dfc45e2afea045a130cb8f`.
- HEAD de `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Comparación: 386 commits adelante y 0 detrás.
- `v1_work` coincide con el HEAD recuperado; `main` permanece intacta.
- El commit inmediatamente anterior a la continuidad (`1f089e1`) únicamente añadió al checkpoint el registro del commit `b1de570`; no contiene cambios funcionales.

## Documentación y fuentes localizadas
- Norma vigente: `Instrucciones.md` (448 líneas).
- README real: `README.MD`; `README.md` no existe.
- Estado de tareas: `tareas_pendientes.txt`.
- Auditoría acumulada: `Auditoria.txt`.
- Continuidad: `checkpoint.md`.
- Plan: `plan_de_trabajo_gos.md`.
- Arquitectura: `arquitectura_estructura_GOS.md`, `arquitectura_servicios_GOS.md`.
- Matriz FSM: `matriz_estados_GOS_Gate0_2026-11-30.md`.
- Matriz de trazabilidad: `matriz_trazabilidad_revalidacion_GOS_2026-11-30.md`.
- Investigación FSM: `investigacion_referencias_FSM_2026-11-30.md`.
- Plantilla de investigación: `plantilla_investigacion_implementacion.md`.
- No se encontró `lista_pruebas_beta.txt` ni `pruebas_beta.txt`; el checkpoint previo también indica que no había archivo Beta independiente. Verificar el árbol completo para descartar otro nombre.
- La lectura secuencial completa de todos los documentos base y anexos sigue siendo parte de la auditoría de esta sesión; no declarar cerrada esa etapa hasta completar el protocolo de `Instrucciones.md`.

## Último estado heredado
- Gate 0 continúa abierto.
- F-33 es prerrequisito para cualquier cambio funcional de esquema.
- No iniciar implementación funcional ni migraciones hasta completar la revalidación histórica, cerrar dependencias y documentar esquema, relaciones, IDs, propietarios y pruebas.
- La última actividad del checkpoint anterior fue revalidar firmas, estados OI/OT, creación de OT, geocerca y consumidores asociados.
- El paso pendiente era revisar automatismos y consumidores restantes de estado, conciliar firmas OI/OT para cada tipo de trabajo y continuar la revalidación de Gate 0.

## Auditoría estática realizada en esta sesión
Archivos inspeccionados: `main.js` y `services/gos/gos-core.js`.

1. Geolocalización:
   - `init()` invoca `setupGeolocation()` antes de comprobar/restaurar la sesión.
   - `setupGeolocation()` inicia `navigator.geolocation.watchPosition()` sin conservar el watch ID ni detenerlo al cerrar sesión, cambiar de usuario o finalizar la orden.
   - `checkArrivalStatus()` envía ubicación al backend siempre que existe usuario, incluso sin orden activa; la detección de llegada usa `AppState.activeOrder` local.
   - La salida de un radio durante pruebas puede cambiar automáticamente el estado a `Instalación completada`; no constituye evidencia suficiente de cierre técnico.
   - Hallazgo relacionado con F-40; no se modificó código.

2. Estados y OI/OT:
   - `markStatus()` llama directamente a `updateOrderStatus` y muestra notificación al recibir `success`.
   - La lista general conserva un botón `Finalizar` para estados `En Camino`, `Llegó` y `Vehículo recibido`, aunque existe un formulario de entrega separado.
   - `handleUpdateOrderStatus()` escribe el estado recibido sin validar transición, actor autenticado, rol, sector, tipo de trabajo ni precondiciones.
   - El handler añade eventos a `Historial_Estados` sin ID de evento ni clave idempotente; el fallo de escritura del historial se captura y no invalida el cambio de estado.
   - El mismo handler ejecuta reprogramación y registro de rendimiento al recibir `Finalizada` o `Instalación completada`, incluso si se repite la misma transición.
   - `handleSaveVehicleReception()` crea la recepción, llama a `handleUpdateOrderStatus()` sin comprobar el resultado y puede devolver éxito aunque falle la sincronización secundaria de OT.
   - `handleCreateOT()` incrementa el contador antes de revisar si ya existe una OT para la OI; después actualiza la OI a `Vehículo recibido` sin comprobar el resultado.
   - `handleSaveOTDetails()` acepta cualquier clave de encabezado en `updates`; no hay lista permitida de campos ni autorización en ese handler.
   - El formulario de entrega envía firma y fecha a `updateOrderStatus`, que persiste la firma en OI; el campo de entrega canónico propuesto está en OT.
   - `doPost` sí usa `LockService.getScriptLock()` para las acciones salvo `getTechnicalConsultation`; este lock existe en el deployment monolítico actual y no resuelve idempotencia ni coordinación entre futuros deployments.

3. Consumidores y efectos:
   - `handleGetOrders()` ejecuta expiración de borradores y cálculo de retrasos como efectos laterales de lectura; devuelve todas las órdenes sin filtrar actor/sector en el handler.
   - `handleLunchAndRescheduling()` puede reasignar técnicos o cambiar horarios y escribe eventos de historial con estado anterior/nuevo iguales, además de notificaciones.
   - `handleLogPerformance()` agrega filas a `Log_Rendimiento` sin deduplicación visible por OI/OT/hito.
   - El reporte de horas extras toma rol y sector desde `requestorUsername` recibido por payload y lee eventos por índices fijos; la trazabilidad/orden y timezone requieren corrección.
   - El frontend mantiene filtros sectoriales y selección de orden activa; no sustituyen autorización ni aislamiento en backend.

4. Usuarios:
   - GOS_CORE mantiene acceso a la hoja `Users` del Spreadsheet GPSpedia para listado, rol, CRUD y cambio/verificación de contraseñas.
   - El backend recibe `requestorUsername` desde el cliente para resolver rol/sector.
   - `hashPassword()` usa SHA-256 sin salt y `verifyPassword()` acepta comparación en texto plano.
   - Estos hallazgos ya están registrados como H-61/H-66 y GOS-RV-040/GOS-RV-045; no duplicarlos. La migración continúa bloqueada por F-33 y pruebas de autenticación.

## Restricciones que deben conservarse
- Trabajar únicamente en `v1_work`; nunca modificar `main`.
- No iniciar implementación funcional mientras Gate 0/F-33 siga abierto.
- No afirmar pruebas runtime de Apps Script, Google Sheets, Drive o móvil que no se hayan ejecutado.
- GPSpedia/CATALOG permanece read-only; no modificar su código, hojas ni datos.
- No registrar enlaces ni IDs de Google Drive/Sheets en documentación.
- Ocho servicios GOS independientes y router central; no introducir validaciones servicio-a-servicio repetitivas.
- No introducir seguimiento permanente ni métricas/alertas punitivas; la geolocalización debe ser contextual, transparente y ligada a una orden activa.
- Mantener registro de auditoría, tareas, ChangesLogs y checkpoint; no borrar hallazgos históricos.

## Próximo paso exacto
1. Completar el protocolo de lectura documental de la sesión, siguiendo el orden de `Instrucciones.md`, incluyendo checkpoint, plan, tareas, auditoría, instrucciones históricas, arquitectura, ChangesLogs y expedientes aplicables.
2. Completar el inventario de consumidores de estados OI/OT: dashboard, agenda, portal/QR, notificaciones, reportes, horas extra, métricas, geocerca, reprogramación y recepción.
3. Completar la matriz de roles/acciones y las llamadas de lectura/escritura de usuarios.
4. Registrar hallazgos nuevos en `Auditoria.txt` y convertirlos en tareas no duplicadas en `tareas_pendientes.txt`.
5. Continuar el cierre de Gate 0 y F-33. Solo después preparar pruebas mock y una implementación específica con investigación, respaldo y Code Review.

## Pruebas de esta sesión
- Comparación GitHub `main...v1_work`: 386 ahead / 0 behind.
- Comparación de `1f089e1` contra `v1_work`: identical.
- Inspección estática de funciones y flujos en `main.js` y `services/gos/gos-core.js`.
- No se ejecutaron pruebas unitarias, navegador, Apps Script, Spreadsheet, Drive ni despliegues.


## Ampliación posterior — consumidores y RBAC (2026-11-30)
- Se completó otra pasada estática sobre Agenda, Órdenes, Dashboard, panel técnico, notificaciones, retrasos, reasignación, horas extra y métricas.
- Se verificó que getOrders ejecuta checkAndExpireDrafts y checkAndUpdateJobDelays; el dashboard mezcla Instalación completada y Finalizada en el mismo indicador de completadas.
- Se verificó que agenda/órdenes filtran sectores en frontend y el handler getOrders devuelve el conjunto sin filtro de actor/sector.
- Se creó H-103 CRÍTICO y GOS-RV-081: doPost no autentica centralmente; los payloads pueden falsificar requestorUsername; un Jefe puede asignar roles sin allowlist; un usuario puede intentar cambiar su propio sector; changePassword permite omitir currentPassword; handlers mutadores son invocables directamente.
- Commits añadidos: 0574510 (mapa de consumidores), 2c1eb65 (checkpoint), a4796dc (H-103), ee51945 (checkpoint), 2253ead (GOS-RV-081), d15148d (checkpoint).
- Se leyó completamente Instrucciones.md (448 líneas). El resto del protocolo documental debe completarse de forma secuencial: README.MD, checkpoint, plan, tareas, Auditoria, Instrucciones.txt, arquitectura, ChangesLogs y expedientes específicos. No afirmar que la auditoría documental inicial está cerrada hasta completar esa lectura.
- Siguiente paso: continuar el protocolo documental desde README.MD y luego cerrar inventario de RBAC/acciones y consumidores; revisar específicamente GOS-RV-081/H-103, F-33 y las tareas históricas relacionadas. No iniciar código funcional.


## Continuidad adicional — revalidación documental F-33 (2026-12-01)
- Se reconsultaron plan, tareas, auditoría, instrucciones históricas, arquitectura, matrices FSM/trazabilidad, investigación FSM, preparación F-33, auditoría integral y esquema declarativo.
- Confirmados como bloqueos ya registrados: discrepancia del destino Spreadsheet; configuración runtime no verificada; esquema disperso/incompleto; FindOrCreate no reparador; bootstrap parcial; normalización insuficiente de headers; IDs no validados contra tabla; locks potencialmente anidados; BackupManager pendiente de cobertura/restauración.
- Se documentó precisión de estos bloqueos en Auditoria.txt; no se generó ticket duplicado.
- Commit b46692ca78adea80bdb2e0507b0611b5ce73aeae (auditoría) y 4df79aa830428c9c820c50e1ede0371e6c61b634 (checkpoint).
- Próximo: continuar Gate 0 con revalidación histórica y consumidores, pruebas disponibles y tareas vinculadas; F-33 sigue bloqueado.


## Continuidad Gate 0 — Agenda y capacidad (2026-12-01)
- Revalidación estática de fecha inicial de Agenda, parseo local de reserva, capacidad fallback y reprogramación/asignación.
- Confirma riesgos de zona horaria, capacidad ficticia e idempotencia ya vinculados a GOS-RV-007/008/030/032/036/065.
- No duplicar tickets; no cambios funcionales ni pruebas runtime.
- Próximo paso: continuar cotejo de consumidores históricos y evidencia, manteniendo Gate 0 abierto.


## Continuidad Gate 0 — reportes y horas extra (2026-12-01)
- Revisados handlers y consumidores de reportes/métricas/horas extra.
- Alcance sectorial backend no visible en reportes/métricas; H-103 reforzado por username payload en horas extra.
- Eventos sin orden/validación, atribución por asignación actual, ambigüedad de periodo y UTC/local; persistencia mensual y errores ocultos.
- Vincular tareas existentes; sin código ni runtime.
- Siguiente: Portal/QR, recepción, caché/sector y demás consumidores históricos.


## Continuidad Gate 0 — Portal/QR (2026-12-01)
- Revisión estática de Portal, QR, token, handler y proyección.
- Riesgos: fallback token tok_<ID>, envío de URL tokenizada a servicio QR externo, interpolación innerHTML sin escape contextual visible, proyección de observaciones/fotos/daños/firma y control de cache/referrer/expiración sin verificar.
- Asociar a H-80/H-92 y tareas RBAC/privacidad, no duplicar.
- Próximo: recepción, caché/sector y consumidores restantes.


## Continuidad Gate 0 — recepción y OI/OT (2026-12-01)
- Revalidación de recepción, creación OT, actualización y consulta OT.
- Riesgos: repetición de recepción; payload sin autorización/contexto; sincronización parcial que retorna success; contador OT adelantado; ID manual no validado; actualización sin allowlist y consulta OT sin proyección.
- Vinculado a FSM, GOS-RV-/H- existentes, idempotencia y RBAC. Sin código ni runtime.
- Próximo: revisar cache/session, sector, ubicaciones y restantes consumidores.


## Continuidad Gate 0 — cache/sector/session/GPS (2026-12-01)
- Dataset amplio de getOrders, filtrado UI y caché IndexedDB sin aislamiento por usuario/sector probado.
- Sesión restaurada de localStorage no validada; geolocation watchPosition se inicia antes de autenticación y lifecycle/contexto de orden requiere diseño F-40.
- Vinculado a GOS-RV-009/034/040/045/081 y H-103. Sin cambios funcionales/runtime.
- Próximo: completar inventario de consumidores, estados, notificaciones y observabilidad.


## Continuidad Gate 0 — FSM/notificaciones/automatismos (2026-12-01)
- Revalidación de updateOrderStatus, expire drafts, delays, reassign, notifications y logging.
- FSM sin precondiciones/idempotencia; actor payload; getOrders muta; expiración elimina Reservando; delay/notificaciones susceptibles a concurrencia; reassign hora textual; logger actor fijo.
- Vinculado a FSM, GOS-RV-022/023/065, idempotencia/observabilidad; sin código runtime.
- Próximo: consolidar matriz y revisar expedientes históricos y faltantes, pruebas de cobertura y Gate 0.


## Consolidación Gate 0 — cobertura (2026-12-01)
- Matriz trazabilidad ampliada para las áreas revalidadas de la sesión; hallazgos y tests vinculados, sin duplicar.
- Gate 0 continúa abierto: protocolo documental completo y auditoría de todo historial/Beta aún pendientes; F-33 bloqueado.
- Siguiente: completar lectura secuencial, cotejo histórico exhaustivo y pruebas de cobertura/contratos antes de implementación.


## Continuidad GOS — 2026-12-01
- En Gate 0 se elaboró una matriz de pruebas previa a F-33, que incluye esquema declarativo, normalización/colisiones, IDs, relaciones, idempotencia, consumidores heredados, estilo/filtros, bootstrap, seeds, inicializador de Drive, BackupManager, locks y recuperación.
- La matriz es una planificación verificable; no equivale a pruebas ejecutadas ni habilita escrituras reales. Gate 0 permanece abierto y la rama `main` debe mantenerse intacta.


## Continuidad Gate 0 (2026-12-01)
Revalidación dirigida del bootstrap: registro de hojas parcial y creación dispersa; semillas distribuidas; header map sin detección de colisiones; contador ID sin comprobación de unicidad destino; bootstrap depende del estado de Configuración; usuarios consumidos por índices físicos y servicio externo. Pendiente centralizar contrato, validar seeds, migrar consumidores y tests mock.


## Conciliación de operaciones CRUD y persistencia — 2026-12-01
La relectura de gos-core.js (con patrones de operaciones Sheets) confirma riesgos para contrato F-33: wrapper de persistencia (`appendRow`, `setValue`, `deleteRow`) no garantiza validación de esquema/actor/idempotencia; archivo de órdenes archiva y elimina filas de la hoja original (`Ordenes_Archivo` + deleteRow) sin evidencia estática de transacción o reconciliación; el flujo de creación de usuario usa IDs derivados de cantidad de filas y escribe en hoja Users externa a GPSPEDIA_SPREADSHEET_ID; la eliminación de usuario borra registro y desactiva relación usuario-sector, con dependencias por revisar; cliente y OT/reception escriben JSON o campos de forma dispersa; registro de log/auditoría crea hojas según uso. Estas operaciones requieren inventario de mutaciones, clave idempotente, política de archive/delete y recuperación, revisión de relaciones y migración de fuente Users. Hallazgos estáticos, no pruebas ni cambios funcionales.


## Referencia de catálogo CRUD F-33 (2026-12-01)
Creado `catalogo_persistencia_preliminar_F33_2026-12-01.md` como inventario parcial de persistencia, operaciones observadas, riesgos CRUD, discrepancias de inicializador y conciliación pendiente. No es esquema definitivo ni prueba; se requiere recorrer API/handlers y archivos restantes.


## Continuidad de sesión — 2026-12-01 (auditoría de sinks y contratos)
- Rama: `v1_work`; HEAD inicial verificado: `32a3d6874378c2698dd6825122f5659ff08ca280`; base `main`: `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Commit de auditoría contextual XSS: `7c486eae86d16f985cb83b8b2958764f1e44c117`; checkpoint registrado en `e678a4d5d181810f70a3b5f58f39cbeb05c90d89`.
- Recuento estático actualizado de `main.js`: 6,398 líneas y 106 sinks `.innerHTML`. La cifra anterior de 109 en tareas se documenta como discrepancia corregida, sin borrar el historial.
- Portal público: interpolación directa de datos de backend en `innerHTML` y atributos `src`; riesgo XSS confirmado como patrón. Main.js tiene superficies dinámicas en consultas, tablas, agenda, órdenes, autocomplete, administración, recepción, tickets, errores y notificaciones; no se clasifican todos los 106 como vulnerables.
- Dispatcher: 50 acciones; 62 llamadas routeAction en main.js; 40 pares servicio/acción (38 GOS_CORE, AUTH/login, CATALOG/getCatalogData). No hay acciones GOS_CORE invocadas por main sin handler. Doce acciones no tienen llamada literal en main.js y deben rastrearse en otros consumidores.
- Se creó `auditoria_clasificacion_sinks_XSS_GOS_2026-12-01.md`. Sin cambios funcionales, pruebas de navegador, mocks, endpoints, Apps Script ni despliegues.
- Próximo paso: registrar clasificación en Auditoria/tareas/ChangesLogs, registrar el prompt de continuidad, completar rastreo de consumidores API en archivos restantes y continuar revalidación Gate 0. F-33 sigue bloqueado.


## Continuidad adicional — rastreo de consumidores del dispatcher (2026-12-01)
- Se amplió la inspección a `Utilidades/api-config.js`, `index.html`, ambos portales, los motores de negocio, `Utilidades/helpers.js` y ambos despachadores.
- No se localizaron llamadas adicionales a las doce acciones del dispatcher fuera de `main.js` y el portal. Los motores de agenda/planificación/búsqueda/autenticación/sincronización/reportes continúan como stubs de dos líneas; `consultas.js`, despachadores y helpers tampoco invocan esas acciones.
- Las doce acciones quedan clasificadas como sin consumidor frontend localizado, no huérfanas confirmadas: faltan triggers, clientes externos y llamadas backend internas.
- Expediente actualizado: `auditoria_clasificacion_sinks_XSS_GOS_2026-12-01.md`; checkpoint de actividad registra la lectura documental pendiente y la siguiente tarea.
- Estado Git antes de actualización: `0b3bea9b9f170b36e263feda8578d6161c4f2ef0`; `v1_work` 546 ahead / 0 behind de `main`.
- Próximo paso: revisar triggers y clientes externos, terminar lectura documental histórica en el orden normativo y continuar el mapa API/RBAC. Gate 0/F-33 permanece bloqueado.


## Continuidad — infraestructura de despliegue y RBAC (2026-12-01)
- HEAD de entrada: `46809a17db91379f20bfe9f269bb055618cd1b2f`; comparación `v1_work` 548 ahead / 0 behind; main base `be1d051e85f2eb296171e88a5b08a6b9144b5dec`.
- Se leyó Instrucciones.md completo, README.MD completo, Instrucciones.txt por bloques hasta el final, checkpoint por bloques, tareas/plan/auditoría por secciones y la matriz Beta/RBAC/F-33.
- Se revisó el árbol completo: 115 entradas. No hay manifiesto Apps Script GOS, .clasp, workflows, package.json ni tests. El único appsscript.json está en Legacy/imagen.
- Escaneo de 18 fuentes JS/HTML: no se encontraron triggers declarados en código GOS; gos-core.js tiene doGet/doPost. No se puede inferir la ausencia de triggers manuales en el proyecto Apps Script live.
- Se mapearon 12 acciones sin consumidor frontend localizado; no se consideran huérfanas confirmadas y siguen expuestas en doPost. Varias son mutadoras/destructivas.
- Se creó auditoria_infraestructura_apps_script_triggers_GOS_2026-12-01.md y se amplió matriz RBAC con decisiones derivadas de requisitos históricos y deny-by-default.
- Node 22/npm 10 están disponibles; no existe checkout local/harness en el entorno, por lo que no se ejecutó suite. Los nueve casos Beta permanecen PENDIENTES.
- No se modificó código funcional ni se llamaron endpoints, Apps Script, Sheets/Drive o triggers.
- Siguiente paso: cerrar conciliación histórica de tareas/solicitudes; terminar matriz handler->tablas/columnas/efectos/relaciones; diseñar harness aislado (GOS-RV-021) y completar los casos Beta antes de cualquier deployment.


## Continuidad F-33 — inventario estático consolidado (2026-12-01)
- Se actualizó `arquitectura_estructura_GOS.md` para reflejar el árbol real de 115 entradas y el inventario estático de 28 tablas.
- Se creó `inventario_esquema_tablas_columnas_GOS_F33_2026-12-01.md` con encabezados, conteo, IDs, relaciones candidatas y riesgos.
- Se corrigió la interpretación: 17 definiciones de initializeSystem + 24 nombres de llamadas literales, con 13 coincidencias, unión 28; cuatro tablas pasan por el bucle dinámico y once no están en initializeSystem.
- Pendiente: completar mapa handler/columna/efecto, índices posicionales y seeds; no se ha definido SchemaRegistry ni ejecutado tests.
- Gate 0/F-33 permanece bloqueado.


## Continuidad F-33 — pruebas de esquema y relaciones (2026-12-01)
- Actualizada `arquitectura_estructura_GOS.md` para que no describa como "pendiente de auditoría" el inventario estático ya realizado; sigue sin verificarse el Spreadsheet real.
- Ampliada `matriz_pruebas_F33_Gate0_2026-12-01.md` con 12 pruebas nuevas sobre 28 tablas, IDs, eventos, usuarios, archivo, FK, BackupManager, seeds, acciones API y triggers.
- Los casos permanecen propuestos/no ejecutados; el harness no existe todavía.
- Próximo paso: mapear handler->tabla/columna/índice/efecto y resolver el contrato de usuarios/ownership. F-33 sigue bloqueado.


## Continuidad — matriz handler/persistencia (2026-12-01)
- Creada `matriz_handler_persistencia_columnas_GOS_F33_2026-12-01.md` con 50 acciones, tablas, columnas, índices físicos y efectos indirectos.
- Se confirmó que varias acciones GET mutan datos o recursos; CRUD de usuarios depende de GPSpedia; local Usuarios no tiene headers; getOTDetails expone columnas internas; queries generales carecen de filtro sectorial uniforme.
- Siguiente paso: cerrar ownership y proyección de columnas por dominio/rol; rastrear índices físicos y seeds; luego diseñar harness mock. No implementación funcional hasta Gate 0.


## Continuidad F-33 — índices físicos y semillas (2026-12-01)
- Nuevo expediente inventario_indices_seeds_compatibilidad_GOS_2026-12-01.md registra los accesos físicos y semillas.
- Se identificaron contratos posicionales para Users externo, Historial_Estados, Ordenes_Trabajo, Tecnicos, Configuracion, Firmas_Tecnicos, Reporte_Horas_Extras y Usuarios_Sectores; Usuarios local carece de encabezados.
- Las seeds de Usuarios_Sectores son demostrativas; Configuracion controla el disparo del bootstrap.
- Pruebas F33-COMP-01..05 y F33-SEED-03..04 agregadas, aún sin ejecutar.
- Próximo: ownership por dominio, esquema de usuario GOS y plan reversible; después harness. F-33 permanece bloqueado.


## Continuidad — propiedad de tablas GOS (2026-12-01)
- Creada matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md; propuesta de ownership único para 28 tablas y cuatro entidades nuevas.
- Actualizada arquitectura_servicios_GOS.md con reglas de comandos y escritura propietaria.
- Pendiente: contratos de servicios, esquema de Credenciales/Archivos/Reservas, migración de Users externo, manejo de fallos y pruebas de coordinación.
- No se modificó código funcional. Gate 0/F-33 permanece bloqueado.


## Continuidad — identidad y migración de usuarios (2026-12-01)
- Nuevo plan plan_migracion_usuarios_GOS_AUTH_ADMIN_2026-12-01.md.
- GOS-Admin será propietario de perfiles/roles/sectores; GOS-Auth de credenciales y contexto firmado.
- Users externo permanece solo como origen de migración read-only; no se escribe ni se elimina información GPSpedia.
- Frontend actual guarda user en localStorage sin contexto firmado; routeAction envía action/payload solamente.
- KDF y mecanismo de firma requieren PoC Apps Script. F33-AUTH-01..09 añadidas, no ejecutadas.
- Próximo: completar revisión de ownership/contratos, preparar mocks de Auth/Users y migración, no tocar cuentas reales hasta Gate 0.


## Continuidad — harness GOS (2026-12-01)
- Se preparó un harness Node 22 de caracterización estática: package.json, 12 tests, README y workflow de GitHub Actions en v1_work.
- No hay dependencias npm ni llamadas a Google; las pruebas Beta de despliegue permanecen separadas.
- El checkout local no pudo obtenerse por resolución DNS de github.com; se usa GitHub Actions como alternativa para ejecutar el harness tras el push.
- Próximo: revisar ejecución y logs, corregir harness sin debilitar pruebas; luego ampliar mocks de SpreadsheetApp/LockService/DriveApp.


## Continuidad — ejecución inicial del harness (2026-12-01)
- GitHub Actions run 46656125220: 11/11 pruebas estáticas aprobadas sobre commit 934d8b407879d401bd5f4469fece6cdad92a822b.
- Node local disponible, pero git clone local falló por DNS; se usó GitHub Actions como alternativa y se obtuvo resultado verificable.
- Harness ampliado a 12 pruebas; actions checkout/setup-node actualizadas a v5, pendiente confirmación del siguiente run.
- Ninguna prueba accede a Apps Script, Sheets o Drive.


## Continuidad — harness mock Apps Script (2026-12-01)
- Preparados mocks en memoria para SpreadsheetApp, DriveApp, LockService, PropertiesService, Utilities y ContentService.
- Añadidas nueve pruebas runtime de caracterización para bootstrap, encabezados, IDs, OT, contraseñas y backup.
- No usan cuentas reales, endpoints ni Google Sheets/Drive. Resultado pendiente del workflow.


## GOS-RV-025 — ciclo de lock y CI (2026-12-01)
- Añadida prueba sintética de doPost con acción no soportada, que verifica respuesta error y adquisición/liberación del ScriptLock en mock.
- CI run 46694084482: 24/24 PASS.
- Diff revisado y acotado a harness. No se ejecutó Apps Script ni se valida runtime real.
- Próximo: ampliar escenarios de excepción y avanzar reconciliación de Gate 0, no comenzar cambios productivos mientras F-33 y contratos de identidad sigan bloqueados.


## GOS-RV-026 — lockSlot fixture (2026-12-01)
- CI inicial falló porque el test asumía error; se observó success en fixture incompleta y se corrigió la prueba para caracterizar, sin ocultar el comportamiento.
- CI confirmatorio 46694430738: 25/25 PASS.
- Revisión del cambio: test-only, sin handler productivo. Se mantiene el hallazgo de validación pendiente bajo F-33.


## GOS-RV-025 — fallos controlados de LockService (2026-12-01)
- Se amplió el mock para inyectar errores de adquisición y liberación; se añadieron dos tests.
- CI run 46695593059: 27/27 PASS. Code Review manual aprobado para alcance test-only tras comparar con respaldo. No valida Apps Script real ni concurrencia.


## GOS-RV-025 — excepciones internas y parseo (2026-12-01)
- Añadidos dos tests de ciclo LockService para excepción de handler y error de parseo previo a adquisición. CI run 46696064235: 29/29 PASS; Code Review aprobado para alcance test-only. Sin cambios productivos ni validación Apps Script real.


## GOS-RV-051 — exención de LockService (2026-12-01)
- Test mock añadido para getTechnicalConsultation; confirma respuesta y cero llamadas a LockService. CI run 46696491034: 30/30 PASS; Code Review aprobado. Sin cambios productivos ni prueba de concurrencia real.


## GOS-RV-051 — guard estático LockService (2026-12-01)
- Test estático añadido para fijar la única excepción getTechnicalConsultation; CI/Code Review pendientes, sin cambios productivos.


## GOS-RV-051 — corrección regex (2026-12-01)
- Corregidas dos líneas del guard estático tras fallo CI 30/31; nueva ejecución pendiente. Sin cambios productivos.


## GOS-RV-051 — guard estático LockService corregido (2026-12-01)
- Regex corregidas tras CI inicial 30/31. CI confirmatorio 46697254994: 31/31 PASS; Code Review aprobado. Solo pruebas, sin cambios productivos.


## GOS-RV-051 — timeout waitLock (2026-12-01)
- Mock/test ampliados para verificar el argumento 10000 ms y la ruta exenta sin llamadas. CI/Code Review pendientes; no es concurrencia real.


## GOS-RV-051 — timeout waitLock verificado (2026-12-01)
- CI run 46697689148: 31/31 PASS; Code Review aprobado tras comparación con respaldo. Solo mock/tests, sin validación de concurrencia real.


## F33-REC-01/02 — bootstrap parcial (2026-12-01)
- Test mock añadido para fallo de creación de hoja y reintento. Caracteriza recuperación parcial observada, no atomicidad. CI/Code Review pendientes.


## F33-REC-01/02 — bootstrap parcial verificado (2026-12-01)
- CI run 46698157821: 32/32 PASS; Code Review aprobado. Test caracteriza fallo parcial y reintento en mock, no atomicidad ni runtime real.


## F33-REC-03/04 — encabezados y seeds parciales (2026-12-01)
- Tests mock añadidos para caracterizar esquema existente no validado y seeds incompletas tras fallo intermedio. Pendiente CI/Review, sin cambios productivos.


## F33-REC-03/04 — verificado (2026-12-01)
- CI run 46699370928: 34/34 PASS; Code Review aprobado. Test mock confirma encabezados no reparados y semillas incompletas tras reintento; no valida runtime real.


## F33-REC-05/06 — contadores getNextId (2026-12-01)
- Tests mock añadidos para headers Configuracion incompatibles y claves de contador duplicadas. CI/Review pendientes; no modifica producción.


## F33-REC-05/06 — contadores verificados (2026-12-01)
- CI run 46699810388: 36/36 PASS; Code Review aprobado. Caracterización mock de esquema inválido y claves Counter duplicadas, sin cambios productivos.


## F33-REC-07/08 — getHeaderMap (2026-12-01)
- Tests caracterizan resolución last-wins de encabezados duplicados y excepción ante celdas no textuales. CI/Review pendientes, sin cambios productivos.


## GOS-RV-052 — corrección fixture (2026-12-01)
- Test de header no textual ajustado: null se normalizaba en el mock; se usa número 7. CI 46700140973: 37/38; reejecución pendiente.


## GOS-RV-052 — headers confirmados (2026-12-01)
- CI run 46700338122: 38/38 PASS tras corregir fixture. Code Review aprobado; se caracteriza last-wins y trim sobre número, solo mock.


## F33-SEED-05 — Usuarios_Sectores (2026-12-01)
- Test caracteriza inserción de tres relaciones usuario-sector demostrativas en bootstrap. CI/Review pendientes; riesgo de relaciones huérfanas/ownership.


## F33-SEED-05 — verificado (2026-12-01)
- CI run 46700665281: 39/39 PASS; Code Review aprobado. Bootstrap mock inserta asociaciones demostrativas sin verificar identidad; no validar/usar en producción.


## F33-SEED-06 — idempotencia seeds completas (2026-12-01)
- Test mock añadido para verificar que segunda inicialización conserva siete catálogos completos sin duplicar filas. CI/Review pendientes.


## F33-SEED-06 — verificado (2026-12-01)
- CI run 46700988947: 40/40 PASS; Code Review aprobado. Repetir bootstrap no duplica catálogos completos, pero no repara catálogos parciales.


## F33-SEED-07 — Configuracion parcial (2026-12-01)
- Test mock añadido para detectar que handleGetSystemConfig no repara otras hojas faltantes cuando Configuracion ya tiene datos. CI/Review pendientes.


## F33-SEED-08 — fallo/reintento de getSystemConfig (2026-12-01)
- Prueba mock añadida para el estado parcial persistente después de un fallo de initializeSystem. CI/Review pendientes; sin cambios productivos.


## F33-SEED-08 — verificado (2026-12-01)
- CI run 46701677962: 42/42 PASS; Code Review aprobado tras revisar diff y respaldo. Solo test/documentación, sin cambios productivos.


## F33-CONFIG-09/10 — valores duplicados y estado (2026-12-01)
- Tests mock añadidos para comportamiento de claves duplicadas con valor vacío y filtro de filas inactivas. CI/Review pendientes.


## F33-CONFIG-09/10 — verificado (2026-12-01)
- CI run 46702273135: 44/44 PASS; Code Review aprobado. Solo mock/tests; valores falsy duplicados y filtro de estado caracterizados.


## F33-CONFIG-11 — agrupación positiva (2026-12-01)
- Test mock añadido para arreglo de valores repetidos y orden de filas. CI/Review pendientes.


## GOS-RV-053 — aserción cross-realm (2026-12-01)
- Test de agrupación usa Array.from para normalizar el arreglo del VM; CI inicial falló por realm distinto, no por datos. Repetición pendiente.


## F33-CONFIG-11 / GOS-RV-053 — verificado (2026-12-01)
- CI run 46702806440: 45/45 PASS. Comparación cross-realm corregida; Code Review aprobado. Solo test/documentación.


## F33-CONFIG-12 — categoría especial __proto__ (2026-12-01)
- Test mock añadido para detectar mutación de prototipo por nombre de categoría especial. CI/Review pendientes.


## F33-CONFIG-12 — prototype pollution caracterizado (2026-12-01)
- CI run 46703300184: 46/46 PASS; Code Review aprobado. Categoría __proto__ agrega propiedad heredada a respuesta. No se ha auditado acceso de escritura ni se modificó producción.


## F33-OTCONFIG-13/14 — duplicados OT (2026-12-01)
- Tests mock añadidos para filtro de estado ausente y actualización solo de la primera fila duplicada. CI/Review pendientes.


## F33-OTCONFIG-13/14 — verificado (2026-12-01)
- CI run 46703683660: 48/48 PASS; Code Review aprobado. Getter OT ignora Estado y updateOTConfig cambia solo la primera fila duplicada; sin cambios productivos.


## GOS-AUTH-15 — updateOTConfig sin identidad (2026-12-01)
- Test mock añadido para ruta de escritura sin usuario/token. Pendiente CI/Review; exposición externa no confirmada.


## GOS-AUTH-15 — verificado (2026-12-01)
- CI run 46704118744: 49/49 PASS; Code Review aprobado. doPost permite updateOTConfig sin identidad/token en el código probado; acceso externo no confirmado.


## GOS-AUTH-16 — suplantación requestorUsername (2026-12-01)
- Test mock añadido: deleteUser acepta identidad autodeclarada admin sin sesión/token. CI/Review pendientes; exposición externa condicionada al deployment.


## GOS-AUTH-16 — verificado (2026-12-01)
- CI run 46704569537: 50/50 PASS; Code Review aprobado. Se confirma autorización por requestorUsername autodeclarado sin token/sesión; deployment externo pendiente.


## GOS-AUTH-17 — updateUserSector sin identidad (2026-12-01)
- Test mock añadido: cambio de sector mediante doPost sin identidad/token. CI/Review pendientes; deployment no verificado.


## GOS-AUTH-17 — verificado (2026-12-01)
- CI run 46704956241: 51/51 PASS; Code Review aprobado. updateUserSector escribe sin requestor/token; deployment externo no auditado.


## GOS-DATA-18 — recepción huérfana (2026-12-01)
- Test mock añadido para saveVehicleReception sin validación de existencia de orden/técnico. CI/Review pendientes.


## GOS-DATA-18 — verificado (2026-12-01)
- CI run 46705304088: 52/52 PASS; Code Review aprobado. Recepción huérfana con orden inexistente/técnico no registrado caracterizada en mock.


## GOS-DATA-19 — idempotencia de recepción (2026-12-01)
- Test mock añadido: dos solicitudes idénticas crean dos registros distintos. CI/Review pendientes.


## GOS-DATA-19 — verificado (2026-12-01)
- CI run 46705626032: 53/53 PASS; Code Review aprobado. Repetición de saveVehicleReception crea duplicados; test-only.


## F33-SEED-07 — verificado (2026-12-01)
- CI run 46701337606: 41/41 PASS; Code Review aprobado tras revisar diff contra el padre. Test-only; Configuracion parcial deja otras hojas ausentes pese a success.

## Lectura documental de continuidad (2026-12-01)
- Revisados Instrucciones.md, README.MD, checkpoint.md, plan_de_trabajo_gos.md, tareas_pendientes.txt, Auditoria.txt, Instrucciones.txt, arquitectura_estructura_GOS.md, ChangesLogs.txt desde el tramo de continuidad vigente, pruebas_beta.md, plantilla_investigacion_implementacion.md y expedientes F-33/RBAC/operaciones relacionados.
- La lectura de los documentos base se realizó por rangos; no se consultó Spreadsheet/Drive real ni deployments Apps Script. Gate 0/F-33 sigue bloqueado.


## Sesión 2026-12-01 — continuidad GOS / GOS-RV-022
- HEAD verificado: c3608781067b65f4eaef0251fb032494642fcc5e en v1_work; main permanece en be1d051e85f2eb296171e88a5b08a6b9144b5dec (651 ahead / 0 behind).
- Revisados los documentos normativos/base, plan, auditoría, tareas, checkpoint, matriz Beta y expedientes F-33/seguridad relevantes.
- Cerrada GOS-RV-022: mock openById restringe los destinos a fixtures sintéticos; IDs desconocidos son rechazados. Cambio revisado contra los blobs previos y commit 9b31bfe836a9998133b994445019302d819d43fa.
- CI 46705626032: 53/53 PASS. Validación solo Node/mocks; no equivale a prueba de Apps Script real.
- GOS-RV-023 queda bloqueada para aceptación ejecutable hasta definir sesión/actor, PoC firma/KDF, RBAC y guard de producción.
- Siguiente: seguir con caracterización aislada de Gate 0/F-33 sin modificar producción ni desplegar.


## GOS-RV-024 — seguimiento 2026-12-01
- Caracterización del riesgo H-106 revisada contra respaldo; test runtime y documentación únicamente.
- CI 46705626032: 53/53 PASS; Code Review aprobado para test-only.
- unlockSlot sigue sin validar propietario/actor/sector. La prueba documenta el defecto, no lo corrige. Corrección bloqueada por GOS-RV-023/contrato de identidad.


## GOS-DATA-20 — auditoría inicial (2026-12-01)
- Detectado H-117 en handleCreateOT: el contador OT se incrementa antes de buscar OT existente por OI_ID. Reintentos devuelven OT existente, pero consumen números.
- Registrado alcance test-only; sin cambios productivos. Respaldo runtime test: 42dd7d18ccbd2ec3847a40bb1d3d2e784a32e305.
- Próximo paso: caracterizar el comportamiento con mock aislado, CI y Code Review.

## GOS-DATA-20 — test añadido (2026-12-01)
- Test sintético caracteriza que handleCreateOT incrementa el contador aunque recupere una OT ya existente.
- Dos llamadas devuelven OT-1001 y dejan el contador en 1002 sin crear otra fila.
- Solo se modificó el archivo de pruebas; respaldo 42dd7d18ccbd2ec3847a40bb1d3d2e784a32e305. CI/Review pendientes.


## GOS-DATA-20 — validado (2026-12-01)
- CI 46709772528: 54/54 PASS. Code Review y comparación contra respaldo aprobados; solo test de caracterización.
- H-117 confirmado: reintentos de handleCreateOT consumen contador aunque recuperen OT existente. Correctivo F-33/FSM pendiente.

## GOS-DATA-21 — auditoría (2026-12-01)
- H-118: handleCreateOT no valida colisión de manualOtId entre OI distintas. Se registró prueba mock para caracterizar duplicación de ID.
- Siguiente: implementar test-only, CI y revisión.


## GOS-DATA-21 — test añadido (2026-12-01)
- Test mock caracteriza la colisión de manualOtId entre OI diferentes: handleCreateOT agrega una segunda fila con el mismo ID OT.
- CI/Review pendientes; no se modificó backend.


## GOS-DATA-21 — validado (2026-12-01)
- CI 46710274508: 55/55 PASS. Code Review y comparación aprobados; solo test de caracterización.
- H-118 confirmado: manualOtId no se valida contra IDs ya usados en otras OI. Corrección F-33/FSM pendiente.

## GOS-DATA-22 — auditoría (2026-12-01)
- H-119: handleCreateOT compara OI_ID por índice físico 1; con columnas reordenadas no detecta la OT existente y puede insertar otra fila mal alineada.
- Siguiente: test-only en mock, CI y revisión.


## GOS-DATA-22 — test añadido (2026-12-01)
- Test mock caracteriza que el índice físico 1 se usa como OI_ID aunque las columnas se reordenen; se crea OT duplicada y se desalinean datos.
- CI/Review pendientes; backend intacto.


## GOS-DATA-22 — validado (2026-12-01)
- CI 46710691538: 56/56 PASS. Code Review y comparación contra respaldo aprobados; test-only.
- H-119 confirmado: el handler usa índice físico para OI_ID; el reordenamiento permite una segunda OT y desplaza valores. Corrección bloqueada por F-33.

## Próximo bloqueo
- GOS-RV-023: falta contrato de sesión/actor, PoC de firma/KDF compatible, matriz RBAC y guard real importable/testable. No simular aceptación ni modificar producción hasta resolverlo.


## 2026-12-01 — Preferencia normativa del usuario sobre seguridad GOS
- Seguridad proporcional a datos operativos, sin arquitectura criptográfica avanzada.
- Roles, privilegios y responsabilidades organizados en frontend.
- Servidores limitados a comunicación con Sheets; evitar autenticación, sesión, autorización por servidor y verificaciones repetidas.
- Hash sencillo para contraseñas; no agregar mecanismos costosos o llamadas que aumenten latencia sin necesidad aprobada.
- Priorizar respuestas rápidas, pocas llamadas y mantenimiento sencillo. Mantener controles técnicos mínimos de integridad de datos.
- Esta preferencia se incorporó a Instrucciones.md; no debe copiarse como regla/comentario en el frontend.


## GOS-UI-SEC-01 — medida disuasoria de navegador (2026-12-01)
- El usuario solicita reservar para la última etapa una función para dificultar la apertura de la consola del navegador y la opción «Inspeccionar elemento».
- No bloquear todo el menú contextual; copiar/pegar, selección y demás opciones deben seguir funcionando.
- Preferencia: solución simple, frontend y sin verificaciones pesadas ni llamadas adicionales.
- Explicar siempre la limitación: el sitio no puede impedir de forma fiable DevTools ni la inspección de recursos entregados al navegador. Tratarla como disuasión casual, no como protección absoluta.
- No implementar todavía; primero completar y estabilizar las etapas principales de GOS/Gate 0/F-33.


## F-33-API-01 — acciones sin consumidor frontend (2026-12-01)
- Se confirmó que 12 acciones del dispatcher no tienen referencias literales en 22 archivos JS/HTML revisados; no implica que no existan clientes externos o deployments no versionados.
- Siete acciones escriben datos/Drive; getAgendaConfig puede ejecutar bootstrap; tres lecturas pueden crear hojas faltantes por FindOrCreate; getTechnicalConsultation calcula desde payload y no consulta CATALOG.
- Priorizar integridad de archiveOldOrders, BackupManager, updateStatistics y separación query/command. No retirar acciones hasta verificar consumidores externos.
- La política vigente descarta autenticación/sesión/RBAC de servidor como prerrequisito; no reintroducir esos criterios al diseñar pruebas. Centrarse en esquema, propiedad de escritura, payload técnico, idempotencia, recuperación y latencia.


## GOS-DATA-23 — archivado de órdenes (2026-12-01)
- H-120: archiveOldOrders no es atómico; fallo al copiar deja archivo parcial y retry duplica copias; fallo al borrar deja origen/archivo desalineados y retry vuelve a duplicar.
- Añadidas dos pruebas runtime mock test-only; no se ha corregido el handler ni se han modificado datos reales.
- Siguiente: CI y Code Review; luego auditar BackupManager con el mismo criterio de integridad/recuperación.


## GOS-DATA-23 — validación completada (2026-12-01)
- CI 46723600952: 58/58 PASS. Los tests 44 y 45 confirman duplicados tras fallo de append y fallo de delete en archiveOldOrders.
- Code Review y comparación contra respaldo a75bc6d5ce9f37f63ef3e3c5b0729f863c48470e aprobados; solo dos tests nuevos, sin cambios productivos.
- GOS-DATA-23 queda caracterizada, no corregida. Continuar con GOS-DATA-24 BackupManager.


## GOS-DATA-24 — BackupManager (2026-12-01)
- H-121: el respaldo solo enumera 10 recursos y puede responder success tras omitir una tabla cuyo getDataRange falla; los recursos ausentes pueden ser creados vacíos por FindOrCreate.
- Añadidas dos pruebas mock test-only: archivo parcial con success y lista fija de diez recursos.
- No modificar producción hasta definir manifiesto de cobertura F-33, manejo de errores y restauración.


## GOS-DATA-24 — validación completada (2026-12-01)
- CI 46724322058: 60/60 PASS. Test 46 confirma respuesta success con tabla Clientes omitida por error de lectura; test 47 fija los diez nombres de la lista.
- Code Review y comparación contra respaldo 16d501eae5575c0561170b0511ad6cfbd223db0c aprobados; no se modificó producción ni mocks.
- H-121 confirmado solo en harness; cobertura y restauración real siguen pendientes de F-33. Continuar con GOS-DATA-25 updateStatistics/idempotencia.


## GOS-DATA-25 — updateStatistics (2026-12-01)
- H-122: reintentar updateStatistics incrementa Cantidad otra vez; la clave actual omite Zona y Servicio, por lo que agrega dimensiones distintas en la misma fila y conserva los valores iniciales.
- Se añadieron dos pruebas runtime mock test-only; no modificar producción hasta definir clave de agregación e idempotencia dentro de F-33.
- La acción no tiene consumidor frontend literal ni llamada interna adicional localizada; consumidores externos siguen sin verificar.


## GOS-DATA-25 — validación completada (2026-12-01)
- CI 46724900446: 62/62 PASS. Tests 48/49 confirman duplicación por retry y fusión de zona/servicio.
- Code Review y comparación contra respaldo 0dd9d118f4a3552f9b0db0001d9995c0b5f59651 aprobados; sin cambios productivos.
- H-122 queda caracterizada, no corregida. Continuar con GOS-DATA-26 getAgendaConfig/bootstrap indirecto.


## GOS-UX-GPS-02 — permiso de geolocalización (2026-12-01)
- Se solicita evitar prompts de ubicación cada vez que se cambia de pestaña/vista.
- El permiso lo gestiona el navegador y no puede persistirse desde la app; reutilizar localmente la última coordenada válida con TTL/precisión y consultar Permissions API si está soportada.
- Evitar llamadas repetidas getCurrentPosition y watchers duplicados; coordinar con GOS-G0-CONT-03/F-40, invalidar caché al logout/cambio de usuario/revocación.
- La tarea está registrada; falta inspección/reproducción y pruebas, sin cambios funcionales.


## GOS-DATA-26 — getAgendaConfig/bootstrap (2026-12-01)
- H-123: una consulta getAgendaConfig puede crear Configuracion, agregar ocho parámetros e inicializar 17 hojas/seeds si la hoja está ausente o vacía.
- Si Configuracion ya contiene datos, se omite la inicialización aunque falten hojas de sistema; se usan fallbacks para turnos/cantidad de técnicos.
- Añadidas dos pruebas runtime mock test-only para ambos escenarios, sin cambiar producción.
