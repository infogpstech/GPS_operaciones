# GOS-DATA-122 — Dependencia posicional de Configuración OT

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** caracterización de Clave/Valor para configuración OT; no autoriza modificar producción.

## 1. Evidencia

`handleGetOTConfig` y `handleUpdateOTConfig` recorren las filas usando `data[i][1]` como Clave y `data[i][2]` como Valor. El actualizador escribe en columna 3. La hoja declara encabezados `Categoría / Clave / Valor / Estado`, pero estos handlers no usan getHeaderMap.

## 2. Diseño de prueba

El test `tests/gos/data122-ot-config-header-reorder-runtime.test.js` compara:
- Canónico: `Categoría / Clave / Valor / Estado`; lectura obtiene el número existente y actualización modifica la celda Valor.
- Reordenado: `Categoría / Valor / Clave / Estado`; lectura conserva el default y actualización no identifica la clave, por lo que agrega otra fila en orden canónico.

Se usa FakeSpreadsheet y una sola clave sintética para no mezclar otros consumidores de Configuracion.

## 3. Riesgos y límites

La prueba no aborda bootstrap, concurrencia, unicidad de Clave, otros contadores ni los demás consumidores de Configuracion. No modifica código productivo, no cambia mocks compartidos, no accede a datos reales y no ejecuta Beta.

## 4. Criterios

1. Lectura y actualización correctas con orden canónico.
2. Fallback y append reproducibles al invertir Clave/Valor.
3. CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos ni recursos reales.

**Dictamen:** caracterización parcial F33-COMP-05; Gate 0/F-33 continúa bloqueado.
