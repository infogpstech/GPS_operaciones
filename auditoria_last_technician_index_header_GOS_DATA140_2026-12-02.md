# GOS-DATA-140 — Contador de rotación general en handleAutoAssignTechnical con Configuracion reordenada

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Base:** `007a3bc3fb6e640bb8586b4e5681fdff6e00faa6`  
**Estado:** auditoría inicial completada; prueba runtime test-only pendiente.

## 1. Alcance

Continuar F33-COMP-05 con la rama de inicialización/actualización de LastTechnicianIndex dentro de handleAutoAssignTechnical. No modificar producción; caracterizar el comportamiento con un test aislado.

## 2. Evidencia

Fuente services/gos/gos-core.js, blob 449a04adc4856778168fab3ad1b6830be3473185, 3,325 líneas; handleAutoAssignTechnical aprox. líneas 683–825.
- El handler lee Clave/Valor de Configuracion mediante getHeaderMap.
- Si LastTechnicianIndex no existe, inserta [Sistema, LastTechnicianIndex, 0, Activo] con appendRow en orden fijo.
- Posteriormente, para trabajo local, calcula nextIndex y actualiza usando configValorIdx derivado de getHeaderMap. Con encabezados reordenados, el append inicial desplaza campos y la actualización escribe en la columna física Valor, que ya contiene el texto Sistema, dejando la fila semánticamente inválida.
- DATA-137 cubrió HVE append en el mismo handler; DATA-138 cubrió Counter_HVE en getNextId; no hay prueba de la rama de LastTechnicianIndex faltante con Configuracion reordenada.

## 3. Flujo y riesgo

handleAutoAssignTechnical → getHeaderMap(Configuracion) → búsqueda LastTechnicianIndex → appendRow posicional si falta → selección técnico local → setValue en columna Valor → update Ordenes.

**H-140-01:** la creación de LastTechnicianIndex no respeta headers reordenados; la secuencia de rotación puede quedar sin contador válido y seleccionar técnicos de forma inconsistente en llamadas futuras.

## 4. Tarea

- Objetivo: comparar asignación local y persistencia de LastTechnicianIndex con Configuracion canónica/reordenada.
- Alcance: test runtime test-only en FakeSpreadsheet con dos técnicos, orden local sintética y contador ausente.
- Restricciones: no tocar producción, mocks compartidos, datos reales, Drive, CATALOG ni Apps Script desplegado.
- Criterios: caso canónico persiste clave/valor correctamente; caso reordenado caracteriza la fila desplazada; CI SUCCESS, diff limitado y Code Review.
- Corrección productiva pendiente de F-33 y contrato de Configuracion.

## 5. Respaldos

- Auditoria.txt: 28d720682362b1483d46a467c08e7d7e112856c0
- ChangesLogs.txt: 9ed115040810da0266b0690985ce223649e91f21
- checkpoint.md: 653a1ce3a6a3a871565a10dc5779b955af9f3750
- contexto_personal_GOS.md: 52be4673b6b66bbcb3e9cb92a4a356c92c442110
- tareas_pendientes.txt: e8bc3c0858372bf236b64b87a2b0060fcd613825
- services/gos/gos-core.js: 449a04adc4856778168fab3ad1b6830be3473185

**Dictamen:** auditoría inicial; sin implementación. Gate 0/F-33/Beta permanecen bloqueados.

## 6. Prueba preparada

Se añadió tests/gos/data140-last-technician-index-header-reorder-runtime.test.js. Compara asignación local canónica/reordenada y verifica los valores semánticos de LastTechnicianIndex. El test aísla el flujo con FakeSpreadsheet; CI pendiente.


## 7. Cierre

CI 46898207540 SUCCESS: 223/223 PASS, 0 FAIL, 0 skipped. Code Review manual y comparación aprobados; diff limitado al test nuevo y documentación. H-140-01 confirmado: appendRow posicional deja LastTechnicianIndex semánticamente inválido cuando Configuracion está reordenada. La asignación local sigue seleccionando Beto. DATA-140 queda IMPLEMENTADA (validación local), no corregida en producción. Gate 0/F-33/Beta permanecen bloqueados.
