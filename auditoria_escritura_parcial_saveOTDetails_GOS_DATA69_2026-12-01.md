# Auditoría GOS-DATA-69 — escritura parcial en saveOTDetails (2026-12-01)

## 1. Objetivo
Caracterizar si handleSaveOTDetails deja cambios parciales cuando una escritura de campo posterior falla.

## 2. Evidencia estática
- services/gos/gos-core.js, handleSaveOTDetails: localiza OT por ID y recorre Object.entries(updates), ejecutando setValue secuencialmente por cada clave reconocida.
- No hay try/catch local, transacción ni compensación. Si un setValue falla, los campos escritos antes permanecen y los posteriores no se procesan; la excepción llega a doPost y la API responde error.
- Las claves inexistentes se ignoran silenciosamente; esta auditoría se limita a la frontera de persistencia parcial para claves reconocidas.
- DATA-63/64 caracterizan la actualización OT desde recepción; DATA-69 cubre la acción independiente saveOTDetails.

## 3. Diseño
- Preparar OT sintética con Fotos, Danos y Observaciones existentes.
- Enviar updates en orden Fotos, Danos, Observaciones.
- Permitir setValue de Fotos y lanzar excepción únicamente en Danos; preservar lecturas y demás operaciones.
- Verificar API error, Fotos nuevo, Danos/Observaciones antiguos y liberación del lock.

## 4. Restricciones
Test-only; no modificar producción/mocks compartidos, no usar Sheets reales, no desplegar ni ejecutar Beta. Gate 0/F-33 permanece bloqueado.

## 5. Criterios
1. Fallo localizado en segunda escritura.
2. Estado parcial exacto comprobado.
3. CI PASS, diff limitado y Code Review aprobado.

**Estado:** AUDITORÍA COMPLETADA; TEST RUNTIME PENDIENTE.