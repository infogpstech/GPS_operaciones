# GOS-DATA-121 — Lectura y eliminación posicional de firmas técnicas

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime test-only preparada; CI pendiente.  
**Alcance:** F33-COMP-05/F33-REL-03; no autoriza modificar handlers ni definir identidad de técnico.

## 1. Evidencia

En `services/gos/gos-core.js`, `handleGetTechnicianSignature`, `handleGetSavedSignatures` y `handleDeleteTechnicianSignature` utilizan `data[i][0]` como nombre del técnico. La lectura de firma utiliza `data[i][1]`. La escritura ya fue caracterizada por DATA-117.

## 2. Diseño

El test `tests/gos/data121-technician-signature-read-delete-header-runtime.test.js` compara:
- Canónico `Tecnico / Firma`: recuperar firma, listar técnico y eliminar la fila.
- Reordenado `Firma / Tecnico`: no encontrar la firma por técnico, listar el valor de firma como técnico y no eliminar la fila.

Los datos se crean en FakeSpreadsheet; no se usan firmas ni técnicos reales.

## 3. Riesgos y límites

La prueba no propone el ID estable/FK requerido por F-33 ni valida permisos. No cambia código productivo, no toca mocks compartidos, no despliega Apps Script y no ejecuta Beta.

## 4. Criterios

1. Flujo canónico de lectura/listado/eliminación conforme al comportamiento actual.
2. Reordenamiento reproduce el fallo posicional.
3. CI SUCCESS y Code Review aprobado.
4. Sin cambios productivos ni recursos reales.

**Dictamen:** caracterización adicional F33-COMP-05; no libera Gate 0/F-33.
