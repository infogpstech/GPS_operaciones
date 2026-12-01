
# GOS-DATA-32 — Inventario de efectos secundarios en acciones de consulta

Fecha de auditoría: 2026-12-01  
Rama auditada: `v1_work`  
Línea base: `ec2ffe8b0648c786edc3428e2cd85ebacca49c46`  
Alcance: caracterización local con mocks; no se modifican handlers de producción ni se ejecuta Apps Script desplegado.

## Solicitud y objetivo

Se continúa la tarea GOS-DATA-32 registrada en `tareas_pendientes.txt`: identificar acciones con nombre/uso de consulta que inicializan datos, modifican órdenes, escriben reportes o crean carpetas. Se rastrean consumidores frontend, recursos afectados, repetición, errores parciales y bloqueo del endpoint. No se cambia el API ni se separan todavía los handlers.

## Matriz de trazabilidad

| Acción / handler | Consumidor frontend localizado | Lecturas | Escrituras / efectos | Repetición e idempotencia observada | Errores parciales / notas |
|---|---|---|---|---|---|
| `getOrders` / `handleGetOrders` | 13 llamadas en `main.js`: `renderAgendaModule` (2), `renderOrdersModule`, `renderOrderForm` (4), `renderDashboardModule`, `renderAdminModule` (2), `renderAdminMetricsModule`, `setupGlobalSearch`, `updateNotifications`. | `Ordenes`, `Historial_Estados`; lee los datos para serializar órdenes. | Antes de leer el resultado ejecuta `checkAndExpireDrafts` y `checkAndUpdateJobDelays`. Puede cambiar estados, eliminar reservas vencidas, anexar historial y crear notificaciones. | La expiración deja el estado fuera de `Borrador`/ `Reservando`, y el control de retraso evita repetir la transición cuando ya está retrasada. La consulta repetida no es estrictamente de solo lectura. | Ambos mantenimientos se envuelven en `try/catch` independientes; el handler continúa y puede devolver éxito aunque un mantenimiento falle parcialmente. La respuesta no informa qué mantenimiento falló. |
| `getAgendaConfig` / `handleGetAgendaConfig` | No se encontró llamada directa en `main.js`; acción conservada en el router como compatibilidad v1.0.x. | Delegación a `handleGetSystemConfig`, hoja `Configuracion`. | Si `Configuracion` está vacía, agrega valores iniciales y llama `initializeSystem`, que crea catálogos y siembra valores predeterminados en varias hojas. | Si la configuración ya contiene parámetros, no repite el bootstrap. Las pruebas existentes 48–49 caracterizan el bootstrap y la omisión cuando hay datos. | La inicialización puede dejar un bootstrap parcial si falla a mitad del proceso; las pruebas previas registran esa limitación. La llamada de compatibilidad no es una consulta pura. |
| `getOvertimeReport` / `handleGetOvertimeReport` | Una llamada localizada en `main.js`, dentro del reporte mensual de horas extras (alrededor de línea 5420). | `Ordenes`, `Historial_Estados`, sector/rol del solicitante y `Reporte_Horas_Extras`. | Si no encuentra el mes en la primera columna, anexa una fila por técnico en `Reporte_Horas_Extras`. | La detección del mes evita una segunda inserción en esquema canónico; encabezados reordenados ya están caracterizados por H-127 y pueden provocar duplicación/campos desplazados. | La escritura está en `try/catch` que solo registra el error; la respuesta puede devolver `success` aunque el reporte no se haya persistido. |
| `getOrCreateOrderFolder` / `handleGetOrCreateOrderFolder` | Una llamada localizada en `main.js`, desde `openDrive(orderId, cliente)` (alrededor de línea 3006). | `Configuracion` y jerarquía Drive Año/Mes/Orden. | Crea carpetas faltantes y cuatro subcarpetas; registra resultado en `Auditoria` o fallo en `Logs`. | La búsqueda por nombre reutiliza la estructura existente; la operación de Drive es estructuralmente idempotente para el mismo nombre, pero cada llamada añade un registro de auditoría. | Si falla Drive, se intenta escribir en `Logs`; la operación devuelve error. Si la lectura de configuración inicializa el sistema, también puede crear catálogos. El nombre de carpeta se construye con valores del payload. |

## Observaciones transversales

1. `doPost` obtiene `LockService.getScriptLock()` y espera hasta 10 segundos para todas las acciones salvo `getTechnicalConsultation`. Por tanto, estas cuatro acciones quedan serializadas incluso cuando parte de su trabajo es lectura; el bloqueo no distingue query de command.
2. El router no separa contratos de lectura y mantenimiento. El prefijo `get` no describe fielmente los efectos de las cuatro acciones.
3. `getAgendaConfig` no tiene consumidor directo localizado en `main.js`; se conserva como endpoint de compatibilidad. No debe eliminarse sin comprobar consumidores externos.
4. Las pruebas mock no demuestran comportamiento en Workspace/Drive real ni ejecución de triggers. No se consultaron datos operativos.
5. La auditoría de consumidores se limita a los cuatro handlers priorizados en GOS-DATA-32; no declara que el resto de acciones del router sean consultas puras.

## Pruebas añadidas para GOS-DATA-32

- `getOrders`: un borrador vencido cambia a `Expirada`, genera un evento de historial y una segunda petición no duplica ese evento.
- `getOvertimeReport`: una primera petición persiste el resultado mensual; una segunda petición devuelve el reporte sin anexar filas duplicadas.
- `getOrCreateOrderFolder`: dos peticiones reutilizan la misma jerarquía de Drive y las cuatro subcarpetas; ambas dejan registro de auditoría.
- `getAgendaConfig`: se reutilizan las pruebas de caracterización existentes (tests 48 y 49 de la línea base) para bootstrap con configuración ausente y omisión cuando ya hay datos.

## Decisiones y tareas resultantes

- GOS-DATA-32 queda caracterizada en el entorno mock si CI y revisión del diff resultan satisfactorios.
- No separar aún query/command: requiere diseño de contratos, evaluación de consumidores externos y compatibilidad antes de tocar router o frontend.
- Tarea siguiente GOS-DATA-33: diseñar y documentar el contrato de separación para estos cuatro casos, incluyendo responsabilidades de mantenimiento, comandos explícitos, compatibilidad temporal y manejo de errores parciales. No implementar sin investigación/criterios aprobados y sin completar F-33/Gate 0.

## Fuentes internas inspeccionadas

- `services/gos/gos-core.js`: handlers `handleGetOrders`, `handleGetSystemConfig`, `handleGetAgendaConfig`, `handleGetOvertimeReport`, `handleGetOrCreateOrderFolder`, mantenimientos invocados y router `doPost`.
- `main.js`: 13 consumidores de `getOrders`, un consumidor de `getOvertimeReport` y uno de `getOrCreateOrderFolder`; ningún consumidor directo de `getAgendaConfig`.
- `tests/gos/runtime-characterization.test.js` y `tests/gos/mocks/apps-script.js`: harness de Spreadsheet, Drive, lock y pruebas existentes.
- `pruebas_beta.md`: no se ejecutan casos Beta ni despliegues en esta tarea.



## Corrección tras CI inicial — GOS-DATA-32 (2026-12-01)
- CI 46731605698 falló en 82/83 pruebas por una expectativa incorrecta en la nueva prueba de Drive: `findOrCreateSheet("Auditoria")` se invoca sin encabezados, por lo que la primera fila ya es el primer evento; dos solicitudes producen dos filas, no tres.
- La inspección del código `findOrCreateSheet` (líneas 105–130) y `logToSheet` (líneas 900–915) confirma que no se agrega fila de encabezado en ese caso. El handler sí ejecuta el registro en cada solicitud.
- Se corrige exclusivamente el assert de 3 a 2; no se modifica código productivo, mocks ni el alcance de la tarea.
- GitHub Pages build 46731601831: SUCCESS. Nueva ejecución de CI y revisión del diff pendientes.



## GOS-DATA-32 — cierre tras CI y Code Review (2026-12-01)
- Commit de caracterización: 58c8074da589c9a1801f028a1ec5fe1e8e340177. Ajuste de expectativa: 04d2ea4ea8dd67ed24fda0e2aaae6602f33c501b.
- CI final 46731898477: SUCCESS, 83/83 PASS, 0 FAIL, 0 skipped.
- GitHub Pages build/deploy 46731894793: SUCCESS; despliegue de Pages confirmado por el job deploy.
- Code Review manual APROBADO: cambios limitados a tres pruebas mock y documentación; el segundo commit solo cambia el assert 3→2 tras comprobar la creación de Auditoria sin encabezados. No se modificaron handlers, frontend ni harness.
- Comparación contra respaldo íntegro 0a5c425ccfec325b38ab2910100a572727955632: las únicas líneas de prueba añadidas son tres escenarios de caracterización; el ajuste de expectativa es el único cambio posterior en el bloque de prueba. Archivos de mocks sin cambios.
- GOS-DATA-32 queda CARACTERIZADA Y VALIDADA LOCALMENTE. No hubo pruebas Beta, acceso a Sheets/Drive operativos ni despliegue Apps Script. Los riesgos productivos permanecen pendientes de diseño/implementación F-33.
