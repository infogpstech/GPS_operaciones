# GOS-DATA-154 — revisión contractual de eventos Historial_Estados (F33-SCH-12)

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**HEAD de referencia al iniciar:** `a273fd93e460586b69ff51bf5616ccb2b510bc73`  
**Estado:** auditoría documental y contractual; no se aprueba ni implementa esquema.

## 1. Alcance y fuentes

Se contrasta la matriz F33-SCH-12 con:
- `schema_registry_preliminar_GOS_F33_2026-12-01.md` (borrador no aprobado).
- `propuesta_identidad_relaciones_GOS_DATA42_2026-12-01.md` (candidaturas no aprobadas).
- `auditoria_identidad_eventos_GOS_DATA98_2026-12-02.md` y `tests/gos/data98-event-idempotency-runtime.test.js`.
- `auditoria_historial_estados_inventory_F33_COMP03_GOS_DATA153_2026-12-02.md`.
- `Instrucciones.md`, `matriz_pruebas_F33_Gate0_2026-12-01.md` y arquitectura de servicios.

El alcance es documental/test-first. No se cambian handlers, hojas, mocks compartidos ni recursos reales.

## 2. Contrato observado y evidencia

### 2.1 Identidad del evento
- SchemaRegistry describe Historial_Estados con Fecha, Hora, OrdenID, Estado Anterior, Estado Nuevo, Usuario y Observaciones; solo propone FK OrdenID→Ordenes.ID y declara que no se observa PK.
- DATA-42 propone StatusEventID propio y relaciones candidatas a OI/estados/actor, pero no es contrato aprobado.
- DATA-98 reproduce dos llamadas idénticas a handleUpdateOrderStatus que agregan dos filas para la misma OI; la segunda representa En camino→En camino. La hoja no tiene columna de ID de evento ni idempotency key.
- DATA-153 consolida los lectores/escritores principales y confirma que el ID de OI se usa como referencia, no como identidad de evento.

**Hallazgo H-154-01:** falta identidad estable de evento independiente del ID de OI/OT. Un evento puede ser 1:N respecto de una orden y no debe reutilizar la PK del agregado.

### 2.2 Idempotencia y repetición
- F33-SCH-12 exige que repetir el mismo OI/hito no duplique eventos y que cada evento tenga ID e idempotency key.
- DATA-98 confirma duplicación ante repetición exacta; no define si una nueva transición legítima con mismo estado debe ser rechazada, aceptada como evento distinto o deduplicada por ventana.
- No se ha aprobado el alcance de unicidad de la clave, su origen, su persistencia ni su comportamiento ante reintentos tardíos.

**Hallazgo H-154-02:** idempotencia y deduplicación no tienen contrato operativo. No inferir una clave compuesta a partir de OI/estado/fecha.

### 2.3 Agregado y relaciones OI/OT
- SchemaRegistry solo contempla OrdenID→Ordenes.ID.
- El proyecto separa OI y OT; eventos de despacho y eventos de ejecución/recepción/entrega no necesariamente pertenecen al mismo agregado.
- No se ha definido si Historial_Estados será únicamente timeline OI, timeline OT o registro polimórfico con tipo de agregado y referencia estable.
- La relación candidata a Ordenes no resuelve eventos de OT ni el tipo de trabajo/etapa que originó el evento.

**Hallazgo H-154-03:** cardinalidad y alcance OI/OT están incompletos; falta decidir la entidad propietaria del evento y las FK requeridas antes de migrar columnas.

### 2.4 Ownership y servicios
- SchemaRegistry propone GOS-Orders como propietario de Historial_Estados.
- Los handlers caracterizados incluyen cambios de estado de orden, expiración, retrasos y reasignaciones/compensaciones ejecutadas desde rutas de despacho/agenda.
- La arquitectura objetivo separa ocho deployments y requiere un solo escritor por entidad; ScriptLock no coordina proyectos Apps Script distintos.
- No existe evidencia de que la topología objetivo esté desplegada ni de un contrato de comandos entre servicios.

**Hallazgo H-154-04:** el owner propuesto no está reconciliado con todos los productores. Si GOS-Orders conserva la propiedad, los demás dominios deberán solicitar la escritura mediante un contrato explícito; no deben escribir directamente la hoja propietaria.

### 2.5 Actor, origen, tiempo y secuencia
- El encabezado actual Usuario no distingue persona, sistema, proceso programado ni servicio productor.
- Los payloads actuales incluyen valores de usuario declarados por el frontend; la política vigente no exige autenticación/actor firmado en cada handler. El campo de auditoría no debe presentarse como identidad verificada.
- Fecha y Hora están separadas; no se documenta un timestamp canónico de servidor, zona horaria, secuencia ni desempate ante concurrencia.
- La FSM y el catálogo de transiciones no están aprobados; algunos escritores registran cambios de horario/reasignación con Estado Anterior y Estado Nuevo iguales.

**Hallazgo H-154-05:** falta distinguir actor declarado, origen técnico y evento automático; también falta un criterio temporal/ordenamiento inequívoco y una referencia a transición/hito.

### 2.6 Consistencia ante fallos y retención
- DATA-62 caracteriza que puede fallar appendRow del historial mientras el flujo principal continúa y registra auditoría; DATA-153 documenta capturas de error que pueden ocultar la ausencia del evento.
- No existe decisión aprobada sobre atomicidad, compensación, outbox/reconciliación, reintento o política de evento inmutable.
- No se ha definido retención, archivo ni tratamiento de eventos corregidos; no se debe editar/eliminar evidencia histórica por deduplicación.

**Hallazgo H-154-06:** falta política de consistencia ante fallo parcial, inmutabilidad, retención y corrección compensatoria.

## 3. Matriz de decisiones pendientes

| Decisión | Evidencia actual | Resolución requerida antes de SchemaRegistry |
|---|---|---|
| PK de evento | StatusEventID candidato; sin PK actual | Definir formato, generación, unicidad y no reutilización |
| Idempotencia | DATA-98 reproduce duplicados | Definir idempotency key, scope, ventana y respuesta ante replay |
| Agregado | FK candidata solo a OI | Decidir OI, OT o ambos; cardinalidad y obligatoriedad |
| Estados/hitos | Estado Anterior/Nuevo texto; FSM pendiente | Definir catálogo, transiciones válidas y eventos no transicionales |
| Actor/origen | Usuario libre; automatismos escriben Sistema | Separar actor declarado, origen de sistema y servicio productor sin crear autenticación no normativa |
| Tiempo/orden | Fecha/Hora separados | Timestamp servidor, zona horaria y orden determinista |
| Ownership | GOS-Orders propuesto | Confirmar único escritor y comandos interservicio |
| Fallos | Escritura de historial puede fallar después de mutación | Política de compensación/reconciliación y resultado observable |
| Retención | No definida | Retención, archivo, acceso y correcciones append-only |

## 4. Pruebas necesarias

Antes de aprobar el contrato y migrar:
1. Repetición de la misma solicitud y reintento tardío con la misma clave.
2. Dos transiciones legítimas diferentes para una misma OI/OT.
3. Repetición de un estado sin cambio y evento no transicional (reasignación/reprogramación).
4. Vínculos válidos, huérfanos y referencias cruzadas OI/OT.
5. Columnas reordenadas, encabezados ausentes/duplicados y migración aditiva reversible.
6. Fallo después de actualizar el agregado pero antes de guardar el evento; recuperación/compensación.
7. Solicitudes concurrentes en un deployment y productores de deployments distintos.
8. Timestamp, zona horaria, orden de eventos y trazabilidad de productor.
9. Verificación de que los eventos existentes no se pierden ni se reescriben durante migración.

Las pruebas locales deben usar datos sintéticos y mocks aislados. Las pruebas Beta solo se planificarán tras aprobar F-33 y contar con entorno Google aislado autorizado.

## 5. Dictamen

F33-SCH-12 está **PARCIAL / BLOQUEADO POR CONTRATO**. DATA-98 demuestra duplicación, DATA-153 consolida la compatibilidad posicional y DATA-42 aporta candidaturas, pero no hay decisiones aprobadas suficientes para definir el esquema final.

No implementar StatusEventID, idempotency key, FK OI/OT, FSM, outbox ni migración en esta etapa. No modificar producción ni mocks compartidos. Gate 0/F-33/Beta permanecen bloqueados.

## 6. Siguiente paso

Resolver las decisiones de identidad/ownership del evento y reconciliar los productores con la matriz de propiedad de ocho servicios. En paralelo, completar el inventario F33-COMP-01/H-101 de Users externo y documentar dependencias de migración sin exportar ni modificar datos reales.
