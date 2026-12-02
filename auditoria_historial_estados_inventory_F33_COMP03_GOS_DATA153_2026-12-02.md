# GOS-DATA-153 — consolidación de lectores y escritores de Historial_Estados

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** inventario de handlers revisados consolidado; caracterizaciones locales aprobadas; contrato de eventos no aprobado ni implementado.

## 1. Cobertura revisada

### Lectores
- `handleGetOvertimeReport`: DATA-116 caracteriza lectura posicional para calcular horas extras.
- `checkAndUpdateJobDelays`: DATA-129 caracteriza búsqueda de eventos y fallback a fecha/hora programadas.

### Escritores
- `handleUpdateOrderStatus`: DATA-147.
- `checkAndExpireDrafts`: DATA-148.
- `checkAndUpdateJobDelays`: DATA-149.
- `handleLunchAndRescheduling`, rama sin técnico alterno: DATA-150.
- `handleReassignNextJob`: DATA-151.
- `handleLunchAndRescheduling`, rama con técnico alterno: DATA-152.

DATA-62 también documenta el comportamiento cuando falla appendRow del historial. DATA-89/90 caracterizan los efectos de expiración/retraso invocados desde getOrders.

## 2. Hallazgos consolidados

- Varios lectores usan índices físicos para OrdenID, Estado Nuevo, Fecha y Hora.
- Los escritores usan appendRow en orden canónico sin mapear los encabezados existentes.
- El estado de Ordenes puede actualizarse correctamente mientras el evento queda desplazado, incompleto o semánticamente incorrecto.
- La escritura de historial se absorbe en algunos try/catch; la respuesta principal puede no reflejar la ausencia/corrupción del evento.
- Historial_Estados no declara ID propio de evento ni idempotency key en el contrato observado; el ID de OI se usa como referencia, no debe convertirse en ID del evento.
- No se observa FSM central ni validación de transición como parte de estos escritores.

## 3. Dictamen

El inventario de lectores/escritores principales visibles en `gos-core.js` queda consolidado para F33-COMP-03. Las pruebas son caracterizaciones FakeSpreadsheet; no validan Google Sheets real, concurrencia, transacciones ni migración. No se modifica código productivo.

F-33 debe definir ID propio estable para cada evento, FK a OI/OT, unicidad/idempotencia, catálogo de transiciones, actor y retención, así como ownership del historial. No liberar Gate 0 ni Beta.

## 4. Próxima etapa

Revisar la siguiente compatibilidad pendiente de la matriz F-33, contrastar el contrato de eventos con SchemaRegistry y continuar el inventario de recursos/acciones sin consumidores o propietarios resueltos.
