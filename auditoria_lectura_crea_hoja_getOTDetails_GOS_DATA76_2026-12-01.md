# Auditoría GOS-DATA-76 — lectura getOTDetails crea hoja ausente (2026-12-01)

## 1. Objetivo
Validar si la acción nominalmente de lectura getOTDetails crea una hoja Ordenes_Trabajo cuando el recurso no existe.

## 2. Evidencia estática
- handleGetOTDetails llama findOrCreateSheet("Ordenes_Trabajo") sin distinguir lectura de comando.
- findOrCreateSheet inserta una hoja nueva cuando no existe; al no recibir encabezados, la crea vacía.
- El handler continúa la consulta y devuelve error por no encontrar OT, pero el efecto de creación permanece.
- DATA-35 ya caracterizó creación de hojas por Database.getTableValues/getColHeaders; DATA-76 cubre la ruta directa de getOTDetails.

## 3. Diseño
- Iniciar FakeSpreadsheet sin hoja Ordenes_Trabajo.
- Ejecutar doPost getOTDetails con un selector sintético.
- Comprobar respuesta error y existencia posterior de una hoja vacía sin encabezados ni filas; comprobar lock liberado.
- No reparar ni borrar la hoja dentro de la prueba; observar el efecto.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, recursos reales ni Beta. No alterar la política read-only ni implementar SchemaRegistry. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Estado inicial sin hoja.
2. Invocación real de doPost.
3. Hoja creada y respuesta verificadas.
4. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.