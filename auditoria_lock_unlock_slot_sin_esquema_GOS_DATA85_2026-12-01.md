# Auditoría GOS-DATA-85 — lockSlot/unlockSlot sin esquema Ordenes (2026-12-01)

## 1. Objetivo
Caracterizar el comportamiento de los comandos lockSlot y unlockSlot cuando Ordenes no existe o se crea sin encabezados.

## 2. Evidencia estática
- Ambos handlers llaman findOrCreateSheet("Ordenes") sin encabezados.
- lockSlot obtiene headerMap y calcula índices; si la hoja está vacía, los índices son NaN y la fila de lock no puede asignar campos de forma válida.
- unlockSlot también busca ID/Estado en headerMap; con hoja vacía no encuentra filas, pero retorna success.
- No hay validación explícita de esquema mínimo antes de ejecutar comandos.
- DATA-84 cubrió Usuarios ausente con Ordenes válida; DATA-85 cubre Ordenes ausente/sin esquema.

## 3. Diseño
- Ejecutar lockSlot en FakeSpreadsheet vacío; comprobar respuesta, hojas creadas y si se persiste un lock reconocible.
- Ejecutar unlockSlot en otro FakeSpreadsheet vacío; comprobar respuesta y creación de Ordenes.
- Verificar locks liberados. No imponer un resultado anticipado para lockSlot: registrar el comportamiento real.

## 4. Restricciones
Test-only; sin cambios productivos/mocks compartidos, recursos reales ni Beta. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Ambos comandos ejecutados sin esquema inicial.
2. Respuestas y filas resultantes inspeccionadas.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.