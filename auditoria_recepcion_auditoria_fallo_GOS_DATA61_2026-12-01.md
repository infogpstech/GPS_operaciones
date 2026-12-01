# Auditoría GOS-DATA-61 — fallos de auditoría y respuesta de recepción (2026-12-01)

## 1. Solicitud y alcance
Continuidad desde DATA-60: revisar errores en el registro de auditoría de éxito y la consistencia de la respuesta tras persistencia de recepción.
Alcance de esta fase: caracterización runtime mediante el handler real y el punto de entrada doPost, harness Apps Script aislado y datos sintéticos. No modificar código productivo, esquema, mocks compartidos ni recursos Google reales.

## 2. Archivos y dependencias auditados
- services/gos/gos-core.js: handleSaveVehicleReception, handleUpdateOrderStatus, logToSheet y doPost.
- tests/gos/data60-reception-append-failure-runtime.test.js: patrón de inyección localizada del fallo appendRow.
- tests/gos/mocks/apps-script.js: FakeSpreadsheet/FakeSheet, appendRow, LockService, ContentService y captura de console.error.
- package.json: Node test runner nativo, sin dependencias externas.
- .github/workflows/gos-static-audit.yml: Node 22 y npm test para cambios tests/gos/** en v1_work.
- Auditoría previa DATA-60 y checkpoint: appendRow de RecepcionVehiculos falla después de reservar REC; la excepción se propaga y no se actualiza OI ni se escribe auditoría de éxito.

## 3. Hallazgos estáticos verificables
1. handleSaveVehicleReception persiste la fila en RecepcionVehiculos, llama handleUpdateOrderStatus sin inspeccionar su resultado, intenta actualizar OT si se suministró otId y finalmente llama logToSheet para Auditoria. Después devuelve status success e ID.
2. logToSheet captura internamente cualquier excepción de creación/escritura y solo la envía a console.error; no devuelve estado ni propaga el fallo.
3. handleUpdateOrderStatus actualiza la OI y registra Historial_Estados dentro de su propio try/catch; no proporciona al handler de recepción un resultado de error cuando falla la escritura del historial.
4. doPost convierte la respuesta del handler a JSON; su catch solo recibe excepciones que escapen del handler.
5. Consecuencia a comprobar: un fallo aislado de appendRow en Auditoria después de persistir la recepción puede quedar oculto y doPost responder success. El registro operativo de recepción y el cambio de estado pueden estar completados aunque falte la evidencia de auditoría.
6. La política vigente permite logging best-effort en funciones existentes, pero la prueba debe limitarse a caracterizar el comportamiento; no asumir que el diseño es aceptable ni cambiarlo en DATA-61.

## 4. Diseño de prueba
- Ejecutar doPost con acción saveVehicleReception y payload sintético.
- Preparar una OI sintética y la hoja Auditoria en el FakeSpreadsheet.
- Inyectar el fallo únicamente en appendRow de Auditoria; conservar el comportamiento normal de las demás hojas.
- Comprobar por separado: respuesta JSON de API, fila de recepción, estado OI, ausencia de fila de auditoría, diagnóstico capturado y liberación del lock.
- No interceptar ni alterar las assertions de producción; no debilitar el escenario para obtener PASS.

## 5. Respaldo previo
HEAD de v1_work antes de documentar: 3cba1aaed0d0bbddd9a31d7b488672f12aca372f.
Árbol base: 8969d245fb603f2514098e9777214fdb4550d154.
Blobs originales de los registros que se ampliarán: Instrucciones.txt a590aa92a20ca9d1201ac1d760966d60fb813964; Auditoria.txt 82d82df029d781a169ed7fba32d015db7184ffca; tareas_pendientes.txt bf3d5cfcd9b0cc758f0699fadb309369e9de53f7; checkpoint.md 8129dd4f4724bb6b2019984ebad41677dc090939; contexto_personal_GOS.md a3a8ec82bce796bd5e2c09d64eee316aac61d8ec; ChangesLogs.txt 8756900d6b9f52e9b04682a22de58c3f5f795879. Los originales quedan preservados en el historial Git para comparación y reversión.

## 6. Riesgos y límites
- La prueba demuestra comportamiento del handler en harness VM, no una ejecución de Apps Script desplegado.
- No se valida disponibilidad/latencia real de Sheets ni permisos reales.
- No se decide todavía si la auditoría debe ser obligatoria, reintentable o transaccional; cualquier cambio productivo requiere tarea posterior y Gate 0/F-33.
- Gate 0/F-33 continúa bloqueado. No se ejecuta Beta ni despliegue.

## 7. Criterios de aceptación
1. La prueba reproduce fallo solo en Auditoria.
2. El JSON de doPost se inspecciona literalmente.
3. Se verifica persistencia de recepción y transición de OI de forma independiente.
4. Se demuestra si el evento de auditoría se perdió y si el error se registró en el diagnóstico del harness.
5. CI debe ejecutar el test nuevo sin reducir assertions existentes.
6. Diff contra blobs de respaldo y Code Review manual sin cambios fuera de alcance.

**Estado inicial:** AUDITORÍA COMPLETADA; prueba runtime pendiente.