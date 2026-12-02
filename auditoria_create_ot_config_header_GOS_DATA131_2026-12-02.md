# GOS-DATA-131 — Configuración OT en creación de Orden de Trabajo

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-05; consumidor de Configuracion distinto a los handlers de configuración.

## 1. Evidencia

`handleCreateOT` lee Clave y Valor mediante `configData[i][1]` y `configData[i][2]`, y actualiza OT_Base_Number en la columna física 3. No utiliza getHeaderMap para Configuracion.

## 2. Diseño

El test `tests/gos/data131-create-ot-config-header-reorder-runtime.test.js` crea una OI sintética y un contador 2400:
- Canónico: reconoce numeración automática y genera OT-2401; actualiza el contador existente.
- Reordenado: no reconoce claves/valores, aplica el default 1000, genera OT-1001 y añade una nueva fila OT_Base_Number.

Se sustituye handleUpdateOrderStatus para aislar la creación de OT.

## 3. Límites

No se modifican el generador de IDs ni la configuración real. No se cambian handlers ni mocks compartidos, no hay acceso a datos reales ni despliegue.

## 4. Criterios

1. Canónico genera OT-2401 y actualiza contador.
2. Reordenado reproduce OT-1001 y append duplicado.
3. CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos.

**Dictamen:** caracterización adicional F33-COMP-05; Gate 0/F-33 continúa bloqueado.
