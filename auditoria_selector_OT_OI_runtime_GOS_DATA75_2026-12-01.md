# Auditoría GOS-DATA-75 — resolución runtime de selectores OT/OI contradictorios (2026-12-01)

## 1. Objetivo
Validar contra handleGetOTDetails real el comportamiento OR de los selectores otId y oiId, previamente modelado en DATA-49, y comprobar si selectores contradictorios pueden devolver una OT que no corresponde al OI solicitado.

## 2. Evidencia previa
- DATA-49 añadió un resolver sintético que marca como conflicto cuando otId y oiId apuntan a registros distintos; ese helper no invocó el handler productivo.
- services/gos/gos-core.js, handleGetOTDetails: usa (otId && ID coincide) || (oiId && OI_ID coincide) y devuelve la primera fila coincidente.
- Si ambos selectores se proporcionan y solo uno coincide, la condición OR acepta el registro. Si solo se proporciona OI_ID con varias OT, devuelve la primera sin señalar ambigüedad.
- DATA-75 cierra la brecha de evidencia runtime, sin cambiar el contrato.

## 3. Diseño
- Preparar dos OT sintéticas, con IDs distintos y relaciones OI conocidas.
- Invocar doPost getOTDetails con otId de la primera OT y oiId de la segunda.
- Invocar nuevamente con solo oiId que tenga dos OT asociadas.
- Verificar respuestas success y cuál fila devuelve el handler; comprobar locks.

## 4. Restricciones
Test-only; sin cambios de producción/mocks compartidos, sin recursos reales ni Beta. No corregir selector ni inferir reglas de cardinalidad no aprobadas. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Dos escenarios de selector reproducibles.
2. Identidad/relación de la fila devuelta inspeccionadas.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.