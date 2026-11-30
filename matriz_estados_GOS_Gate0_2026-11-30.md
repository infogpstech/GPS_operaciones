# Propuesta de máquina de estados GOS — Gate 0
Fecha: 2026-11-30
Estado: propuesta documental para reconciliar requisitos; no autorizada para implementación hasta completar Gate 0 y verificar todos los tipos de trabajo.

## Principios
1. Separar estados de OI (despacho/administración) de estados de OT (ejecución/recepción/pruebas/entrega). Evitar que una etiqueta de OI se interprete como estado técnico de OT.
2. El backend valida cada transición con estado anterior, tipo de trabajo, actor/rol, sector, vínculo OI↔OT, precondiciones y clave idempotente; frontend no es autoridad.
3. Cada cambio es evento append-only con ID propio, orden lógico, timestamp del servidor, actor autenticado, origen (manual/automatizado), OI/OT, estado anterior/nuevo, observación, snapshot contextual requerido y correlación/idempotencia. No borrar ni sobrescribir eventos; corregir mediante compensación.
4. Actualización de estado, bitácora, firma, métricas y agenda debe ser consistente; fallo parcial nunca se presenta como éxito. Definir estrategia de lock/atomicidad, reintento y reconciliación.
5. Métricas de ejecución se registran en un hito único por tipo de trabajo. La entrega administrativa no reabre ni duplica el rendimiento.
6. Cancelación y excepción no son saltos genéricos: requieren permiso, motivo y compensación/registro.
7. Las etiquetas existentes no se dan por confirmadas; esta tabla es una propuesta pendiente de validar contra todos los requisitos y tipos de trabajo.

## Separación propuesta de ciclos

### Ciclo OI (despacho)
| Estado/etapa | Propósito | Regla propuesta |
|---|---|---|
| Borrador | OI sin autorización para despacho | Editable dentro de permiso y validación |
| Pendiente | OI registrada en espera de asignación/autorización | Sin asignación activa de campo |
| Asignada | Técnico y ventana asignados | Verificar elegibilidad, sector y capacidad |
| En Camino | Desplazamiento iniciado | Permitir sólo desde asignación válida |
| Llegó | Llegada contextual al lugar | Evidencia manual/automática validada, sin marcar OT cerrada |
| Cancelada | OI cancelada | Motivo, actor y efectos compensatorios |

### Ciclo OT (ejecución, recepción y entrega)
| Estado/etapa | Propósito | Regla propuesta |
|---|---|---|
| Recepción | Vehículo recibido, inspección de entrada | OT vinculada a OI; datos, evidencia y firmas de recepción |
| En instalación / Instalación | Ejecución técnica | Definir nombre canónico; habilitar checklist y evidencia |
| Haciendo pruebas | Validación funcional | Captura de pruebas y resultados |
| Instalación completada | Fin de ejecución técnica | Hito de métricas único para instalación; geocerca puede sugerir/confirmar según reglas, pero no entrega |
| Pendiente de entrega | Estado explícito recomendado (a validar) | Separar espera de cliente/entrega de ejecución |
| Finalizada | Cierre administrativo tras entrega | Confirmación y firma cliente persistidas en OT; backend valida |
| Cancelada/Abandonada | Cierre excepcional | Motivo, autorización y compensación; definir tratamiento según tipo |

## Transiciones tentativas (no implementar todavía)
| Desde | Hacia | Actor / precondición | Evidencia / efecto |
|---|---|---|---|
| Borrador | Pendiente | rol autorizado; validación OI | registro |
| Pendiente | Asignada | dispatcher; técnico elegible, sector/cupo | assignment event |
| Asignada | En Camino | técnico asignado o actor autorizado | hora de salida/contexto |
| En Camino | Llegó | llegada verificada / declaración controlada | snapshot de llegada |
| Llegó | Recepción | recepción formal; OT existente o creada sin duplicidad | VIN, fotos, daños, firma técnica/cliente según requisito |
| Recepción | En instalación | técnico autorizado; checklist de inicio | inicio y contexto |
| En instalación | Haciendo pruebas | instalación/etapa obligatoria registrada | prueba |
| Haciendo pruebas | Instalación completada | checklist/pruebas obligatorias aceptadas | cierre ejecución e idempotencia de métricas |
| Instalación completada | Pendiente de entrega | fase administrativa de entrega | conservar OT abierta |
| Pendiente de entrega | Finalizada | entrega confirmada, firma cliente en OT, actor autorizado | fecha/hora, firma, evento |
| Cualquier estado | Cancelada | permiso explícito, motivo, evaluar recursos/evidencia | compensación |
| Finalizada | — | terminal; corrección sólo evento compensatorio autorizado | nunca reabrir silenciosamente |

## Estados no resueltos / escenarios alternos
- Tipos de trabajo que no requieren recepción de vehículo, instalación o firma de entrega: definir flujo específico y precondiciones antes de aprobar la FSM.
- Reprogramación, rechazo del cliente, cliente ausente, pruebas fallidas, falta de repuesto, vehículo abandonado, retorno a taller, instalación parcial, segundo GPS, pausa, técnico sustituido, cancelación en ruta, reasignación, errores de geocerca y duplicación de OT: no están cerrados por esta propuesta.
- No asumir que Llegó/Recepción son estados de OI y OT equivalentes. Confirmar modelo de datos y usuarios de cada estado.
- Validar semántica de firma de técnico/cliente en recepción y firma de entrega, timestamps y vínculo OI/OT.
- Revisar origen de estados en portal QR, dashboard, reportes, agenda, geocerca, feedback, notificaciones, métricas, horas extra y scripts externos.

## Reglas de idempotencia y eventos
- Cada comando de transición debe aceptar idempotency key; repetición devuelve resultado original sin evento/métrica/agenda adicional.
- Un mismo estado sin transición real no agrega eventos; cambio de estado sólo si la FSM lo autoriza.
- Evento de salida geofence lleva snapshot lat/lng, precisión, fuente y timestamp servidor; nunca depende de la última ubicación mutable.
- ID de evento independiente de OI/OT y de número de fila.
- Actualización multihoja: diseñar primero la estrategia de consistencia/lock, luego commit lógico; fallo recuperable queda pendiente de reconciliación y no falsea success.
- Métricas y compensación de agenda se deduplican por tipo de trabajo, etapa/hito y clave del evento.
- Firma: almacenamiento autorizado y referencia persistente; evitar payload duplicado/inline innecesario en bitácora.

## Tareas de investigación y aceptación
- GOS-RV-006: validar catálogo/transiciones, actor, precondiciones, integridad OI/OT/RecepcionVehiculos, atomicidad e idempotencia.
- GOS-RV-037: esquema de IDs por entidad/evento, migración y consumidores posicionales.
- GOS-RV-046/GOS-RV-067: firmas diferenciadas y cierre administrativo.
- GOS-RV-064/065/066: geocerca, limpieza de contexto, métricas idempotentes y snapshot.
- GOS-RV-069: validar esta propuesta FSM contra todos los tipos de trabajo, estados existentes, funciones, excepciones, portales, reportes y reglas históricas; convertir diferencias en tareas y pruebas, sin cerrar Gate 0 por esta tabla.





## Revalidación de código — firmas y transiciones OI/OT (2026-11-30)
| Elemento | Evidencia actual | Consecuencia |
|---|---|---|
| Firma recepción | UI llama saveOTDetails, no comprueba status y continúa; backend actualiza OT por claves libres | Recepción puede quedar sin firma o con campos no autorizados |
| Firma entrega | UI llama updateOrderStatus; backend escribe Firma Digital en OI | No se llena Firma_Cliente_Entrega/FechaHora_Entrega de OT |
| Portal | Lee Firma Digital de OI | Fuente no canónica frente a firmas de recepción/entrega en OT |
| Ciclo técnico | markStatus actualiza OI; OT cambia en creación/recepción | OI/OT divergen y comparten estados |
| FSM backend | handleUpdateOrderStatus escribe estado arbitrario | No hay validación de transición/precondición |
| Creación OT | Lock global actual, pero contador antes de duplicate check; sin idempotency key/unicidad manual | Consumo de números y riesgo de IDs duplicados |
| Geocerca | Marca Instalación completada por salida de radio | Falta snapshot estructurado; no debe ser autoridad aislada |

La matriz FSM de este archivo sigue siendo propuesta, no certificación. Corregir GOS-RV-072: existe ScriptLock global en doPost del monolito actual; no sustituye idempotencia ni coordinación entre deployments.
