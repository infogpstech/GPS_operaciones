# GOS-DATA-108 — Claves de contador duplicadas en Configuracion

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza normalización ni migración de Configuracion.

## 1. Evidencia

`getNextId(prefix)` busca `Counter_<prefix>` en la columna Clave de Configuracion y se detiene en la primera coincidencia. Incrementa ese valor sin comprobar si existen otras filas con la misma clave ni si el ID generado ya existe en la tabla destino. El esquema preliminar identifica Clave como candidata a clave natural, pero no declara ni valida unicidad.

Con dos filas Counter_TST, el contador de la primera se incrementa y el segundo permanece intacto; la ambigüedad no se informa.

## 2. Diseño de prueba

Archivo: `tests/gos/data108-duplicate-config-counter-key-runtime.test.js`.

- Crear Configuracion sintética con dos filas Counter_TST de valores distintos.
- Invocar getNextId('TST').
- Verificar que usa la primera coincidencia, deja la segunda intacta y devuelve el ID correspondiente al primer contador.
- Todo en FakeSpreadsheet; no hay datos reales ni servicios externos.

## 3. Riesgos y límites

Contadores duplicados pueden provocar generación inconsistente o colisiones. La prueba no define la estrategia de IDs, secuencias concurrentes, clave única ni reparación de datos existentes. No modificar getNextId ni Configuracion sin contrato F-33.

## 4. Criterios

1. Duplicado de clave reproducible.
2. Primera coincidencia e incremento verificados.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura vinculada a F33-SCH-02/F33-SCH-03/F33-SCH-11. Implementación bloqueada por F-33.
