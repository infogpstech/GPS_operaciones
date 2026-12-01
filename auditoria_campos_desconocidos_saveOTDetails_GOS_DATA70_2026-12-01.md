# Auditoría GOS-DATA-70 — campos desconocidos en saveOTDetails (2026-12-01)

## 1. Objetivo
Caracterizar el comportamiento de handleSaveOTDetails cuando el payload contiene claves que no existen en los encabezados de Ordenes_Trabajo.

## 2. Evidencia estática
- handleSaveOTDetails itera Object.entries(updates), consulta headerMap[key] y solo ejecuta setValue si colIdx es truthy.
- Las claves desconocidas se omiten silenciosamente; al terminar, el handler devuelve status success sin informar qué campos fueron ignorados.
- Si el payload combina una clave válida con una errónea, la válida se guarda y la errónea se descarta; si todas son desconocidas, puede responder success sin modificar ninguna celda.
- El requisito F-33 de contratos/allowlist exige definir campos permitidos por operación; esta tarea solo caracteriza el comportamiento actual.

## 3. Diseño
- Preparar OT sintética con encabezados Fotos y Danos.
- Enviar un payload con Fotos válido y una clave mal escrita para Danos; verificar que Fotos cambia, Danos no y API responde success.
- Enviar otro payload solo con clave desconocida; verificar que API responde success sin cambios.
- Mantener el test en harness aislado y no cambiar código productivo.

## 4. Restricciones
Test-only; sin cambios a handlers/mocks compartidos, recursos reales ni Beta. No diseñar allowlist definitiva ni cambiar contrato en esta tarea. Gate 0/F-33 bloqueado.

## 5. Criterios
1. Clave válida y desconocida en un mismo payload.
2. Payload compuesto solo por claves desconocidas.
3. Verificar respuesta y valores por columna.
4. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.