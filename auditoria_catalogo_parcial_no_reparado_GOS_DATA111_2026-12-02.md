# GOS-DATA-111 — Bootstrap no completa catálogos parcialmente poblados

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios en seeds ni migraciones.

## 1. Evidencia

`initializeSystem()` agrega seeds de Estados solo si `getLastRow() <= 1`. Si una hoja contiene encabezado y al menos una fila, el inicializador omite todos los seeds restantes sin comprobar claves faltantes. Una tabla parcialmente poblada queda incompleta, aunque el bootstrap devuelve success.

F33-SEED-04 exige insertar solo claves faltantes, sin duplicar ni sobrescribir datos existentes. El comportamiento actual no cumple ese criterio: no completa las entradas faltantes.

## 2. Diseño de prueba

Archivo: `tests/gos/data111-partial-catalog-seeds-not-repaired-runtime.test.js`.

- Crear Estados con encabezado y solo EST001.
- Ejecutar initializeSystem.
- Verificar status success, que la tabla conserva dos filas y que EST002/EST011 siguen ausentes.
- El test caracteriza el resultado actual; usa FakeSpreadsheet y no modifica datos reales.

## 3. Riesgos y límites

El test no prescribe sobrescribir o reparar filas existentes. La solución debe comparar por ID/clave natural aprobada, validar colisiones y completar solo los valores faltantes; requiere contrato SchemaRegistry/MigrationRegistry. No cambiar la función en DATA-111.

## 4. Criterios

1. Estado parcial reproducible.
2. Ausencia de seeds faltantes confirmada y datos existentes preservados.
3. CI SUCCESS y Code Review aprobado.

**Dictamen:** caracterización de no conformidad F33-SEED-04. Corrección funcional pendiente de contrato F-33.
