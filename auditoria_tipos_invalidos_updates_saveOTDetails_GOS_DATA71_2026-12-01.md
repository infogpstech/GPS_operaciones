# Auditoría GOS-DATA-71 — tipos inválidos de updates en saveOTDetails (2026-12-01)

## 1. Objetivo
Caracterizar el comportamiento del campo updates cuando no es un objeto de propiedades nombradas.

## 2. Evidencia estática
- handleSaveOTDetails ejecuta Object.entries(updates) sin validar tipo/forma.
- Para null/undefined, Object.entries lanza y doPost responde error.
- Para arrays y cadenas, Object.entries produce índices numéricos; esos nombres no coinciden con encabezados canónicos, se ignoran y el handler devuelve success sin cambios.
- Para otros primitivos que Object.entries acepta (p. ej. número), puede producir una lista vacía y responder success sin modificar datos.
- DATA-70 cubre claves desconocidas dentro de un objeto; DATA-71 cubre tipos estructurales inválidos.

## 3. Diseño
- Preparar OT sintética.
- Enviar updates como array vacío, cadena y null.
- Verificar respuestas JSON: array/cadena pueden responder success sin cambios; null produce error controlado por doPost.
- Verificar fila OT intacta y LockService liberado por cada llamada.

## 4. Restricciones
Test-only; no cambiar producción ni mocks compartidos; sin recursos reales ni Beta. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Tres tipos reproducibles.
2. Respuesta y datos inspeccionados por separado.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.