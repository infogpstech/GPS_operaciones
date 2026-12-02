# GOS-DATA-154 — revisión contractual de eventos Historial_Estados (F33-SCH-12)

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría documental; contrato no aprobado ni implementado.

## 1. Alcance y fuentes
Contraste de F33-SCH-12 con `schema_registry_preliminar_GOS_F33_2026-12-01.md`, `propuesta_identidad_relaciones_GOS_DATA42_2026-12-01.md`, DATA-98, DATA-153, `Instrucciones.md` y la arquitectura de servicios. Solo documentación/test-first; sin cambios de handlers, esquema, mocks compartidos ni recursos reales.

## 2. Hallazgos

### H-154-01 — Identidad propia ausente
SchemaRegistry describe Fecha, Hora, OrdenID, Estado Anterior, Estado Nuevo, Usuario y Observaciones, con FK candidata OrdenID→Ordenes.ID, pero sin PK de evento. DATA-42 propone StatusEventID candidato, no aprobado. DATA-98 reproduce dos eventos para la misma OI al repetir la misma solicitud. El ID de OI/OT identifica el agregado, no cada evento 1:N.

### H-154-02 — Idempotencia sin contrato
F33-SCH-12 exige ID propio e idempotency key. DATA-98 confirma duplicación ante repetición exacta, pero no define scope, origen, persistencia, ventana ni tratamiento de reintentos tardíos. No inferir una clave compuesta por OI/estado/fecha.

### H-154-03 — Agregado OI/OT ambiguo
La FK actual es solo candidata a Ordenes.ID. GOS separa OI y OT; no se decidió si Historial_Estados será timeline OI, timeline OT o registro con tipo de agregado y referencia estable. La cardinalidad y obligatoriedad deben definirse antes de migrar columnas.

### H-154-04 — Propiedad definida en diseño, pero no materializada en los productores
La matriz `matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md` ya asigna Historial_Estados a GOS-Orders y establece que Orders escribe eventos de estado con ID e idempotencia. También indica que Scheduler/Dispatch/Reception solicitan comandos al propietario para mutar OI/OT. Por tanto, la propiedad propuesta sí está definida documentalmente y no debe registrarse como decisión ausente. La brecha real es que los productores actuales del monolito GOS_CORE ejecutan appendRow directo desde rutas de despacho/agenda y no existe evidencia de que los ocho deployments o comandos interservicio estén implementados. ScriptLock no coordina proyectos distintos.

### H-154-05 — Actor, origen y tiempo incompletos
Usuario no distingue persona, proceso automático ni servicio productor y no es identidad verificada. Fecha/Hora separadas no definen timestamp canónico, zona horaria, secuencia ni desempate concurrente. La política vigente no autoriza añadir autenticación o actor firmado en cada handler. FSM/transiciones siguen sin aprobarse; algunos eventos de reasignación pueden conservar el mismo estado.

### H-154-06 — Fallos parciales y retención
DATA-62 muestra que puede fallar appendRow después de otras mutaciones; DATA-153 documenta captura parcial de errores. No hay decisión aprobada sobre compensación/reconciliación, reintento, inmutabilidad, archivo o retención.

## 3. Matriz de decisiones abiertas

| Decisión | Evidencia actual | Resolución necesaria |
|---|---|---|
| PK evento | StatusEventID candidato; sin PK actual | Formato, generación, unicidad y no reutilización |
| Idempotencia | DATA-98 reproduce duplicados | Clave, scope, ventana y respuesta ante replay |
| Agregado | FK candidata solo a OI | OI, OT o ambos; cardinalidad y obligatoriedad |
| Estados/hitos | Estado Anterior/Nuevo texto; FSM pendiente | Catálogo, transiciones y eventos no transicionales |
| Actor/origen | Usuario libre; automatismos | Distinguir actor declarado, proceso y servicio productor |
| Tiempo/orden | Fecha/Hora separados | Timestamp, zona horaria y orden determinista |
| Ownership | Matriz asigna GOS-Orders como único escritor | Verificar mapeo de cada productor actual a comandos Orders; no duplicar la decisión documental |
| Fallos | Escritura puede fallar tras mutación | Compensación/reconciliación y resultado observable |
| Retención | No definida | Retención, archivo y correcciones append-only |

## 4. Pruebas previas a aprobación
1. Repetición idéntica y reintento tardío con la misma clave.
2. Transiciones legítimas distintas en la misma OI/OT.
3. Evento sin cambio de estado y evento no transicional.
4. FK válidas, huérfanas y referencias OI/OT.
5. Headers reordenados, ausentes/duplicados y migración reversible.
6. Fallo entre mutación del agregado y append del evento.
7. Concurrencia en un deployment y entre productores de deployments distintos.
8. Zona horaria, secuencia, orden y productor.
9. Preservación de históricos durante migración.

## 5. Dictamen
F33-SCH-12 queda **PARCIAL / BLOQUEADO POR CONTRATO**. DATA-98 demuestra duplicación; DATA-153 consolida defectos posicionales; DATA-42 aporta candidaturas, no decisiones aprobadas. No implementar StatusEventID, idempotency key, FK OI/OT, FSM, outbox ni migración. No modificar producción ni mocks. Gate 0/F-33/Beta continúan bloqueados.

## 6. Siguiente paso
Resolver identidad y ownership de eventos y reconciliar productores con la matriz de propiedad de ocho servicios. En paralelo, completar F33-COMP-01/H-101 sin exportar ni modificar Users externo.


## 7. Addendum de precisión — revisión de matriz de propiedad (2026-12-02)
La inspección directa de `matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md` y `arquitectura_servicios_GOS.md` confirma que GOS-Orders ya está definido como propietario único de Historial_Estados. Se corrige H-154-04: el pendiente no es decidir el propietario en abstracto, sino verificar el mapeo de los productores heredados a comandos del propietario y la implementación futura de los límites entre servicios. La matriz es una propuesta de arquitectura, no evidencia de despliegue ni ejecución real.
