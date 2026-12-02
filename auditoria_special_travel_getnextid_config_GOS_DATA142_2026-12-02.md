# GOS-DATA-142 — getNextId desde la asignación de viajes especiales

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `7e8546c854470d0ac309ecade12e082d6b4d9497`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.

## 1. Alcance

Completar la comprobación del consumidor HVE de `getNextId` identificado en DATA-141. Aislar la generación del ID HVE de la caracterización DATA-137, que se centró en el orden de columnas de Historial_Viajes_Especiales.

## 2. Evidencia y flujo

- `handleAutoAssignTechnical` identifica viajes especiales mediante `classifyTravel`, obtiene el técnico elegible desde `getNextRotationTechnician` y registra la asignación en Historial_Viajes_Especiales.
- Para cada viaje especial ejecuta `getNextId("HVE")` y agrega la fila del historial.
- DATA-137 verificó la escritura posicional del historial con headers canónicos/reordenados, pero preparó Configuracion canónica; DATA-138 caracterizó getNextId aisladamente. Ninguna prueba previa combinaba el comando de asignación especial con Configuracion reordenada.
- Se preparan dos órdenes sintéticas a destinos clasificados como viaje en moto, con dos técnicos del mismo sector. La historia permite comprobar que la rotación elige Ana y luego Beto, separando la selección de técnico del defecto de contador.

## 3. Hallazgo

**H-142-01:** cuando Configuracion tiene encabezados reordenados, getNextId no encuentra el contador HVE creado mediante appendRow posicional. Dos asignaciones especiales pueden registrar el mismo ID HVE aunque las órdenes se asignen a técnicos distintos.

## 4. Prueba

Archivo: `tests/gos/data142-special-travel-getnextid-config-header-reorder-runtime.test.js`.

- Compara Configuracion canónica y `Valor / Estado / Clave / Categoría`.
- Prepara LastTechnicianIndex semánticamente correcto en ambos layouts para aislar el contador HVE.
- Ejecuta dos asignaciones especiales mediante handleAutoAssignTechnical; la selección esperada es Ana y luego Beto.
- Verifica IDs HVE secuenciales en canónico y repetidos en reordenado, además de las asignaciones de órdenes.
- FakeSpreadsheet y datos sintéticos; no cambia producción ni mocks compartidos.

## 5. Límites

No prueba concurrencia real, integridad de datos Google, esquema final de IDs ni la recuperación de secuencias. No corrige el código productivo ni autoriza Gate 0/F-33/Beta. La compatibilidad del historial HVE con headers reordenados sigue siendo el hallazgo separado DATA-137.

## 6. Criterios

CI SUCCESS, revisión manual, comparación del diff y confirmación de alcance test-only. Si CI detecta fallos, corregir únicamente la prueba tras identificar la causa; no debilitar las aserciones ni alterar producción.


## 7. Revisión R1

CI inicial 46910319024 falló 226/227 por una expectativa incorrecta de cantidad de filas: dos llamadas especiales agregan dos filas Counter_HVE desplazadas, además de encabezado y LastTechnicianIndex. Se ajustó exclusivamente la aserción de getLastRow de 3 a 4. Las aserciones de IDs repetidos, selección Ana/Beto y persistencia de órdenes se mantienen. CI R1 y revisión final pendientes.


## 8. Revisión R2

CI R1 46910627418 falló 226/227 por aserción sobre índice físico incorrecto. En el layout reordenado, la primera fila de datos es LastTechnicianIndex y las dos filas siguientes son Counter_HVE agregados por ambas llamadas. Se corrigieron las comprobaciones para inspeccionar filas/índices reales; se mantienen las aserciones de IDs repetidos y rotación. CI R2 pendiente.


## 9. Cierre

CI R2 46911014602 SUCCESS: 228/228 PASS, 0 FAIL, 0 skipped. La primera ejecución falló por conteo de filas y R1 por inspección de índice físico incorrecto; ambos ajustes fueron limitados a expectativas del test. Se conservan las aserciones de rotación y colisión de ID. Code Review manual y comparación aprobados; sin cambios productivos ni mocks compartidos. DATA-142 queda IMPLEMENTADA (caracterización local); H-142-01 confirmado.
